import {
  EXAM_SUBJECTS,
  HOUSES,
  LOCATIONS,
} from "../data/hogwartsData";
import {
  ActiveScene,
  ExamSubjectId,
  GameState,
  HogwartsGrade,
  HouseId,
  HousePointEvent,
  InventoryItem,
  LocationId,
  LogEntry,
  NPCId,
  StoryChoice,
} from "../types/game";

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function getRelationshipStage(affinity: number): string {
  if (affinity >= 65) return "Tri kỷ tin cậy";
  if (affinity >= 35) return "Thân thiết";
  if (affinity >= 15) return "Thiện cảm";
  if (affinity > -10) return "Mới quen";
  if (affinity > -35) return "Xa cách";
  return "Căng thẳng";
}

function addHousePointsSafe(
  state: GameState,
  eventId: string,
  house: HouseId,
  delta: number,
  reason: string,
  source: string,
  date: string
): GameState {
  if (delta === 0 || state.awardedEventIds.includes(eventId)) {
    return state;
  }
  const newPoints = {
    ...state.housePoints,
    [house]: Math.max(0, state.housePoints[house] + delta),
  };
  const newEvent: HousePointEvent = {
    id: eventId,
    date,
    house,
    delta,
    reason,
    source,
  };
  return {
    ...state,
    housePoints: newPoints,
    housePointEvents: [newEvent, ...state.housePointEvents],
    awardedEventIds: [...state.awardedEventIds, eventId],
  };
}

function applyAffinityDelta(
  state: GameState,
  npcId: NPCId,
  affinityDelta: number,
  trustDelta = 0,
  note?: string
): GameState {
  const target = state.relationships[npcId];
  if (!target) return state;
  const nextNotes = note && !target.notes.includes(note) ? [note, ...target.notes].slice(0, 6) : target.notes;
  return {
    ...state,
    relationships: {
      ...state.relationships,
      [npcId]: {
        ...target,
        met: true,
        affinity: clamp(target.affinity + affinityDelta, -100, 100),
        trust: clamp(target.trust + trustDelta, 0, 100),
        notes: nextNotes,
      },
    },
  };
}

function addInventoryItem(state: GameState, item: InventoryItem): GameState {
  const existing = state.inventory.find((i) => i.id === item.id);
  if (existing) {
    return {
      ...state,
      inventory: state.inventory.map((i) =>
        i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
      ),
    };
  }
  return {
    ...state,
    inventory: [...state.inventory, item],
  };
}

function syncQuests(state: GameState): GameState {
  const hasBoarded = state.visitedLocations.includes("hogwarts_express");
  const hasReachedLake = state.visitedLocations.includes("black_lake") || state.visitedLocations.includes("great_hall");
  const isSorted = state.playerHouse !== null;
  const castlePlaces = state.visitedLocations.filter(
    (loc) => loc !== "kings_cross" && loc !== "hogwarts_express" && loc !== "black_lake"
  );
  const gradedCount = Object.values(state.exams).filter((e) => e.status === "graded").length;

  const updatedQuests = state.quests.map((q) => {
    if (q.id === "q_prologue_express") {
      const objs = q.objectives.map((o) => {
        if (o.id === "o_board_train") return { ...o, done: hasBoarded };
        if (o.id === "o_train_journey") {
          const pastTrain =
            state.scene.phase === "sorting_quiz_4" ||
            state.scene.phase === "sorting_quiz_5" ||
            state.scene.phase === "great_hall_entry" ||
            state.scene.phase === "sorting_hat_talk" ||
            state.scene.phase === "sorting_revealed" ||
            state.scene.phase === "free_roam";
          return { ...o, done: pastTrain };
        }
        return o;
      });
      return {
        ...q,
        objectives: objs,
        status: objs.every((o) => o.done) ? ("completed" as const) : ("active" as const),
      };
    }

    if (q.id === "q_sorting_ceremony") {
      const objs = q.objectives.map((o) => {
        if (o.id === "o_cross_lake") return { ...o, done: hasReachedLake };
        if (o.id === "o_sorted") return { ...o, done: isSorted };
        return o;
      });
      return {
        ...q,
        objectives: objs,
        status: objs.every((o) => o.done) ? ("completed" as const) : ("active" as const),
      };
    }

    if (q.id === "q_first_week_academics") {
      const objs = q.objectives.map((o) => {
        if (o.id === "o_explore_3") return { ...o, done: castlePlaces.length >= 3 };
        if (o.id === "o_exam_2") return { ...o, done: gradedCount >= 2 };
        return o;
      });
      return {
        ...q,
        objectives: objs,
        status: objs.every((o) => o.done) ? ("completed" as const) : ("active" as const),
      };
    }

    return q;
  });

  return { ...state, quests: updatedQuests };
}

function appendLog(state: GameState, entry: Omit<LogEntry, "id" | "timestamp">): GameState {
  const newEntry: LogEntry = {
    ...entry,
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
  };
  return {
    ...state,
    logs: [...state.logs.slice(-60), newEntry],
  };
}

export function determineHouseFromState(state: GameState): HouseId {
  const scores: Record<HouseId, number> = { ...state.houseAffinities };
  const personalityText = `${state.profile?.personality || ""} ${state.profile?.pastAndSecret || ""}`.toLowerCase();

  if (/(dũng|can đảm|liều|bảo vệ|chính trực|thẳng)/.test(personalityText)) scores.gryffindor += 2;
  if (/(tham vọng|quyền|khôn|lạnh|tính toán|chiến lược|gia tộc)/.test(personalityText)) scores.slytherin += 2;
  if (/(sách|trí|tò mò|suy luận|học|nghiên cứu|yên tĩnh|bí ẩn)/.test(personalityText)) scores.ravenclaw += 2;
  if (/(hiền|tốt bụng|chăm chỉ|kiên nhẫn|trung thành|giúp đỡ|ấm áp)/.test(personalityText)) scores.hufflepuff += 2;

  const order: HouseId[] = ["ravenclaw", "gryffindor", "hufflepuff", "slytherin"];
  let bestHouse: HouseId = "gryffindor";
  let bestScore = -Infinity;

  for (const h of order) {
    if (scores[h] > bestScore) {
      bestScore = scores[h];
      bestHouse = h;
    }
  }
  return bestHouse;
}

