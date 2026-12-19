import {
  CharacterProfile,
  ExamProgress,
  ExamSubjectId,
  GameState,
  HouseId,
  InventoryItem,
  LocationId,
  NPCId,
  NPCRelationship,
  Quest,
} from "../types/game";

export const SCENE_IMAGES = {
  kingsCross: "/src/assets/images/scene_kings_cross_platform_1797666379861.jpg",
  express: "/src/assets/images/scene_express_compartment_1797666379241.jpg",
  blackLake: "/src/assets/images/scene_black_lake_castle_1797666380189.jpg",
  greatHall: "/src/assets/images/scene_great_hall_sorting_1797666379898.jpg",
  sortingHat: "/src/assets/images/portrait_sorting_hat_1797666378794.jpg",
  studyHall: "/src/assets/images/scene_castle_study_hall_1797666381609.jpg",
} as const;

export interface HouseMeta {
  id: HouseId;
  name: string;
  founder: string;
  traits: string;
  commonRoomName: string;
  accentHex: string;
  badgeBg: string;
  borderHex: string;
  motto: string;
}

export const HOUSES: Record<HouseId, HouseMeta> = {
  gryffindor: {
    id: "gryffindor",
    name: "Gryffindor",
    founder: "Godric Gryffindor",
    traits: "Dũng cảm · Hào hiệp · Quả cảm",
    commonRoomName: "Tháp Gryffindor",
    accentHex: "#c94a38",
    badgeBg: "rgba(153, 35, 28, 0.25)",
    borderHex: "rgba(201, 74, 56, 0.55)",
    motto: "Nơi trú ngụ của những trái tim can trường.",
  },
  slytherin: {
    id: "slytherin",
    name: "Slytherin",
    founder: "Salazar Slytherin",
    traits: "Tham vọng · Khôn ngoan · Kiên định",
    commonRoomName: "Hầm Đá Slytherin",
    accentHex: "#3b8c66",
    badgeBg: "rgba(24, 88, 59, 0.25)",
    borderHex: "rgba(59, 140, 102, 0.55)",
    motto: "Những kẻ khao khát vươn tới đỉnh cao sẽ tìm thấy tri kỷ.",
  },
  ravenclaw: {
    id: "ravenclaw",
    name: "Ravenclaw",
    founder: "Rowena Ravenclaw",
    traits: "Trí tuệ · Sáng suốt · Hiếu kỳ",
    commonRoomName: "Tháp Tây Ravenclaw",
    accentHex: "#4e7db8",
    badgeBg: "rgba(37, 74, 128, 0.25)",
    borderHex: "rgba(78, 125, 184, 0.55)",
    motto: "Trí tuệ vượt bậc là kho báu quý giá nhất.",
  },
  hufflepuff: {
    id: "hufflepuff",
    name: "Hufflepuff",
    founder: "Helga Hufflepuff",
    traits: "Trung thực · Kiên trì · Bao dung",
    commonRoomName: "Hầm Ấm Hufflepuff",
    accentHex: "#cfa23d",
    badgeBg: "rgba(161, 121, 31, 0.25)",
    borderHex: "rgba(207, 162, 61, 0.55)",
    motto: "Chính trực, tận tâm và không ngại nhọc nhằn.",
  },
};

export interface LocationMeta {
  id: LocationId;
  name: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  fallbackGradient: string;
  npcsPresent: NPCId[];
  subjectId?: ExamSubjectId;
  coords: { x: number; y: number };
}

