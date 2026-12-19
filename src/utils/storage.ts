import { AISettings, GameState, SaveSlot } from "../types/game";

const ACTIVE_STATE_KEY = "hogwarts1991_active_state_v1";
const SAVE_SLOTS_KEY = "hogwarts1991_save_slots_v1";
const AI_SETTINGS_KEY = "hogwarts1991_ai_settings_v1";

export function loadActiveGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.profile || !parsed.profile.name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveGameState(state: GameState | null): void {
  try {
    if (!state) {
      localStorage.removeItem(ACTIVE_STATE_KEY);
      return;
    }
    localStorage.setItem(ACTIVE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadSaveSlots(): SaveSlot[] {
  try {
    const raw = localStorage.getItem(SAVE_SLOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SaveSlot[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSaveSlots(slots: SaveSlot[]): void {
  try {
    localStorage.setItem(SAVE_SLOTS_KEY, JSON.stringify(slots));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadAiSettings(): AISettings {
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) {
      return {
        apiKey: "",
        useAiWhenAvailable: true,
        lastTestStatus: "idle",
        lastTestMessage: "",
      };
    }
    const parsed = JSON.parse(raw) as Partial<AISettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      useAiWhenAvailable:
        typeof parsed.useAiWhenAvailable === "boolean" ? parsed.useAiWhenAvailable : true,
      lastTestStatus: "idle",
      lastTestMessage: "",
    };
  } catch {
    return {
      apiKey: "",
      useAiWhenAvailable: true,
      lastTestStatus: "idle",
      lastTestMessage: "",
    };
  }
}

export function saveAiSettings(settings: AISettings): void {
  try {
    localStorage.setItem(
      AI_SETTINGS_KEY,
      JSON.stringify({
        apiKey: settings.apiKey,
        useAiWhenAvailable: settings.useAiWhenAvailable,
      })
    );
  } catch {
    // Ignore
  }
}