function buildExploreChoices(state: GameState, locationId: LocationId): StoryChoice[] {
  const loc = LOCATIONS[locationId];
  const choices: StoryChoice[] = [];
  const houseName = state.playerHouse ? HOUSES[state.playerHouse].name : "Hogwarts";

  // 1. Contextual NPC conversation if present & not just talked to this turn
  const npcs = loc.npcsPresent;
  for (const npcId of npcs) {
    const npc = state.relationships[npcId];
    if (!npc) continue;
    const talkId = `talk_${locationId}_${npcId}`;
    if (!state.visitedEvents.includes(talkId) && choices.length < 2) {
      choices.push({
        id: talkId,
        label: `Bắt chuyện cùng ${npc.name}`,
        tone: npcId === "draco" || npcId === "snape" ? "can_trong" : "than_thien",
      });
    }
  }

  // 2. Subject exam / study option if location has a subject
  if (loc.subjectId) {
    const subject = EXAM_SUBJECTS[loc.subjectId];
    const exam = state.exams[loc.subjectId];
    if (exam.status !== "graded") {
      choices.push({
        id: `open_exam_${loc.subjectId}`,
        label: `Tham gia kiểm tra chính thức môn ${subject.name}`,
        tone: "tri_tue",
      });
    } else {
      choices.push({
        id: `study_more_${loc.subjectId}`,
        label: `Ôn luyện thêm kiến thức ${subject.name} (Đã đạt hạng ${exam.grade})`,
        tone: "tri_tue",
      });
    }
  }

  // 3. Location-specific exploration event (one-time)
  const inspectId = `inspect_${locationId}`;
  if (!state.visitedEvents.includes(inspectId)) {
    const inspectLabels: Partial<Record<LocationId, string>> = {
      common_room: `Khám phá bảng thông báo và lò sưởi ${houseName}`,
      great_hall: "Quan sát đồng hồ cát tính điểm Cúp Nhà ở Đại Sảnh Đường",
      library: "Tra cứu kệ sách cổ về lịch sử bốn nhà sáng lập năm 1991",
      potions_dungeon: "Kiểm tra các ngăn thảo dược khô dọc tường hầm đá",
      charms_classroom: "Thực hành bùa Wingardium Leviosa với chiếc lông ngỗng trên bàn",
      herbology_greenhouse: "Quan sát hàng cây Non-tỏa-sáng trong Nhà Kính số 1",
      flying_grounds: "Cầm thử cây chổi tập bay cũ và cảm nhận gió cao nguyên",
    };
    choices.push({
      id: inspectId,
      label: inspectLabels[locationId] || `Quan sát kỹ xung quanh ${loc.name}`,
      tone: "can_trong",
    });
  }

  // 4. Always ensure fresh travel/activity options so choices never stagnate at <3
  const suggestions: Array<{ loc: LocationId; label: string; tone: StoryChoice["tone"] }> = [
    { loc: "library", label: "Di chuyển tới Thư Viện Hogwarts để tìm tư liệu", tone: "tri_tue" },
    { loc: "great_hall", label: "Trở lại Đại Sảnh Đường xem bảng điểm Cúp Nhà", tone: "than_thien" },
    { loc: "charms_classroom", label: "Sang Phòng Học Bùa Chú dự giờ", tone: "tao_bao" },
    { loc: "potions_dungeon", label: "Xuống Hầm Độc Dược gặp Giáo sư Snape", tone: "can_trong" },
    { loc: "herbology_greenhouse", label: "Ra Nhà Kính Thảo Dược hít thở không khí", tone: "than_thien" },
    { loc: "common_room", label: `Về ${HOUSES[state.playerHouse || "gryffindor"].commonRoomName} nghỉ ngơi`, tone: "can_trong" },
  ];

  for (const s of suggestions) {
    if (choices.length >= 4) break;
    if (s.loc !== locationId && state.unlockedLocations.includes(s.loc)) {
      choices.push({
        id: `move_${s.loc}`,
        label: s.label,
        tone: s.tone,
      });
    }
  }

  return choices.slice(0, 4);
}

export function moveToLocation(state: GameState, targetLocation: LocationId): GameState {
  if (!state.unlockedLocations.includes(targetLocation)) {
    return state;
  }
  const loc = LOCATIONS[targetLocation];
  const displayName =
    targetLocation === "common_room" && state.playerHouse
      ? HOUSES[state.playerHouse].commonRoomName
      : loc.name;

  const visited = state.visitedLocations.includes(targetLocation)
    ? state.visitedLocations
    : [...state.visitedLocations, targetLocation];

  let next: GameState = {
    ...state,
    visitedLocations: visited,
    scene: {
      ...state.scene,
      locationId: targetLocation,
      speakerId: "narrator",
      speakerName: displayName,
      speakerMood: "Khám phá",
      narration: `${loc.description}`,
      dialogue:
        loc.npcsPresent.length > 0
          ? `Trong không gian này, bạn nhận ra sự hiện diện của ${loc.npcsPresent
              .map((id) => state.relationships[id]?.name)
              .filter(Boolean)
              .slice(0, 3)
              .join(", ")}.`
          : "Không gian yên tĩnh, thích hợp để bạn tự do suy ngẫm hoặc luyện tập.",
      choices: buildExploreChoices({ ...state, visitedLocations: visited }, targetLocation),
      turnCounter: state.scene.turnCounter + 1,
    },
  };

  next = appendLog(next, {
    dateLabel: next.scene.dateLabel,
    locationName: displayName,
    speaker: "Di chuyển",
    text: `Bạn đã đi tới ${displayName}.`,
    type: "action",
  });

  return syncQuests(next);
}