export const LOCATIONS: Record<LocationId, LocationMeta> = {
  kings_cross: {
    id: "kings_cross",
    name: "Sân ga 9¾",
    subtitle: "Nhà ga Ngã tư Vua · London",
    description: "Làn hơi nước ấm quyện dưới mái vòm sắt thời Victoria, nơi đầu máy hơi nước đỏ thẫm chờ giờ khởi hành 11:00.",
    imageUrl: SCENE_IMAGES.kingsCross,
    fallbackGradient: "from-[#2a1916] via-[#171316] to-[#0d0f14]",
    npcsPresent: ["harry", "ron", "neville"],
    coords: { x: 14, y: 82 },
  },
  hogwarts_express: {
    id: "hogwarts_express",
    name: "Tàu Tốc Hành Hogwarts",
    subtitle: "Hành trình xuyên cao nguyên Scotland",
    description: "Toa tàu bọc nhung đỏ rượu vang chạy qua những ngọn đồi sương mù, thơm mùi bánh bí ngô và Sô-cô-la Ếch.",
    imageUrl: SCENE_IMAGES.express,
    fallbackGradient: "from-[#2a151a] via-[#171419] to-[#0b0d12]",
    npcsPresent: ["harry", "ron", "hermione", "draco", "neville"],
    coords: { x: 32, y: 76 },
  },
  black_lake: {
    id: "black_lake",
    name: "Hồ Đen & Bến Thuyền",
    subtitle: "Chân vách đá Hogwarts",
    description: "Mặt hồ phẳng lặng như gương soi bóng tòa lâu đài rực sáng hàng trăm ô cửa sổ Gothic trên đỉnh núi.",
    imageUrl: SCENE_IMAGES.blackLake,
    fallbackGradient: "from-[#101c26] via-[#0d141c] to-[#090c11]",
    npcsPresent: ["hagrid", "neville", "harry"],
    coords: { x: 24, y: 58 },
  },
  great_hall: {
    id: "great_hall",
    name: "Đại Sảnh Đường",
    subtitle: "Trung tâm lâu đài Hogwarts",
    description: "Trần nhà phản chiếu bầu trời sao tháng Chín, hàng trăm ngọn nến sáp lơ lửng phía trên bốn dãy bàn gỗ sồi dài.",
    imageUrl: SCENE_IMAGES.greatHall,
    fallbackGradient: "from-[#261d12] via-[#14151c] to-[#0b0d12]",
    npcsPresent: ["dumbledore", "mcgonagall", "harry", "hermione", "ron"],
    subjectId: "transfiguration",
    coords: { x: 50, y: 46 },
  },
  common_room: {
    id: "common_room",
    name: "Phòng Sinh Hoạt Chung",
    subtitle: "Nơi nghỉ ngơi riêng của Nhà",
    description: "Lò sưởi bập bùng ánh lửa, ghế bành êm ái và những bức thảm thêu cổ kính mang dấu ấn Nhà của bạn.",
    imageUrl: SCENE_IMAGES.studyHall,
    fallbackGradient: "from-[#231914] via-[#14151d] to-[#0b0d12]",
    npcsPresent: ["harry", "hermione", "ron", "draco", "neville"],
    coords: { x: 74, y: 34 },
  },
  library: {
    id: "library",
    name: "Thư Viện Hogwarts",
    subtitle: "Kho tri thức cổ đại",
    description: "Hàng nghìn cuốn sách bọc da cao vút tận trần vòm, ánh đèn dầu vàng dịu soi trang giấy da cổ.",
    imageUrl: SCENE_IMAGES.studyHall,
    fallbackGradient: "from-[#1f1c16] via-[#13151d] to-[#0b0d12]",
    npcsPresent: ["hermione", "mcgonagall"],
    subjectId: "dada",
    coords: { x: 64, y: 22 },
  },
  potions_dungeon: {
    id: "potions_dungeon",
    name: "Hầm Độc Dược",
    subtitle: "Tầng hầm lạnh lẽo phía Bắc",
    description: "Không khí mát lạnh sực mùi thảo mộc ngâm, những chiếc lọ thủy tinh lấp lánh dưới ánh lửa xanh nhạt.",
    imageUrl: SCENE_IMAGES.studyHall,
    fallbackGradient: "from-[#10211c] via-[#0e1418] to-[#090b10]",
    npcsPresent: ["snape", "draco"],
    subjectId: "potions",
    coords: { x: 46, y: 74 },
  },
  charms_classroom: {
    id: "charms_classroom",
    name: "Phòng Học Bùa Chú",
    subtitle: "Tầng ba cánh Đông",
    description: "Những chồng sách cổ làm bục giảng, lông vũ bay lơ lửng thử nghiệm và âm thanh thần chú vang nhẹ.",
    imageUrl: SCENE_IMAGES.studyHall,
    fallbackGradient: "from-[#161c29] via-[#12141c] to-[#0b0d12]",
    npcsPresent: ["hermione", "ron"],
    subjectId: "charms",
    coords: { x: 78, y: 56 },
  },
  herbology_greenhouse: {
    id: "herbology_greenhouse",
    name: "Nhà Kính Thảo Dược",
    subtitle: "Khu vườn kính sau lâu đài",
    description: "Hơi đất ẩm ấm áp, mùi lá bạc hà phép và những chậu cây biết rung rinh trong nắng sớm Scotland.",
    imageUrl: SCENE_IMAGES.blackLake,
    fallbackGradient: "from-[#132217] via-[#101715] to-[#0b0d12]",
    npcsPresent: ["neville", "hagrid"],
    subjectId: "herbology",
    coords: { x: 32, y: 30 },
  },
  flying_grounds: {
    id: "flying_grounds",
    name: "Sân Tập Bay",
    subtitle: "Thảm cỏ xanh hướng Tây",
    description: "Bãi cỏ rộng lộng gió nhìn ra Rừng Cấm, nơi những cây chổi gỗ đào tạo học sinh năm nhất giữ thăng bằng.",
    imageUrl: SCENE_IMAGES.blackLake,
    fallbackGradient: "from-[#162028] via-[#11161e] to-[#0b0d12]",
    npcsPresent: ["harry", "ron", "draco", "hagrid"],
    coords: { x: 16, y: 36 },
  },
};

