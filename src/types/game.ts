export type HouseId = "gryffindor" | "slytherin" | "ravenclaw" | "hufflepuff";

export type BloodStatus = "thuần chủng" | "phù thủy lai" | "muggle sinh" | "";

export type GenderOption = "Nam" | "Nữ" | "Phi nhị nguyên" | "";

export interface CharacterProfile {
  name: string;
  gender: GenderOption;
  appearance: string;
  hairColor: string;
  eyeColor: string;
  height: string;
  personality: string;
  familyBackground: string;
  bloodStatus: BloodStatus;
  pastAndSecret: string;
  createdAt: string;
}

export type NPCId =
  | "harry"
  | "hermione"
  | "ron"
  | "draco"
  | "neville"
  | "mcgonagall"
  | "snape"
  | "dumbledore"
  | "hagrid"
  | "sorting_hat";

export interface NPCRelationship {
  id: NPCId;
  name: string;
  role: string;
  house: HouseId | "faculty" | "artifact";
  affinity: number; // -100 to 100
  trust: number; // 0 to 100
  met: boolean;
  notes: string[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Đũa phép" | "Trang phục" | "Sách vở" | "Vật phẩm" | "Độc dược";
  description: string;
  quantity: number;
  equipped?: boolean;
}

export interface HousePointEvent {
  id: string;
  date: string;
  house: HouseId;
  delta: number;
  reason: string;
  source: string;
}

export type ExamSubjectId = "charms" | "potions" | "transfiguration" | "dada" | "herbology";

export type HogwartsGrade = "O" | "E" | "A" | "P" | "D";

export interface ExamProgress {
  subjectId: ExamSubjectId;
  status: "locked" | "available" | "graded";
  officialScore: number | null;
  grade: HogwartsGrade | null;
  practiceCount: number;
  completedAt?: string;
}

export interface QuestObjective {
  id: string;
  text: string;
  done: boolean;
}

export interface Quest {
  id: string;
  title: string;
  chapter: string;
  description: string;
  objectives: QuestObjective[];
  status: "active" | "completed";
  rewardText: string;
}

export type LocationId =
  | "kings_cross"
  | "hogwarts_express"
  | "black_lake"
  | "great_hall"
  | "common_room"
  | "library"
  | "potions_dungeon"
  | "charms_classroom"
  | "herbology_greenhouse"
  | "flying_grounds";

export type ChoiceTone = "can_trong" | "than_thien" | "tao_bao" | "tri_tue";

export interface StoryChoice {
  id: string;
  label: string;
  tone: ChoiceTone;
  disabledReason?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  dateLabel: string;
  locationName: string;
  speaker: string;
  text: string;
  dialogue?: string;
  type: "narration" | "action" | "system";
}

export type StoryPhase =
  | "kc_arrival"
  | "express_boarding"
  | "sorting_quiz_1"
  | "sorting_quiz_2"
  | "sorting_quiz_3"
  | "sorting_quiz_4"
  | "sorting_quiz_5"
  | "great_hall_entry"
  | "sorting_hat_talk"
  | "sorting_revealed"
  | "free_roam";

export interface ActiveScene {
  phase: StoryPhase;
  locationId: LocationId;
  dateLabel: string;
  speakerId: NPCId | "narrator";
  speakerName: string;
  speakerMood: string;
  narration: string;
  dialogue: string;
  choices: StoryChoice[];
  usedChoiceIds: string[];
  turnCounter: number;
}

export interface AISettings {
  apiKey: string;
  useAiWhenAvailable: boolean;
  lastTestStatus: "idle" | "testing" | "ok" | "error";
  lastTestMessage: string;
}

export interface GameState {
  version: number;
  profile: CharacterProfile | null;
  playerHouse: HouseId | null;
  houseAffinities: Record<HouseId, number>;
  housePoints: Record<HouseId, number>;
  housePointEvents: HousePointEvent[];
  awardedEventIds: string[];
  relationships: Record<NPCId, NPCRelationship>;
  inventory: InventoryItem[];
  exams: Record<ExamSubjectId, ExamProgress>;
  quests: Quest[];
  unlockedLocations: LocationId[];
  visitedLocations: LocationId[];
  visitedEvents: string[];
  scene: ActiveScene;
  logs: LogEntry[];
}

export interface SaveSlot {
  slotId: string;
  label: string;
  savedAt: string;
  characterName: string;
  house: HouseId | null;
  locationName: string;
  dateLabel: string;
  state: GameState;
}