export function applyStoryChoice(
  state: GameState,
  choice: StoryChoice
): { nextState: GameState; openExamSubject?: ExamSubjectId } {
  const playerName = state.profile?.name || "bạn";
  let next: GameState = {
    ...state,
    scene: {
      ...state.scene,
      usedChoiceIds: [...state.scene.usedChoiceIds, choice.id],
      turnCounter: state.scene.turnCounter + 1,
    },
  };

  next = appendLog(next, {
    dateLabel: next.scene.dateLabel,
    locationName: LOCATIONS[next.scene.locationId].name,
    speaker: playerName,
    text: choice.label,
    type: "action",
  });

  // Handle direct move choices in free roam
  if (choice.id.startsWith("move_")) {
    const locId = choice.id.replace("move_", "") as LocationId;
    return { nextState: syncQuests(moveToLocation(next, locId)) };
  }

  // Handle open exam trigger
  if (choice.id.startsWith("open_exam_")) {
    const subj = choice.id.replace("open_exam_", "") as ExamSubjectId;
    return { nextState: syncQuests(next), openExamSubject: subj };
  }

  // PHASE 1: KING'S CROSS ARRIVAL -> HOGWARTS EXPRESS BOARDING
  if (state.scene.phase === "kc_arrival") {
    let narration = "";
    let dialogue = "";
    let speakerId: ActiveScene["speakerId"] = "ron";
    let speakerName = "Ron Weasley";

    if (choice.id === "kc_weasley") {
      next = applyAffinityDelta(next, "ron", 6, 6, "Trò chuyện thân thiện cùng gia đình Weasley tại Sân ga 9¾.");
      next = applyAffinityDelta(next, "harry", 3, 4);
      next.houseAffinities.gryffindor += 2;
      next.houseAffinities.hufflepuff += 1;
      narration =
        "Bà Weasley mỉm cười hiền hậu chỉ dẫn bạn chỗ lên toa cuối, còn cậu con trai tóc đỏ lấm tấm tàn nhang tên Ron gật đầu chào đầy hào hứng trước khi cùng cậu bé đeo kính tròn leo lên tàu.";
      dialogue = "Chào bạn! Cậu cũng năm nhất phải không? Tàu sắp chạy rồi, lát nữa nếu rảnh ghé toa tụi mình nhé!";
    } else if (choice.id === "kc_neville") {
      next = applyAffinityDelta(next, "neville", 8, 8, "Giúp Neville Longbottom tìm lại con cóc Trevor trước khi lên tàu.");
      next.houseAffinities.hufflepuff += 2;
      next.houseAffinities.gryffindor += 1;
      speakerId = "neville";
      speakerName = "Neville Longbottom";
      narration =
        "Bạn nhanh mắt phát hiện con cóc nhỏ nấp cạnh bánh xe đẩy hành lý. Cậu bé tròn trĩnh tên Neville thở phào nhẹ nhõm, hai má ửng đỏ vì cảm kích.";
      dialogue = "Cảm ơn cậu nhiều lắm! Mình là Neville... nếu làm mất Trevor ngay ngày đầu chắc bà nội mình buồn lắm.";
    } else if (choice.id === "kc_observe") {
      next.houseAffinities.ravenclaw += 2;
      next.houseAffinities.slytherin += 1;
      speakerId = "narrator";
      speakerName = "Biên niên sử";
      narration =
        "Bạn quan sát nhịp điệu của sân ga: những gia đình thuần chủng đứng gọn gần đầu tàu, còn vài học sinh bỡ ngỡ mang theo sách mới tinh như bạn. Giữ cái đầu lạnh giúp bạn nhận ra nhiều điều.";
      dialogue = "Đúng 10 giờ 55 phút, hồi còi đồng vang rền báo hiệu giờ lên khoang. Bạn chọn một khoang tàu sạch sẽ và bước lên.";
    } else {
      next.houseAffinities.slytherin += 2;
      next.houseAffinities.ravenclaw += 1;
      speakerId = "narrator";
      speakerName = "Biên niên sử";
      narration =
        "Không chần chừ, bạn đẩy rương hành lý qua làn khói trắng đặc quánh, nhanh chóng ổn định chỗ ngồi trên tàu trước khi dòng học sinh ùa lên chật kín hành lang.";
      dialogue = "Tiếng bánh sắt nghiến trên đường ray khẽ rung lên. Chuyến Tàu Tốc Hành Hogwarts chính thức rời London lúc 11 giờ đúng.";
    }

    const unlocked = Array.from(new Set([...next.unlockedLocations, "hogwarts_express"])) as LocationId[];
    const visited = Array.from(new Set([...next.visitedLocations, "hogwarts_express"])) as LocationId[];

    next = {
      ...next,
      unlockedLocations: unlocked,
      visitedLocations: visited,
      scene: {
        ...next.scene,
        phase: "express_boarding",
        locationId: "hogwarts_express",
        dateLabel: "01/09/1991 · 11:20",
        speakerId,
        speakerName,
        speakerMood: "Khởi hành",
        narration,
        dialogue,
        choices: [
          { id: "exp_sit_harry_ron", label: "Ghép toa với Harry Potter và Ron Weasley đang trò chuyện rôm rả", tone: "than_thien" },
          { id: "exp_sit_hermione", label: "Ngồi cùng Hermione Granger và Neville để hỏi chuyện về giáo trình", tone: "tri_tue" },
          { id: "exp_sit_draco", label: "Ghé toa phía trước nơi Draco Malfoy cùng nhóm bạn gia thế đang tụ tập", tone: "tao_bao" },
          { id: "exp_sit_quiet", label: "Chọn ghế cạnh cửa sổ ngắm cao nguyên và đọc sách Bùa chú", tone: "can_trong" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Tàu Tốc Hành Hogwarts", speaker: speakerName, text: narration, dialogue, type: "narration" })) };
  }

  // PHASE 2: EXPRESS BOARDING -> SORTING QUIZ 1 (CANDY TROLLEY & COMPASSION/AMBITION)
  if (state.scene.phase === "express_boarding") {
    let narration = "";
    let dialogue = "";
    let speakerId: ActiveScene["speakerId"] = "narrator";
    let speakerName = "Tàu Tốc Hành";

    if (choice.id === "exp_sit_harry_ron") {
      next = applyAffinityDelta(next, "harry", 7, 6, "Ngồi chung toa trên chuyến tàu 1991.");
      next = applyAffinityDelta(next, "ron", 6, 5, "Chia sẻ câu chuyện trên tàu.");
      next.houseAffinities.gryffindor += 2;
      speakerId = "harry";
      speakerName = "Harry Potter";
      narration =
        "Bạn gõ cửa khoang có Harry và Ron. Harry trông hơi ngượng khi nghe mọi người bàn tán về vết sẹo hình tia chớp, nhưng ánh mắt cậu ánh lên vẻ dễ mến khi gặp một người bạn nói chuyện tự nhiên.";
      dialogue = "Ngồi đây đi! Ron vừa kể cho mình nghe về các Nhà ở Hogwarts — nghe bảo mọi người ai cũng hồi hộp chuyện Phân Loại lắm.";
    } else if (choice.id === "exp_sit_hermione") {
      next = applyAffinityDelta(next, "hermione", 7, 6, "Trao đổi về sách giáo khoa năm nhất trên tàu.");
      next = applyAffinityDelta(next, "neville", 4, 4);
      next.houseAffinities.ravenclaw += 2;
      next.houseAffinities.hufflepuff += 1;
      speakerId = "hermione";
      speakerName = "Hermione Granger";
      narration =
        "Hermione đã mặc sẵn áo chùng đen gọn gàng, bên cạnh là chồng sách dày cộp. Khi nghe bạn hỏi về các chương đầu của Sách Bùa Chú Tiêu Chuẩn, cô bạn sáng bừng mắt.";
      dialogue = "Cuối cùng cũng có người chịu đọc trước giáo trình! Mình là Hermione Granger, còn Neville đây đang tìm con cóc của bạn ấy.";
    } else if (choice.id === "exp_sit_draco") {
      next = applyAffinityDelta(next, "draco", 6, 4, "Tiếp xúc sớm với Draco Malfoy trên tàu.");
      next.houseAffinities.slytherin += 3;
      speakerId = "draco";
      speakerName = "Draco Malfoy";
      narration =
        "Draco Malfoy ngồi tựa lưng đầy tự tin giữa Crabbe và Goyle. Cậu ta khẽ liếc qua vẻ ngoài của bạn rồi nhếch mép đánh giá trước khi gật đầu nhường chỗ.";
      dialogue = "Ít ra cậu biết chọn toa mà ngồi đấy. Lên Hogwarts rồi cậu sẽ sớm nhận ra kết giao đúng người quan trọng thế nào.";
    } else {
      next.houseAffinities.ravenclaw += 2;
      next.houseAffinities.hufflepuff += 1;
      narration =
        "Bạn lặng lẽ mở cuốn Sách Bùa Chú Tiêu Chuẩn, vừa ngắm những cánh đồng xám xanh ngoài cửa kính vừa suy nghĩ về lời đồn quanh Chiếc Mũ Phân Loại.";
      dialogue = "Chẳng bao lâu sau, tiếng bánh xe lạch cạch của xe đẩy bánh kẹo phù thủy vang lên dọc hành lang.";
    }

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "sorting_quiz_1",
        dateLabel: "01/09/1991 · 13:15",
        speakerId,
        speakerName,
        speakerMood: "Thử thách tính cách 1/5",
        narration: `${narration} Đúng lúc ấy, một nhóm học sinh năm hai huênh hoang đi ngang hành lang đòi kiểm tra phép thuật của Neville để trêu chọc.`,
        dialogue: dialogue || "Trước cảnh tượng ấy, bạn quyết định hành xử ra sao?",
        choices: [
          { id: "sq1_stand_up", label: "Đứng chắn trước mặt, thẳng thắn yêu cầu bọn họ để yên cho bạn mới", tone: "tao_bao" },
          { id: "sq1_clever", label: "Nhắc khéo rằng Giáo sư Huynh trưởng vừa đi tuần toa bên cạnh để giải vây", tone: "tri_tue" },
          { id: "sq1_comfort", label: "Đợi bọn họ đi qua rồi ân cần an ủi và chia phần kẹo cho người bị trêu", tone: "than_thien" },
          { id: "sq1_observe", label: "Giữ im lặng quan sát xem đối phương có thực lực gì trước khi hành động", tone: "can_trong" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Tàu Tốc Hành Hogwarts", speaker: speakerName, text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // SORTING QUIZ 1 -> QUIZ 2
  if (state.scene.phase === "sorting_quiz_1") {
    if (choice.id === "sq1_stand_up") {
      next.houseAffinities.gryffindor += 3;
      next = applyAffinityDelta(next, "harry", 4, 4);
      next = applyAffinityDelta(next, "ron", 4, 4);
    } else if (choice.id === "sq1_clever") {
      next.houseAffinities.ravenclaw += 2;
      next.houseAffinities.slytherin += 2;
      next = applyAffinityDelta(next, "hermione", 4, 4);
    } else if (choice.id === "sq1_comfort") {
      next.houseAffinities.hufflepuff += 3;
      next = applyAffinityDelta(next, "neville", 6, 5);
      next = addInventoryItem(next, {
        id: "choc_frog",
        name: "Sô-cô-la Ếch (Thẻ bài Albus Dumbledore)",
        category: "Vật phẩm",
        description: "Món kẹo phù thủy nổi tiếng kèm tấm thẻ sưu tầm lấp lánh.",
        quantity: 1,
      });
    } else {
      next.houseAffinities.slytherin += 3;
      next = applyAffinityDelta(next, "draco", 3, 2);
    }

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "sorting_quiz_2",
        dateLabel: "01/09/1991 · 15:30",
        speakerId: "hermione",
        speakerName: "Hermione Granger",
        speakerMood: "Thử thách tính cách 2/5",
        narration:
          "Buổi chiều muộn, mưa lất phất trên cửa kính toa tàu. Hermione ghé qua hỏi các bạn đã nghe truyền thuyết về bốn Nhà sáng lập Hogwarts chưa, và điều gì là quan trọng nhất với một phù thủy trẻ.",
        dialogue: `"Theo cậu, phẩm chất nào xứng đáng được tôn vinh nhất tại Hogwarts?"`,
        choices: [
          { id: "sq2_courage", label: "Lòng can đảm dám đứng lên bảo vệ điều đúng đắn dù đơn độc", tone: "tao_bao" },
          { id: "sq2_wisdom", label: "Tri thức sâu rộng và khả năng giải mã những bí ẩn phép thuật", tone: "tri_tue" },
          { id: "sq2_ambition", label: "Bản lĩnh dẫn đầu và ý chí vươn tới đỉnh cao quyền năng", tone: "can_trong" },
          { id: "sq2_loyalty", label: "Sự chân thành, bền bỉ và tình bằng hữu không bao giờ phản bội", tone: "than_thien" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Tàu Tốc Hành Hogwarts", speaker: "Hermione Granger", text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // SORTING QUIZ 2 -> QUIZ 3
  if (state.scene.phase === "sorting_quiz_2") {
    if (choice.id === "sq2_courage") {
      next.houseAffinities.gryffindor += 4;
      next = applyAffinityDelta(next, "harry", 3, 3);
    } else if (choice.id === "sq2_wisdom") {
      next.houseAffinities.ravenclaw += 4;
      next = applyAffinityDelta(next, "hermione", 5, 5);
    } else if (choice.id === "sq2_ambition") {
      next.houseAffinities.slytherin += 4;
      next = applyAffinityDelta(next, "draco", 4, 3);
    } else {
      next.houseAffinities.hufflepuff += 4;
      next = applyAffinityDelta(next, "ron", 3, 4);
      next = applyAffinityDelta(next, "neville", 4, 4);
    }

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "sorting_quiz_3",
        dateLabel: "01/09/1991 · 17:40",
        speakerId: "draco",
        speakerName: "Draco Malfoy",
        speakerMood: "Thử thách tính cách 3/5",
        narration:
          "Khi đoàn tàu chậm dần tiến gần vùng núi Scotland, Draco Malfoy xuất hiện ở cửa khoang. Ánh mắt cậu ta quét qua mọi người rồi dừng lại ở bạn, giọng nói lạnh nhạt đầy ẩn ý.",
        dialogue: `"Hogwarts không dành cho những kẻ tầm thường đâu. Cậu nghĩ sao nếu giữ khoảng cách với đám người hay gây rắc rối và đứng về phía những gia đình có thế lực?"`,
        choices: [
          { id: "sq3_reject_bold", label: "Từ chối thẳng thắn: 'Mình tự chọn bạn cho riêng mình, không cần ai sắp đặt.'", tone: "tao_bao" },
          { id: "sq3_diplomatic", label: "Đáp nhã nhặn: 'Mình tôn trọng năng lực thực sự hơn là danh tiếng dòng họ.'", tone: "tri_tue" },
          { id: "sq3_accept", label: "Gật đầu xã giao: 'Biết kết nối với người có tầm nhìn luôn là lựa chọn khôn ngoan.'", tone: "can_trong" },
          { id: "sq3_defend_all", label: "Mỉm cười ôn hòa: 'Ở trường học, ai cũng xứng đáng được đối xử tử tế như nhau.'", tone: "than_thien" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Tàu Tốc Hành Hogwarts", speaker: "Draco Malfoy", text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // SORTING QUIZ 3 -> QUIZ 4 (BLACK LAKE ARRIVAL WITH HAGRID)
  if (state.scene.phase === "sorting_quiz_3") {
    if (choice.id === "sq3_reject_bold") {
      next.houseAffinities.gryffindor += 3;
      next = applyAffinityDelta(next, "draco", -6, -5, "Từ chối lời đề nghị kết giao của Draco Malfoy.");
      next = applyAffinityDelta(next, "harry", 5, 5);
      next = applyAffinityDelta(next, "ron", 5, 5);
    } else if (choice.id === "sq3_diplomatic") {
      next.houseAffinities.ravenclaw += 3;
      next = applyAffinityDelta(next, "draco", -1, 0);
      next = applyAffinityDelta(next, "hermione", 4, 4);
    } else if (choice.id === "sq3_accept") {
      next.houseAffinities.slytherin += 4;
      next = applyAffinityDelta(next, "draco", 8, 6, "Tỏ thái độ cởi mở với lời đề nghị của Draco Malfoy.");
      next = applyAffinityDelta(next, "ron", -3, -2);
    } else {
      next.houseAffinities.hufflepuff += 4;
      next = applyAffinityDelta(next, "neville", 5, 5);
      next = applyAffinityDelta(next, "draco", -3, -2);
    }

    const unlocked = Array.from(new Set([...next.unlockedLocations, "black_lake"])) as LocationId[];
    const visited = Array.from(new Set([...next.visitedLocations, "black_lake"])) as LocationId[];

    next = {
      ...next,
      unlockedLocations: unlocked,
      visitedLocations: visited,
      scene: {
        ...next.scene,
        phase: "sorting_quiz_4",
        locationId: "black_lake",
        dateLabel: "01/09/1991 · 19:15",
        speakerId: "hagrid",
        speakerName: "Bác Rubeus Hagrid",
        speakerMood: "Thử thách tính cách 4/5",
        narration:
          "Tàu dừng tại ga Hogsmeade. Giữa đêm cao nguyên mát lạnh, người khổng lồ hiền lành Rubeus Hagrid giơ cao chiếc đèn bão dẫn đám học sinh năm nhất xuống bến Hồ Đen. Khi những chiếc thuyền gỗ chòng chành rẽ sóng tiến về tòa lâu đài rực ánh đèn trên vách đá, bạn nhìn thấy một cuốn sổ da nhỏ rơi bên mép thuyền phía trước.",
        dialogue: `"Cẩn thận cúi đầu xuống nhé các cháu! Sắp thấy tòa lâu đài Hogwarts rồi đó!" — Trong khoảnh khắc thuyền chòng chành, bạn làm gì?`,
        choices: [
          { id: "sq4_grab_book", label: "Nghiêng người vươn tay nhặt ngay cuốn sổ trước khi sóng hất xuống hồ", tone: "tao_bao" },
          { id: "sq4_balance", label: "Giữ thăng bằng thuyền cho các bạn cùng ngồi rồi mới nhờ bác Hagrid nhặt hộ", tone: "than_thien" },
          { id: "sq4_spell_check", label: "Quan sát trang bìa xem chủ nhân là ai để trả đúng người và hỏi thăm", tone: "tri_tue" },
          { id: "sq4_focus_castle", label: "Tập trung ánh nhìn lên ngọn tháp Hogwarts, ghi nhớ từng lối đi quanh vách đá", tone: "can_trong" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Hồ Đen & Bến Thuyền", speaker: "Bác Rubeus Hagrid", text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // SORTING QUIZ 4 -> QUIZ 5 (OUTSIDE GREAT HALL WITH MCGONAGALL)
  if (state.scene.phase === "sorting_quiz_4") {
    if (choice.id === "sq4_grab_book") {
      next.houseAffinities.gryffindor += 3;
      next = applyAffinityDelta(next, "hagrid", 4, 4);
    } else if (choice.id === "sq4_balance") {
      next.houseAffinities.hufflepuff += 3;
      next = applyAffinityDelta(next, "hagrid", 5, 5);
      next = applyAffinityDelta(next, "neville", 4, 4);
    } else if (choice.id === "sq4_spell_check") {
      next.houseAffinities.ravenclaw += 3;
      next = applyAffinityDelta(next, "hermione", 3, 3);
    } else {
      next.houseAffinities.slytherin += 3;
    }

    const unlocked = Array.from(new Set([...next.unlockedLocations, "great_hall"])) as LocationId[];
    const visited = Array.from(new Set([...next.visitedLocations, "great_hall"])) as LocationId[];

    next = {
      ...next,
      unlockedLocations: unlocked,
      visitedLocations: visited,
      scene: {
        ...next.scene,
        phase: "sorting_quiz_5",
        locationId: "great_hall",
        dateLabel: "01/09/1991 · 19:45",
        speakerId: "mcgonagall",
        speakerName: "Giáo sư McGonagall",
        speakerMood: "Thử thách tính cách 5/5",
        narration:
          "Giáo sư Minerva McGonagall trong chiếc áo chùng xanh ngọc lục bảo đứng trang nghiêm trước cánh cửa gỗ sồi khổng lồ của Đại Sảnh Đường. Bà nhìn lướt qua từng gương mặt năm nhất đang hồi hộp chờ Lễ Phân Loại.",
        dialogue: `"Trong ít phút nữa các trò sẽ bước qua cánh cửa này. Nhà của các trò sẽ như gia đình thứ hai tại Hogwarts — vậy điều gì khiến các trò trăn trở nhất ngay lúc này?"`,
        choices: [
          { id: "sq5_prove", label: "Mình muốn chứng tỏ bản lĩnh và tạo dấu ấn riêng không phụ sự kỳ vọng", tone: "tao_bao" },
          { id: "sq5_learn", label: "Mình khao khát khám phá kho tàng tri thức phép thuật chưa từng biết tới", tone: "tri_tue" },
          { id: "sq5_belong", label: "Mình mong tìm được những người bạn chân thành để cùng trưởng thành", tone: "than_thien" },
          { id: "sq5_power", label: "Mình muốn rèn giũa tài năng thật vững để không ai có thể xem thường mình", tone: "can_trong" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Đại Sảnh Đường", speaker: "Giáo sư McGonagall", text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // SORTING QUIZ 5 -> GREAT HALL ENTRY (CANON SORTING OBSERVATION)
  if (state.scene.phase === "sorting_quiz_5") {
    if (choice.id === "sq5_prove") next.houseAffinities.gryffindor += 3;
    else if (choice.id === "sq5_learn") next.houseAffinities.ravenclaw += 3;
    else if (choice.id === "sq5_belong") next.houseAffinities.hufflepuff += 3;
    else next.houseAffinities.slytherin += 3;

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "great_hall_entry",
        locationId: "great_hall",
        dateLabel: "01/09/1991 · 20:00",
        speakerId: "mcgonagall",
        speakerName: "Giáo sư McGonagall",
        speakerMood: "Trang nghiêm",
        narration:
          "Cánh cửa Đại Sảnh Đường mở toang. Bầu trời sao lấp lánh trên trần phép thuật cùng hàng trăm ngọn nến lơ lửng khiến mọi học trò sững sờ. Sau bài hát trầm bổng của Chiếc Mũ Phân Loại, Giáo sư McGonagall mở cuộn giấy da dài: 'Hermione Granger' — GRYFFINDOR! 'Draco Malfoy' — vừa chạm đỉnh đầu đã hô SLYTHERIN! 'Harry Potter' — cả sảnh đường nín thở trước tiếng hô vang GRYFFINDOR! Và rồi...",
        dialogue: `"${playerName}!" — Giáo sư McGonagall cất giọng vang dội khắp Đại Sảnh Đường.`,
        choices: [
          { id: "gh_step_confident", label: "Hít sâu, bước dứt khoát lên bục đá và đội Chiếc Mũ Phân Loại", tone: "tao_bao" },
          { id: "gh_step_calm", label: "Giữ bước chân điềm tĩnh, ánh mắt hướng về bốn dãy bàn rồi ngồi lên ghế", tone: "can_trong" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Đại Sảnh Đường", speaker: "Giáo sư McGonagall", text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // GREAT HALL ENTRY -> SORTING HAT PRIVATE DELIBERATION
  if (state.scene.phase === "great_hall_entry") {
    const secretText = next.profile?.pastAndSecret
      ? `Ta cảm nhận được câu chuyện thầm kín của con: "${next.profile.pastAndSecret.slice(0, 120)}".`
      : "Ta cảm nhận được một ý chí rất riêng ẩn sau ánh mắt bình thản của con.";
    const bloodNote =
      next.profile?.bloodStatus === "muggle sinh"
        ? "Con mang dòng máu Muggle sinh đầy ngỡ ngàng nhưng khát khao chứng minh bản thân."
        : next.profile?.bloodStatus === "thuần chủng"
        ? "Dòng dõi thuần chủng đặt lên vai con nhiều ánh nhìn kỳ vọng."
        : "Con bước qua hai thế giới với cái nhìn cân bằng hiếm có.";

    next = applyAffinityDelta(next, "sorting_hat", 10, 10, `Thấu hiểu nội tâm của ${playerName}.`);

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "sorting_hat_talk",
        locationId: "great_hall",
        dateLabel: "01/09/1991 · 20:15",
        speakerId: "sorting_hat",
        speakerName: "Chiếc Mũ Phân Loại",
        speakerMood: "Thấu suốt",
        narration: `Vành mũ sờn cũ sụp xuống che khuất ánh nến. Giọng nói trầm ấm, cổ xưa vang lên chỉ mình ${playerName} nghe thấy trong tâm trí.`,
        dialogue: `"À, ${playerName}... Tính cách '${next.profile?.personality || "kiên định"}' thật thú vị. ${bloodNote} ${secretText} Hãy nói thật với ta — nơi sâu thẳm nhất, con muốn năm học 1991 này định hình con trở thành người như thế nào?"`,
        choices: [
          { id: "sh_brave", label: "'Con muốn đủ dũng khí để bảo vệ những điều mình trân quý.'", tone: "tao_bao" },
          { id: "sh_wise", label: "'Con muốn hiểu tận cùng bí mật của phép thuật và thế giới này.'", tone: "tri_tue" },
          { id: "sh_kind", label: "'Con muốn giữ trọn sự tử tế và kề vai sát cánh cùng bạn bè.'", tone: "than_thien" },
          { id: "sh_great", label: "'Con muốn rèn luyện bản thân trở nên sắc bén và làm chủ vận mệnh.'", tone: "can_trong" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Đại Sảnh Đường", speaker: "Chiếc Mũ Phân Loại", text: next.scene.narration, dialogue: next.scene.dialogue, type: "narration" })) };
  }

  // SORTING HAT DELIBERATION -> SORTING REVEALED
  if (state.scene.phase === "sorting_hat_talk") {
    if (choice.id === "sh_brave") next.houseAffinities.gryffindor += 2;
    else if (choice.id === "sh_wise") next.houseAffinities.ravenclaw += 2;
    else if (choice.id === "sh_kind") next.houseAffinities.hufflepuff += 2;
    else next.houseAffinities.slytherin += 2;

    const chosenHouse = determineHouseFromState(next);
    const houseMeta = HOUSES[chosenHouse];

    next = {
      ...next,
      playerHouse: chosenHouse,
      unlockedLocations: [
        "great_hall",
        "common_room",
        "library",
        "potions_dungeon",
        "charms_classroom",
        "herbology_greenhouse",
        "flying_grounds",
      ],
      inventory: next.inventory.map((item) =>
        item.id === "robe_plain"
          ? {
              ...item,
              name: `Áo chùng Nhà ${houseMeta.name}`,
              description: `Đồng phục Hogwarts chính thức thêu huy hiệu ${houseMeta.name} lấp lánh trên ngực trái.`,
            }
          : item
      ),
      exams: {
        charms: { ...next.exams.charms, status: "available" },
        potions: { ...next.exams.potions, status: "available" },
        transfiguration: { ...next.exams.transfiguration, status: "available" },
        dada: { ...next.exams.dada, status: "available" },
        herbology: { ...next.exams.herbology, status: "available" },
      },
    };

    // Award official Start-of-Term House Points once
    next = addHousePointsSafe(
      next,
      "ev_sorting_welcome_1991",
      chosenHouse,
      10,
      `Chào mừng tân học sinh ${playerName} gia nhập Nhà ${houseMeta.name}`,
      "Hiệu trưởng Albus Dumbledore",
      "01/09/1991"
    );

    const houseSpeech: Record<HouseId, string> = {
      gryffindor: `"Một trái tim quả cảm không khuất phục trước nghịch cảnh... Ngươi thuộc về GRYFFINDOR!"`,
      slytherin: `"Đầu óc sắc bén cùng hoài bão vươn xa sẽ giúp ngươi tỏa sáng ở SLYTHERIN!"`,
      ravenclaw: `"Trí tuệ tỉnh táo và khát vọng tri thức sâu thẳm... Rất rõ ràng: RAVENCLAW!"`,
      hufflepuff: `"Tấm lòng trung hậu, bền bỉ và đáng tin cậy bậc nhất... Hãy về với HUFFLEPUFF!"`,
    };

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "sorting_revealed",
        locationId: "great_hall",
        dateLabel: "01/09/1991 · 20:22",
        speakerId: "sorting_hat",
        speakerName: `Nhà ${houseMeta.name}`,
        speakerMood: "Vinh danh",
        narration: `Chiếc Mũ Phân Loại mở rộng đường nứt như chiếc miệng cổ xưa, hô vang khắp Đại Sảnh Đường! Huy hiệu trên áo chùng đen của ${playerName} bỗng chuyển sắc ${houseMeta.name}. Dãy bàn ${houseMeta.name} đứng dậy vỗ tay vang dội chào đón thành viên mới, còn Hiệu trưởng Dumbledore giơ cao chiếc cốc vàng cộng 10 điểm khích lệ đầu năm.`,
        dialogue: houseSpeech[chosenHouse],
        choices: [
          { id: "sr_join_feast", label: `Bước xuống bàn tiệc Nhà ${houseMeta.name} và làm quen các bạn cùng bàn`, tone: "than_thien" },
          { id: "sr_visit_common", label: `Theo chân Huynh trưởng về ${houseMeta.commonRoomName} ngay sau tiệc`, tone: "can_trong" },
          { id: "sr_start_study", label: "Mở Bản đồ Hogwarts để chuẩn bị cho tuần học đầu tiên", tone: "tri_tue" },
        ],
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: "Đại Sảnh Đường", speaker: "Chiếc Mũ Phân Loại", text: next.scene.narration, dialogue: next.scene.dialogue, type: "system" })) };
  }

  // SORTING REVEALED -> FREE ROAM
  if (state.scene.phase === "sorting_revealed") {
    let targetLoc: LocationId = "great_hall";
    if (choice.id === "sr_visit_common") targetLoc = "common_room";
    else if (choice.id === "sr_start_study") targetLoc = "library";

    next = {
      ...next,
      scene: {
        ...next.scene,
        phase: "free_roam",
        dateLabel: "02/09/1991 · 08:30",
      },
    };
    return { nextState: syncQuests(moveToLocation(next, targetLoc)) };
  }

  // FREE ROAM INTERACTIONS (Anti-loop: always mark one-time events & replace choices)
  const loc = LOCATIONS[state.scene.locationId];
  const visitedEvents = next.visitedEvents.includes(choice.id)
    ? next.visitedEvents
    : [...next.visitedEvents, choice.id];
  next.visitedEvents = visitedEvents;

  if (choice.id.startsWith("talk_")) {
    const parts = choice.id.split("_");
    const npcId = parts[parts.length - 1] as NPCId;
    const npc = next.relationships[npcId];

    const npcLines: Record<NPCId, { nar: string; dia: string; delta: number; houseBonus?: number; reason?: string }> = {
      harry: {
        nar: "Harry khép cuốn sách Quidditch lại, chỉnh cặp kính tròn rồi mỉm cười thân thiện với bạn.",
        dia: `"Chào ${playerName}! Tuần đầu ở đây thật choáng ngợp nhỉ? Cậu đã thử tìm đường lên tầng cầu thang tự xoay chưa?"`,
        delta: 5,
      },
      hermione: {
        nar: "Hermione đang ghi chú dày đặc lên tờ giấy da, ngẩng lên ngay khi nghe tiếng bước chân của bạn.",
        dia: `"Ôi ${playerName}, may quá! Nếu cậu sắp thi Bùa Chú hay Biến Hình, nhớ ôn lại chuyển động cổ tay 'lắc nhẹ và vẩy gọn' nhé!"`,
        delta: 5,
      },
      ron: {
        nar: "Ron vừa bẻ nửa chiếc bánh mì kẹp thịt nguội, vừa kể say sưa về đội Chudley Cannons.",
        dia: `"Nghe nói giờ Độc dược của thầy Snape khó nhằn lắm đấy, ${playerName}. Tụi mình nhớ cẩn thận không để mất điểm Nhà!"`,
        delta: 5,
      },
      draco: {
        nar: "Draco khoanh tay đứng dựa vào cột đá lạnh lẽo, ánh mắt xám nhạt quan sát bạn từ đầu đến chân.",
        dia: `"${playerName}, đừng tự làm bẽ mặt mình ở môn Độc dược. Giáo sư Snape không kiên nhẫn với kẻ chậm hiểu đâu."`,
        delta: next.playerHouse === "slytherin" ? 5 : 2,
      },
      neville: {
        nar: "Neville ôm chặt chậu cây nhỏ, gương mặt nhẹ nhõm hẳn khi thấy một gương mặt quen.",
        dia: `"Ở Nhà Kính Thảo Dược mình thấy tự tin hơn hẳn, ${playerName} ạ. Nếu cần ghi nhớ tên thảo mộc, cứ hỏi mình nhé!"`,
        delta: 6,
      },
      mcgonagall: {
        nar: "Giáo sư McGonagall dừng bút lông ngỗng, ánh mắt sắc sảo nhưng đầy khích lệ nhìn thẳng vào bạn.",
        dia: `"Trò ${playerName}, kỷ luật và sự chuẩn bị chu đáo là chìa khóa của phép thuật chân chính. Hãy thể hiện tốt trong bài kiểm tra đầu tuần."`,
        delta: 4,
        houseBonus: 5,
        reason: "Thái độ cầu tiến và lễ phép với Giáo sư McGonagall",
      },
      snape: {
        nar: "Giáo sư Snape khẽ phất tà áo choàng đen như bóng đêm, giọng nói trầm thấp lạnh băng vang lên giữa hầm đá.",
        dia: `"Nếu trò không biết cách giữ trật tự và đo lường chính xác từng giọt độc dược, ${playerName}, tôi khuyên trò hãy đọc lại sách trước khi chạm vào vạc."`,
        delta: next.playerHouse === "slytherin" ? 3 : 1,
      },
      dumbledore: {
        nar: "Hiệu trưởng Dumbledore khẽ gật đầu hiền từ, ánh mắt xanh biếc phản chiếu ánh nến ấm áp.",
        dia: `"Chào trò, ${playerName}. Trường Hogwarts luôn rộng mở những bí mật cho những ai biết đặt câu hỏi đúng lúc."`,
        delta: 5,
      },
      hagrid: {
        nar: "Bác Hagrid cười vang làm rung cả chùm chìa khóa đồng đeo bên hông, vỗ nhẹ vai bạn đầy thân tình.",
        dia: `"Thế nào rồi ${playerName}? Nếu thấy nhớ nhà, cứ ghé qua chòi bác uống tách trà nóng với mấy chiếc bánh đá nhé!"`,
        delta: 6,
      },
      sorting_hat: {
        nar: "Chiếc Mũ Phân Loại nằm yên trên giá gỗ, khẽ rung nhẹ vành mũ.",
        dia: `"Hãy chứng minh lựa chọn của ta dành cho con là đúng đắn!"`,
        delta: 2,
      },
    };

    const data = npcLines[npcId];
    next = applyAffinityDelta(next, npcId, data.delta, 4, `Trò chuyện cùng ${npc.name} tại ${loc.name}.`);
    if (data.houseBonus && next.playerHouse) {
      next = addHousePointsSafe(
        next,
        `ev_npc_bonus_${choice.id}`,
        next.playerHouse,
        data.houseBonus,
        data.reason || "Biểu hiện học tập xuất sắc",
        npc.name,
        next.scene.dateLabel.split(" · ")[0]
      );
    }

    next = {
      ...next,
      scene: {
        ...next.scene,
        speakerId: npcId,
        speakerName: npc.name,
        speakerMood: "Đối thoại",
        narration: data.nar,
        dialogue: data.dia,
        choices: buildExploreChoices(next, state.scene.locationId),
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: loc.name, speaker: npc.name, text: data.nar, dialogue: data.dia, type: "narration" })) };
  }

  if (choice.id.startsWith("inspect_")) {
    let rewardText = "Bạn phát hiện thêm nhiều chi tiết thú vị về kiến trúc cổ kính năm 1991 của Hogwarts.";
    if (state.scene.locationId === "library") {
      next = addInventoryItem(next, {
        id: "book_hogwarts_history",
        name: "Ghi chép Lịch sử Hogwarts (Bản tóm tắt)",
        category: "Sách vở",
        description: "Tài liệu tham khảo quý giá ghi lại truyền thuyết về Tứ Đại Sáng Lập.",
        quantity: 1,
      });
      rewardText = "Trên bàn gỗ sồi có một bản sao tóm tắt Lịch sử Hogwarts chưa có chủ. Bạn cất cẩn thận vào túi đồ.";
    } else if (state.scene.locationId === "herbology_greenhouse") {
      next = addInventoryItem(next, {
        id: "herb_dittany",
        name: "Nhánh Bạch Tiên Khô",
        category: "Độc dược",
        description: "Thảo dược sơ cứu phổ biến dùng trong điều chế thuốc hồi phục.",
        quantity: 1,
      });
      rewardText = "Bạn thu được một nhánh Bạch Tiên khô đạt chuẩn trên kệ mẫu vật thực hành.";
    } else if (state.scene.locationId === "charms_classroom" && next.playerHouse) {
      next = addHousePointsSafe(
        next,
        "ev_charms_practice_feather",
        next.playerHouse,
        5,
        "Thực hành nâng lông vũ thành công ngay lần thử đầu tiên",
        "Giáo sư Filius Flitwick",
        "03/09/1991"
      );
      rewardText = "Chiếc lông vũ bay bổng nhẹ nhàng trước sự ngạc nhiên của cả lớp! Giáo sư Flitwick vỗ tay cộng cho Nhà bạn 5 điểm.";
    }

    next = {
      ...next,
      scene: {
        ...next.scene,
        speakerId: "narrator",
        speakerName: loc.name,
        speakerMood: "Khám phá",
        narration: rewardText,
        dialogue: "Bạn ghi chép cẩn thận vào sổ tay biên niên sử trước khi tiếp tục hành trình.",
        choices: buildExploreChoices(next, state.scene.locationId),
      },
    };
    return { nextState: syncQuests(appendLog(next, { dateLabel: next.scene.dateLabel, locationName: loc.name, speaker: "Khám phá", text: rewardText, type: "narration" })) };
  }

  if (choice.id.startsWith("study_more_")) {
    const subj = choice.id.replace("study_more_", "") as ExamSubjectId;
    return { nextState: syncQuests(next), openExamSubject: subj };
  }

  // Fallback generic transition
  next = {
    ...next,
    scene: {
      ...next.scene,
      choices: buildExploreChoices(next, state.scene.locationId),
    },
  };
  return { nextState: syncQuests(next) };
}

export function gradeOfficialExam(
  state: GameState,
  subjectId: ExamSubjectId,
  correctCount: number,
  totalCount: number
): { nextState: GameState; score: number; grade: HogwartsGrade; pointsAwarded: number; isPractice: boolean } {
  const existing = state.exams[subjectId];
  const score = Math.round((correctCount / Math.max(1, totalCount)) * 100);
  const grade: HogwartsGrade =
    score >= 90 ? "O" : score >= 75 ? "E" : score >= 55 ? "A" : score >= 35 ? "P" : "D";

  // Anti-bug rule: Official exam can ONLY be graded once! Afterwards, it's practice-only.
  if (existing.status === "graded") {
    const updated: GameState = {
      ...state,
      exams: {
        ...state.exams,
        [subjectId]: {
          ...existing,
          practiceCount: existing.practiceCount + 1,
        },
      },
    };
    return { nextState: updated, score, grade, pointsAwarded: 0, isPractice: true };
  }

  const subject = EXAM_SUBJECTS[subjectId];
  const pointsAwarded = grade === "O" ? 15 : grade === "E" ? 10 : grade === "A" ? 5 : 0;

  let next: GameState = {
    ...state,
    exams: {
      ...state.exams,
      [subjectId]: {
        ...existing,
        status: "graded",
        officialScore: score,
        grade,
        completedAt: new Date().toLocaleDateString("vi-VN"),
      },
    },
  };

  if (pointsAwarded > 0 && next.playerHouse) {
    next = addHousePointsSafe(
      next,
      `ev_exam_${subjectId}`,
      next.playerHouse,
      pointsAwarded,
      `Đạt hạng ${grade} (${score}/100) kỳ thi chính thức ${subject.name}`,
      subject.professor,
      "05/09/1991"
    );
  }

  next = appendLog(next, {
    dateLabel: next.scene.dateLabel,
    locationName: LOCATIONS[subject.locationId].name,
    speaker: subject.professor,
    text: `Hoàn thành kỳ thi chính thức ${subject.name}: ${score}/100 điểm (Xếp hạng ${grade}).${
      pointsAwarded > 0 && next.playerHouse
        ? ` +${pointsAwarded} điểm cho Nhà ${HOUSES[next.playerHouse].name}.`
        : ""
    }`,
    type: "system",
  });

  if (next.scene.phase === "free_roam") {
    next = {
      ...next,
      scene: {
        ...next.scene,
        choices: buildExploreChoices(next, next.scene.locationId),
      },
    };
  }

  return { nextState: syncQuests(next), score, grade, pointsAwarded, isPractice: false };
}

export function applyLocalFreeAction(state: GameState, actionText: string): GameState {
  const clean = actionText.trim();
  const lower = clean.toLowerCase();
  const loc = LOCATIONS[state.scene.locationId];
  const playerName = state.profile?.name || "Bạn";

  let next = appendLog(state, {
    dateLabel: state.scene.dateLabel,
    locationName: loc.name,
    speaker: playerName,
    text: clean,
    type: "action",
  });

  // Contextual Vietnamese keyword responder so free actions always feel reactive even offline
  let speakerId: ActiveScene["speakerId"] = "narrator";
  let speakerName = loc.name;
  let narration = `${playerName} thực hiện hành động giữa khung cảnh ${loc.name.toLowerCase()}. Mọi ánh nhìn xung quanh khẽ dõi theo từng cử chỉ của bạn.`;
  let dialogue = "";

  if (/(harry|potter)/.test(lower)) {
    speakerId = "harry";
    speakerName = "Harry Potter";
    next = applyAffinityDelta(next, "harry", 3, 2);
    narration = "Harry nghe thấy lời bạn nói, khẽ quay sang với vẻ mặt chân thành.";
    dialogue = `"Mình cũng đang nghĩ giống ${playerName} đấy. Năm đầu tiên ở Hogwarts chuyện gì cũng mới mẻ cả!"`;
  } else if (/(hermione|granger|sách|học|bùa)/.test(lower)) {
    speakerId = "hermione";
    speakerName = "Hermione Granger";
    next = applyAffinityDelta(next, "hermione", 3, 2);
    narration = "Hermione gật đầu tán thành đầy nghiêm túc, tay vẫn giữ mép trang sách dày.";
    dialogue = `"Ý kiến hay đấy ${playerName}! Chỉ cần nắm vững lý thuyết trước thì thực hành sẽ an toàn hơn nhiều."`;
  } else if (/(ron|weasley|ăn|bánh|kẹo)/.test(lower)) {
    speakerId = "ron";
    speakerName = "Ron Weasley";
    next = applyAffinityDelta(next, "ron", 3, 2);
    narration = "Ron cười toe toét, vỗ nhẹ vào vai bạn.";
    dialogue = `"Nghe hợp lý đấy chứ! Lát nữa xuống Đại Sảnh Đường chắc chắn có món thịt nướng ngon tuyệt."`;
  } else if (/(draco|malfoy|slytherin)/.test(lower)) {
    speakerId = "draco";
    speakerName = "Draco Malfoy";
    next = applyAffinityDelta(next, "draco", 2, 1);
    narration = "Draco nhướng mày nhìn bạn đầy dò xét rồi hạ giọng.";
    dialogue = `"Khá thú vị đấy, ${playerName}. Hãy giữ vững lập trường đó nếu cậu muốn đi đường dài ở Hogwarts."`;
  } else if (/(neville|cóc|trevor|cây)/.test(lower)) {
    speakerId = "neville";
    speakerName = "Neville Longbottom";
    next = applyAffinityDelta(next, "neville", 4, 3);
    narration = "Neville mỉm cười rụt rè nhưng ánh mắt ấm áp hẳn lên.";
    dialogue = `"Cảm ơn ${playerName} đã để tâm. Có bạn nói chuyện cùng mình thấy đỡ lo hơn nhiều."`;
  } else if (/(lumos|đũa|phép|thần chú)/.test(lower)) {
    narration = `${playerName} giơ nhẹ cây đũa phép năm nhất lên. Một đốm sáng vàng ấm bừng lên ở đầu đũa, soi rõ từng đường vân đá Gothic cổ kính xung quanh.`;
    dialogue = "Luồng ma thuật ổn định đáp lại sự tập trung của bạn.";
  } else if (/(mũ|phân loại)/.test(lower) && state.playerHouse) {
    speakerId = "sorting_hat";
    speakerName = "Ký ức Chiếc Mũ";
    narration = `Bạn nhớ lại lời thì thầm của Chiếc Mũ Phân Loại đêm 01/09/1991 khi xướng tên Nhà ${HOUSES[state.playerHouse].name}.`;
    dialogue = `"Hãy sống xứng đáng với niềm tin của Nhà ${HOUSES[state.playerHouse].name}, ${playerName}."`;
  }

  // Generate fresh choices that never repeat the exact previous turn's static set
  const refreshedChoices =
    next.scene.phase === "free_roam"
      ? buildExploreChoices(next, next.scene.locationId)
      : next.scene.choices;

  next = {
    ...next,
    scene: {
      ...next.scene,
      speakerId,
      speakerName,
      speakerMood: "Phản hồi tự do",
      narration,
      dialogue,
      choices: refreshedChoices,
      turnCounter: next.scene.turnCounter + 1,
    },
  };

  return syncQuests(
    appendLog(next, {
      dateLabel: next.scene.dateLabel,
      locationName: loc.name,
      speaker: speakerName,
      text: narration,
      dialogue: dialogue || undefined,
      type: "narration",
    })
  );
}

export function applyAiNarrationResult(
  state: GameState,
  actionText: string,
  aiData: {
    narration: string;
    speakerId: string;
    speakerName: string;
    dialogue: string;
    affinityDelta: number;
    housePointDelta: number;
    housePointReason: string;
    nextChoices: Array<{ label: string; tone: string }>;
  }
): GameState {
  const loc = LOCATIONS[state.scene.locationId];
  const playerName = state.profile?.name || "Bạn";

  let next = appendLog(state, {
    dateLabel: state.scene.dateLabel,
    locationName: loc.name,
    speaker: playerName,
    text: actionText,
    type: "action",
  });

  const validNpcIds: NPCId[] = [
    "harry",
    "hermione",
    "ron",
    "draco",
    "neville",
    "mcgonagall",
    "snape",
    "dumbledore",
    "hagrid",
    "sorting_hat",
  ];
  const speakerId = validNpcIds.includes(aiData.speakerId as NPCId)
    ? (aiData.speakerId as NPCId)
    : "narrator";

  if (speakerId !== "narrator" && aiData.affinityDelta !== 0) {
    next = applyAffinityDelta(next, speakerId, clamp(aiData.affinityDelta, -4, 5), 2);
  }

  if (
    next.playerHouse &&
    aiData.housePointDelta !== 0 &&
    aiData.housePointReason?.trim()
  ) {
    const safeDelta = clamp(aiData.housePointDelta, -10, 10);
    next = addHousePointsSafe(
      next,
      `ev_ai_${Date.now()}`,
      next.playerHouse,
      safeDelta,
      aiData.housePointReason.trim(),
      aiData.speakerName || "Giáo sư Hogwarts",
      next.scene.dateLabel.split(" · ")[0]
    );
  }

  const validTones = ["can_trong", "than_thien", "tao_bao", "tri_tue"] as const;
  const generatedChoices: StoryChoice[] =
    next.scene.phase === "free_roam" && Array.isArray(aiData.nextChoices) && aiData.nextChoices.length > 0
      ? aiData.nextChoices.slice(0, 4).map((c, idx) => ({
          id: `ai_choice_${Date.now()}_${idx}`,
          label: c.label,
          tone: validTones.includes(c.tone as (typeof validTones)[number])
            ? (c.tone as StoryChoice["tone"])
            : "than_thien",
        }))
      : next.scene.choices;

  next = {
    ...next,
    scene: {
      ...next.scene,
      speakerId,
      speakerName: aiData.speakerName || loc.name,
      speakerMood: "Diễn biến mở",
      narration: aiData.narration,
      dialogue: aiData.dialogue || "",
      choices: generatedChoices,
      turnCounter: next.scene.turnCounter + 1,
    },
  };

  return syncQuests(
    appendLog(next, {
      dateLabel: next.scene.dateLabel,
      locationName: loc.name,
      speaker: aiData.speakerName || "Biên niên sử",
      text: aiData.narration,
      dialogue: aiData.dialogue || undefined,
      type: "narration",
    })
  );
}