export const EMPTY_CHARACTER_PROFILE: CharacterProfile = {
  name: "",
  gender: "",
  appearance: "",
  hairColor: "",
  eyeColor: "",
  height: "",
  personality: "",
  familyBackground: "",
  bloodStatus: "",
  pastAndSecret: "",
  createdAt: "",
};

export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamSubjectMeta {
  id: ExamSubjectId;
  name: string;
  professor: string;
  locationId: LocationId;
  summary: string;
  questions: ExamQuestion[];
}

export const EXAM_SUBJECTS: Record<ExamSubjectId, ExamSubjectMeta> = {
  charms: {
    id: "charms",
    name: "Bùa Chú (Charms)",
    professor: "Giáo sư Filius Flitwick",
    locationId: "charms_classroom",
    summary: "Kiểm tra kỹ thuật vẩy đũa và phát âm chuẩn cho học sinh năm nhất.",
    questions: [
      {
        id: "ch1",
        prompt: "Động tác đũa phép chuẩn xác cho bùa nâng vật Wingardium Leviosa là gì?",
        options: [
          "Vẩy mạnh rồi gõ xuống thật dứt khoát",
          "Lắc nhẹ và vẩy gọn (Swish and flick)",
          "Vẽ vòng tròn ba lần ngược chiều kim đồng hồ",
          "Chỉ thẳng đầu đũa không cần di chuyển cổ tay",
        ],
        correctIndex: 1,
        explanation: "Giáo sư Flitwick luôn nhấn mạnh động tác 'lắc nhẹ và vẩy gọn' cùng phát âm Gar-di-um.",
      },
      {
        id: "ch2",
        prompt: "Câu thần chú tạo ánh sáng ở đầu đũa phép là gì?",
        options: ["Nox", "Lumos", "Alohomora", "Reparo"],
        correctIndex: 1,
        explanation: "Lumos thắp sáng đầu đũa phép, còn Nox dùng để tắt ánh sáng đó.",
      },
      {
        id: "ch3",
        prompt: "Bùa chú mở khóa đơn giản Alohomora không có tác dụng với loại khóa nào?",
        options: [
          "Khóa đồng thông thường",
          "Khóa cửa gỗ phòng học",
          "Khóa đã được ếm bùa chống mở phép thuật",
          "Khóa rương hành lý cũ",
        ],
        correctIndex: 2,
        explanation: "Các ổ khóa được gia cố bằng bùa chống xâm nhập sẽ kháng lại Alohomora.",
      },
    ],
  },
  potions: {
    id: "potions",
    name: "Độc Dược (Potions)",
    professor: "Giáo sư Severus Snape",
    locationId: "potions_dungeon",
    summary: "Bài vấn đáp nghiêm ngặt về nguyên liệu cổ điển và phản ứng vạc thiếc.",
    questions: [
      {
        id: "po1",
        prompt: "Khi cho bột rễ cây Lan Nhật Quang (Asphodel) vào dịch ngâm cây Ngải Cứu (Wormwood), thứ gì sẽ được tạo ra?",
        options: [
          "Thuốc Chữa Nhọt",
          "Thuốc Ngủ Mê Hồn (Draught of Living Death)",
          "Phúc Lạc Dược",
          "Độc Dược Đa Dịch",
        ],
        correctIndex: 1,
        explanation: "Đây là câu hỏi đầu tiên Giáo sư Snape từng đặt ra trong tiết Độc dược năm 1991.",
      },
      {
        id: "po2",
        prompt: "Viên đá Bezoar dùng để giải hầu hết các loại độc được lấy từ đâu?",
        options: [
          "Dưới đáy Hồ Đen",
          "Dạ dày của con dê",
          "Vỏ cây Liễu Roi",
          "Lông đuôi kỳ lân",
        ],
        correctIndex: 1,
        explanation: "Bezoar là viên đá hình thành trong dạ dày dê, có khả năng trung hòa nhiều loại độc tố.",
      },
      {
        id: "po3",
        prompt: "Khi nấu Thuốc Chữa Nhọt, hành động nào bắt buộc trước khi thả gai nhím vào vạc?",
        options: [
          "Đun sôi vạc thật mạnh khi thêm gai nhím",
          "Nhấc vạc ra khỏi ngọn lửa rồi mới thả gai nhím",
          "Thêm sừng kỳ lân trước khi khuấy ngược",
          "Đóng nắp vạc ngay lập tức",
        ],
        correctIndex: 1,
        explanation: "Nếu thả gai nhím khi vạc vẫn đặt trên lửa, hỗn hợp sẽ bốc khói xanh độc hại và làm chảy vạc.",
      },
    ],
  },
  transfiguration: {
    id: "transfiguration",
    name: "Biến Hình (Transfiguration)",
    professor: "Giáo sư Minerva McGonagall",
    locationId: "great_hall",
    summary: "Nguyên lý biến đổi hình thái và kiểm soát tập trung cao độ.",
    questions: [
      {
        id: "tr1",
        prompt: "Bài thực hành Biến Hình đầu tiên của học sinh năm nhất là biến que diêm thành vật gì?",
        options: [
          "Một chiếc lông ngỗng",
          "Một cây kim bạc",
          "Một chiếc cúc áo đồng",
          "Một con bọ cánh cứng",
        ],
        correctIndex: 1,
        explanation: "Học sinh năm nhất tập biến que diêm gỗ thành chiếc kim khâu mảnh và nhọn.",
      },
      {
        id: "tr2",
        prompt: "Yếu tố nào quyết định thành công lớn nhất khi thực hiện Biến Hình?",
        options: [
          "Hô câu thần chú càng to càng tốt",
          "Hình dung rõ ràng hình dạng đích và sự tập trung tuyệt đối",
          "Dùng đũa phép dài hơn 12 inch",
          "Đứng xoay lưng về phía ánh sáng",
        ],
        correctIndex: 1,
        explanation: "Biến Hình là bộ môn khoa học phép thuật đòi hỏi kỷ luật tinh thần và hình dung chuẩn xác.",
      },
      {
        id: "tr3",
        prompt: "Theo Luật Biến Hình Cơ Bản của Gamp, thứ nào KHÔNG thể tạo ra từ hư vô?",
        options: [
          "Ánh sáng ấm",
          "Thức ăn dinh dưỡng",
          "Nước uống",
          "Ghế gỗ đơn giản",
        ],
        correctIndex: 1,
        explanation: "Thức ăn là ngoại lệ đầu tiên trong năm Ngoại lệ Căn bản của Định luật Gamp.",
      },
    ],
  },
  dada: {
    id: "dada",
    name: "Phòng Chống Nghệ Thuật Hắc Ám",
    professor: "Giáo sư Quirinus Quirrell",
    locationId: "library",
    summary: "Kiến thức nền tảng về sinh vật hắc ám và bùa phòng vệ căn bản.",
    questions: [
      {
        id: "da1",
        prompt: "Vật liệu tự nhiên nào thường được nhắc đến để xua đuổi ma cà rồng theo giáo trình cơ bản?",
        options: [
          "Tỏi tươi",
          "Bột ngọc trai",
          "Lá nguyệt quế khô",
          "Muối biển trắng",
        ],
        correctIndex: 0,
        explanation: "Giáo trình phòng vệ cơ bản năm 1991 liệt kê tỏi là biện pháp xua đuổi ma cà rồng truyền thống.",
      },
      {
        id: "da2",
        prompt: "Câu thần chú tạo tia lửa đỏ từ đầu đũa để báo hiệu hoặc đẩy lùi mối nguy nhỏ là gì?",
        options: ["Periculum", "Lumos Maxima", "Diffindo", "Scourgify"],
        correctIndex: 0,
        explanation: "Periculum bắn ra chùm tia lửa đỏ sáng rõ trên bầu trời.",
      },
      {
        id: "da3",
        prompt: "Khi đối mặt với sinh vật hắc ám chưa rõ tập tính, quy tắc an toàn đầu tiên cho học sinh năm nhất là gì?",
        options: [
          "Tấn công phủ đầu ngay lập tức",
          "Giữ khoảng cách, quan sát điểm yếu và gọi giáo sư hỗ trợ",
          "Quay lưng chạy thật nhanh vào Rừng Cấm",
          "Cất đũa phép vào túi để tỏ thiện chí",
        ],
        correctIndex: 1,
        explanation: "Kỷ luật tự vệ yêu cầu giữ bình tĩnh, quan sát và không hành động liều lĩnh khi chưa đủ năng lực.",
      },
    ],
  },
  herbology: {
    id: "herbology",
    name: "Thảo Dược Học (Herbology)",
    professor: "Giáo sư Pomona Sprout",
    locationId: "herbology_greenhouse",
    summary: "Nhận biết thảo mộc phép thuật và cách chăm sóc trong Nhà Kính số 1.",
    questions: [
      {
        id: "he1",
        prompt: "Loại cây dây leo sợ ánh sáng rực rỡ và siết chặt kẻ nào vùng vẫy trong nó là gì?",
        options: [
          "Cây Nhân Sâm Mandrake",
          "Cạm Bẫy Quỷ (Devil's Snare)",
          "Cây Bạch Tiên",
          "Cây Đuôi Ngựa",
        ],
        correctIndex: 1,
        explanation: "Cạm Bẫy Quỷ ưa ẩm tối và sợ ánh sáng mạnh — bình tĩnh thả lỏng sẽ giúp thoát khỏi dây leo.",
      },
      {
        id: "he2",
        prompt: "Nhựa cây Bạch Tiên (Dittany) có công dụng nổi bật nào trong sơ cứu phép thuật?",
        options: [
          "Gây ngủ sâu trong 12 giờ",
          "Làm liền vết thương ngoài da nhanh chóng",
          "Tăng tốc độ bay trên chổi",
          "Phát sáng trong đêm tối",
        ],
        correctIndex: 1,
        explanation: "Tinh chất Bạch Tiên là phương thuốc tái tạo da và cầm máu thiết yếu.",
      },
      {
        id: "he3",
        prompt: "Khi làm việc ở Nhà Kính với cây có gai bắn dịch, học sinh luôn phải mang trang bị nào?",
        options: [
          "Găng tay da rồng",
          "Áo choàng tàng hình",
          "Kính đồng hồ cát",
          "Giày trượt băng",
        ],
        correctIndex: 0,
        explanation: "Găng tay da rồng bảo vệ đôi tay khỏi nhựa độc, gai nhọn và vết cắn của thực vật phép thuật.",
      },
    ],
  },
};

export function createInitialRelationships(): Record<NPCId, NPCRelationship> {
  return {
    harry: {
      id: "harry",
      name: "Harry Potter",
      role: "Học sinh năm nhất · Cậu Bé Sống Sót",
      house: "gryffindor",
      affinity: 5,
      trust: 10,
      met: false,
      notes: ["Vừa mới rời nhà Dursley, còn nhiều điều chưa biết về giới phù thủy."],
    },
    hermione: {
      id: "hermione",
      name: "Hermione Granger",
      role: "Học sinh năm nhất · Học giả trẻ",
      house: "gryffindor",
      affinity: 0,
      trust: 5,
      met: false,
      notes: ["Đã đọc thuộc lòng gần hết sách giáo khoa năm nhất trước khi nhập học."],
    },
    ron: {
      id: "ron",
      name: "Ron Weasley",
      role: "Học sinh năm nhất · Nhà Weasley",
      house: "gryffindor",
      affinity: 0,
      trust: 5,
      met: false,
      notes: ["Con út thứ sáu trong gia đình phù thủy thuần chủng đông đúc nhưng ấm áp."],
    },
    draco: {
      id: "draco",
      name: "Draco Malfoy",
      role: "Học sinh năm nhất · Gia tộc Malfoy",
      house: "slytherin",
      affinity: -5,
      trust: 0,
      met: false,
      notes: ["Kiêu hãnh về huyết thống, luôn tìm kiếm đồng minh xứng tầm."],
    },
    neville: {
      id: "neville",
      name: "Neville Longbottom",
      role: "Học sinh năm nhất · Hay làm lạc cóc Trevor",
      house: "gryffindor",
      affinity: 5,
      trust: 10,
      met: false,
      notes: ["Hiền lành, hơi rụt rè nhưng có tình yêu đặc biệt với Thảo dược học."],
    },
    mcgonagall: {
      id: "mcgonagall",
      name: "Giáo sư Minerva McGonagall",
      role: "Phó Hiệu trưởng · Giáo sư Biến Hình",
      house: "faculty",
      affinity: 5,
      trust: 15,
      met: false,
      notes: ["Nghiêm khắc, công bằng tuyệt đối và giữ kỷ luật cao."],
    },
    snape: {
      id: "snape",
      name: "Giáo sư Severus Snape",
      role: "Chủ nhiệm Slytherin · Giáo sư Độc Dược",
      house: "faculty",
      affinity: -5,
      trust: 5,
      met: false,
      notes: ["Ánh mắt sắc lạnh, không dung thứ cho sự cẩu thả trong hầm Độc dược."],
    },
    dumbledore: {
      id: "dumbledore",
      name: "Hiệu trưởng Albus Dumbledore",
      role: "Hiệu trưởng Trường Hogwarts",
      house: "faculty",
      affinity: 10,
      trust: 15,
      met: false,
      notes: ["Vị pháp sư thông thái, ánh mắt xanh lấp lánh sau cặp kính nửa vầng trăng."],
    },
    hagrid: {
      id: "hagrid",
      name: "Bác Rubeus Hagrid",
      role: "Người Giữ Khóa & Đất Đai Hogwarts",
      house: "faculty",
      affinity: 10,
      trust: 15,
      met: false,
      notes: ["Thân thiện, yêu thương các sinh vật kỳ bí và luôn chăm lo cho học sinh năm nhất."],
    },
    sorting_hat: {
      id: "sorting_hat",
      name: "Chiếc Mũ Phân Loại",
      role: "Cổ vật của Tứ Đại Sáng Lập",
      house: "artifact",
      affinity: 15,
      trust: 20,
      met: false,
      notes: ["Nhìn thấu tâm trí và tiềm năng thật sự bên trong mỗi học trò."],
    },
  };
}

export function createInitialInventory(): InventoryItem[] {
  return [
    {
      id: "ticket_934",
      name: "Vé tàu Sân ga 9¾",
      category: "Vật phẩm",
      description: "Tấm vé cứng màu kem in chữ vàng: Khởi hành từ Ngã tư Vua đúng 11 giờ trưa ngày 01/09/1991.",
      quantity: 1,
    },
    {
      id: "wand_first",
      name: "Đũa phép Năm Nhất (Gỗ Tần bì · Lông Phượng hoàng)",
      category: "Đũa phép",
      description: "Mua tại tiệm Ollivanders ở Hẻm Xéo — ấm áp nhẹ trong lòng bàn tay, dài 11 inch rưỡi.",
      quantity: 1,
      equipped: true,
    },
    {
      id: "robe_plain",
      name: "Áo chùng Hogwarts Đen Trơn",
      category: "Trang phục",
      description: "Đồng phục năm nhất chưa gắn huy hiệu Nhà, chờ giây phút Chiếc Mũ Phân Loại lên tiếng.",
      quantity: 1,
      equipped: true,
    },
    {
      id: "book_standard_spells",
      name: "Sách Bùa Chú Tiêu Chuẩn (Cấp độ 1)",
      category: "Sách vở",
      description: "Tác giả Miranda Goshawk — cuốn giáo trình căn bản cho mọi học sinh năm nhất.",
      quantity: 1,
    },
    {
      id: "cauldron_pewter",
      name: "Vạc thiếc cỡ 2",
      category: "Vật phẩm",
      description: "Đạt chuẩn quy định của Trường Phù thủy và Pháp sư Hogwarts.",
      quantity: 1,
    },
  ];
}

export function createInitialExams(): Record<ExamSubjectId, ExamProgress> {
  return {
    charms: { subjectId: "charms", status: "locked", officialScore: null, grade: null, practiceCount: 0 },
    potions: { subjectId: "potions", status: "locked", officialScore: null, grade: null, practiceCount: 0 },
    transfiguration: { subjectId: "transfiguration", status: "locked", officialScore: null, grade: null, practiceCount: 0 },
    dada: { subjectId: "dada", status: "locked", officialScore: null, grade: null, practiceCount: 0 },
    herbology: { subjectId: "herbology", status: "locked", officialScore: null, grade: null, practiceCount: 0 },
  };
}

export function createInitialQuests(): Quest[] {
  return [
    {
      id: "q_prologue_express",
      title: "Chuyến Tàu Ngày Tựu Trường",
      chapter: "Chương 1 · 01/09/1991",
      description: "Bước qua rào chắn Sân ga 9¾, lên Tàu Tốc Hành Hogwarts và làm quen với các bạn đồng khóa năm 1991.",
      status: "active",
      rewardText: "Mở đường tới Hồ Đen & Lễ Phân Loại",
      objectives: [
        { id: "o_board_train", text: "Bước lên Tàu Tốc Hành Hogwarts tại Sân ga 9¾", done: false },
        { id: "o_train_journey", text: "Trải qua hành trình trên tàu và phản hồi các tình huống", done: false },
      ],
    },
    {
      id: "q_sorting_ceremony",
      title: "Tiếng Gọi Của Chiếc Mũ Phân Loại",
      chapter: "Chương 1 · Đêm Khai Giảng",
      description: "Vượt qua Hồ Đen cùng bác Hagrid, bước vào Đại Sảnh Đường và lắng nghe Chiếc Mũ Phân Loại xướng tên Nhà của bạn.",
      status: "active",
      rewardText: "Nhận huy hiệu Nhà, +10 điểm khai giảng & mở khóa bản đồ Hogwarts",
      objectives: [
        { id: "o_cross_lake", text: "Vượt Hồ Đen tới chân lâu đài Hogwarts", done: false },
        { id: "o_sorted", text: "Hoàn thành Lễ Phân Loại tại Đại Sảnh Đường", done: false },
      ],
    },
    {
      id: "q_first_week_academics",
      title: "Tuần Lễ Học Tập Đầu Tiên",
      chapter: "Chương 1 · Học Kỳ Mùa Thu",
      description: "Khám phá các phòng học trong lâu đài và hoàn thành ít nhất 2 kỳ thi chính thức đầu năm để mang điểm về cho Nhà.",
      status: "active",
      rewardText: "Khẳng định năng lực năm nhất & ghi danh bảng điểm Hogwarts",
      objectives: [
        { id: "o_explore_3", text: "Ghé thăm ít nhất 3 khu vực trong lâu đài Hogwarts", done: false },
        { id: "o_exam_2", text: "Hoàn thành 2 bài thi chính thức đầu năm", done: false },
      ],
    },
  ];
}

export function createNewGameState(profile: CharacterProfile): GameState {
  const startText = `10 giờ 45 phút sáng ngày 1 tháng 9 năm 1991. Không khí tại Sân ga 9¾ đặc quánh mùi than đá và hơi nước ấm áp. Trước mặt ${profile.name} là đầu máy hơi nước đỏ thẫm mang tên Hogwarts Express đang phả từng cuộn khói trắng lên mái vòm sắt cao vút.`;

  return {
    version: 1,
    profile,
    playerHouse: null,
    houseAffinities: {
      gryffindor: 0,
      slytherin: 0,
      ravenclaw: 0,
      hufflepuff: 0,
    },
    housePoints: {
      gryffindor: 0,
      slytherin: 0,
      ravenclaw: 0,
      hufflepuff: 0,
    },
    housePointEvents: [],
    awardedEventIds: [],
    relationships: createInitialRelationships(),
    inventory: createInitialInventory(),
    exams: createInitialExams(),
    quests: createInitialQuests(),
    unlockedLocations: ["kings_cross"],
    visitedLocations: ["kings_cross"],
    visitedEvents: [],
    scene: {
      phase: "kc_arrival",
      locationId: "kings_cross",
      dateLabel: "01/09/1991 · 10:45",
      speakerId: "narrator",
      speakerName: "Biên niên sử",
      speakerMood: "Trang nghiêm",
      narration: startText,
      dialogue:
        "Chỉ còn mười lăm phút nữa tàu sẽ chuyển bánh về phía Bắc Scotland. Bạn siết nhẹ tay cầm xe đẩy rương hành lý, hít một hơi thật sâu trước ngưỡng cửa của thế giới mới.",
      choices: [
        {
          id: "kc_weasley",
          label: "Bắt chuyện lịch sự với gia đình phù thủy tóc đỏ vừa bước qua rào chắn",
          tone: "than_thien",
        },
        {
          id: "kc_neville",
          label: "Cúi xuống giúp cậu bé hậu đậu đang cuống cuồng tìm con cóc nhỏ",
          tone: "can_trong",
        },
        {
          id: "kc_observe",
          label: "Đứng yên quan sát đồng hồ ga và tìm dấu hiệu những học sinh năm nhất khác",
          tone: "tri_tue",
        },
        {
          id: "kc_board_fast",
          label: "Đẩy thẳng xe hành lý lên khoang đầu tàu để chiếm chỗ ngồi sớm",
          tone: "tao_bao",
        },
      ],
      usedChoiceIds: [],
      turnCounter: 1,
    },
    logs: [
      {
        id: "log_init",
        timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
        dateLabel: "01/09/1991 · 10:45",
        locationName: "Sân ga 9¾",
        speaker: "Biên niên sử",
        text: startText,
        type: "narration",
      },
    ],
  };
}
