import React, { useEffect, useState } from "react";
import {
  Backpack,
  Compass,
  Heart,
  Layers,
  Map as MapIcon,
  RefreshCw,
  ScrollText,
  Send,
  Settings,
  SlidersHorizontal,
  Trophy,
  User,
  X,
} from "lucide-react";
import { CharacterCreator } from "./components/CharacterCreator";
import { ExamModal } from "./components/ExamModal";
import { ManagementPanels, PanelTabId } from "./components/ManagementPanels";
import { CharacterPortrait, HouseCrestSvg, SceneBackdrop } from "./components/VisualAssets";
import { HOUSES, LOCATIONS } from "./data/hogwartsData";
import { createNewGameState } from "./data/hogwartsData";
import {
  AISettings,
  CharacterProfile,
  ChoiceTone,
  ExamSubjectId,
  GameState,
  LocationId,
  SaveSlot,
  StoryChoice,
} from "./types/game";
import {
  loadActiveGameState,
  loadAiSettings,
  loadSaveSlots,
  persistSaveSlots,
  saveActiveGameState,
  saveAiSettings,
} from "./utils/storage";
import {
  applyAiNarrationResult,
  applyLocalFreeAction,
  applyStoryChoice,
  gradeOfficialExam,
  moveToLocation,
} from "./utils/storyEngine";

const PANEL_TABS: Array<{ id: PanelTabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "profile", label: "Hồ sơ", icon: User },
  { id: "relationships", label: "Quan hệ", icon: Heart },
  { id: "inventory", label: "Túi đồ", icon: Backpack },
  { id: "quests", label: "Nhiệm vụ", icon: ScrollText },
  { id: "house_cup", label: "Cúp Nhà", icon: Trophy },
  { id: "map", label: "Bản đồ", icon: MapIcon },
  { id: "save_load", label: "Lưu/Tải", icon: Layers },
  { id: "settings", label: "Cài đặt", icon: Settings },
];

const TONE_LABELS: Record<ChoiceTone, string> = {
  than_thien: "Thân thiện",
  tri_tue: "Trí tuệ",
  can_trong: "Cẩn trọng",
  tao_bao: "Táo bạo",
};

export default function App() {
  const [gameState, setGameState] = useState<GameState | null>(() => loadActiveGameState());
  const [saveSlots, setSaveSlots] = useState<SaveSlot[]>(() => loadSaveSlots());
  const [aiSettings, setAiSettings] = useState<AISettings>(() => loadAiSettings());
  const [hasServerKey, setHasServerKey] = useState(false);

  const [activeTab, setActiveTab] = useState<PanelTabId>("profile");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [freeActionInput, setFreeActionInput] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState<{ message: string; retryAction?: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [activeExamSubject, setActiveExamSubject] = useState<ExamSubjectId | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Check if server has a pre-configured GEMINI_API_KEY without exposing it
  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => {
        if (d?.hasServerKey) setHasServerKey(true);
      })
      .catch(() => {});
  }, []);

  // Single Source of Truth persistence
  useEffect(() => {
    saveActiveGameState(gameState);
  }, [gameState]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleCreateCharacter = (profile: CharacterProfile) => {
    const initial = createNewGameState(profile);
    setGameState(initial);
    setActiveTab("quests");
    setAiNotice(null);
  };

  const handleSelectChoice = (choice: StoryChoice) => {
    if (!gameState || isAiLoading) return;
    setAiNotice(null);
    const { nextState, openExamSubject } = applyStoryChoice(gameState, choice);
    setGameState(nextState);
    if (openExamSubject) {
      setActiveExamSubject(openExamSubject);
    }
  };

  const executeFreeAction = async (textToRun: string) => {
    if (!gameState || !textToRun.trim() || isAiLoading) return;
    const trimmed = textToRun.trim();
    const canTryAi =
      aiSettings.useAiWhenAvailable && (aiSettings.apiKey.trim().length > 0 || hasServerKey);

    if (!canTryAi) {
      setAiNotice(null);
      setGameState((prev) => (prev ? applyLocalFreeAction(prev, trimmed) : prev));
      setFreeActionInput("");
      return;
    }

    setIsAiLoading(true);
    setAiNotice(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 13500);

    try {
      const loc = LOCATIONS[gameState.scene.locationId];
      const presentNpcNames = loc.npcsPresent
        .map((id) => gameState.relationships[id]?.name)
        .filter(Boolean);

      const relSummary = Object.values(gameState.relationships)
        .filter((r) => r.met)
        .map((r) => `${r.name}: ${r.affinity}`)
        .join("; ");

      const recentHistory = gameState.logs
        .slice(-4)
        .map((l) => `${l.speaker}: ${l.text}`)
        .join(" | ");

      const resp = await fetch("/api/ai/narrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          apiKey: aiSettings.apiKey.trim(),
          playerProfile: gameState.profile,
          houseName: gameState.playerHouse ? HOUSES[gameState.playerHouse].name : "Chưa phân loại",
          locationName:
            gameState.scene.locationId === "common_room" && gameState.playerHouse
              ? HOUSES[gameState.playerHouse].commonRoomName
              : loc.name,
          dateLabel: gameState.scene.dateLabel,
          actionText: trimmed,
          presentNpcs: presentNpcNames,
          recentHistory,
          relationshipsSummary: relSummary,
        }),
      });

      const json = await resp.json();
      if (!json.ok || json.fallback || !json.data) {
        setGameState((prev) => (prev ? applyLocalFreeAction(prev, trimmed) : prev));
        setAiNotice({
          message:
            json.message ||
            "AI tạm gián đoạn — đã chuyển mượt sang chế độ kể chuyện chuẩn.",
          retryAction: trimmed,
        });
      } else {
        setGameState((prev) => (prev ? applyAiNarrationResult(prev, trimmed, json.data) : prev));
        setAiNotice(null);
      }
      setFreeActionInput("");
    } catch {
      setGameState((prev) => (prev ? applyLocalFreeAction(prev, trimmed) : prev));
      setFreeActionInput("");
      setAiNotice({
        message: "Kết nối AI quá thời gian chờ. Đã tự động chuyển sang chế độ kể chuyện chuẩn.",
        retryAction: trimmed,
      });
    } finally {
      clearTimeout(timeoutId);
      setIsAiLoading(false);
    }
  };

  const handleFreeActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeFreeAction(freeActionInput);
  };

  const handleMoveLocation = (locId: LocationId) => {
    if (!gameState) return;
    setGameState(moveToLocation(gameState, locId));
    setMobileSheetOpen(false);
    const name =
      locId === "common_room" && gameState.playerHouse
        ? HOUSES[gameState.playerHouse].commonRoomName
        : LOCATIONS[locId].name;
    setToastMessage(`Đã di chuyển tới ${name}.`);
  };

  const handleSubmitExam = (
    subjectId: ExamSubjectId,
    correctCount: number,
    totalCount: number
  ) => {
    if (!gameState) {
      return { score: 0, grade: "D", pointsAwarded: 0, isPractice: false };
    }
    const result = gradeOfficialExam(gameState, subjectId, correctCount, totalCount);
    setGameState(result.nextState);
    return {
      score: result.score,
      grade: result.grade,
      pointsAwarded: result.pointsAwarded,
      isPractice: result.isPractice,
    };
  };

  const handleSaveToSlot = (customLabel: string) => {
    if (!gameState || !gameState.profile) return;
    const loc = LOCATIONS[gameState.scene.locationId];
    const displayLoc =
      gameState.scene.locationId === "common_room" && gameState.playerHouse
        ? HOUSES[gameState.playerHouse].commonRoomName
        : loc.name;
    const newSlot: SaveSlot = {
      slotId: `slot_${Date.now()}`,
      label: customLabel || `Bản lưu ${saveSlots.length + 1}`,
      savedAt: new Date().toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      characterName: gameState.profile.name,
      house: gameState.playerHouse,
      locationName: displayLoc,
      dateLabel: gameState.scene.dateLabel,
      state: gameState,
    };
    const updated = [newSlot, ...saveSlots].slice(0, 12);
    setSaveSlots(updated);
    persistSaveSlots(updated);
    setToastMessage(`Đã lưu tiến trình: ${newSlot.label}.`);
  };

  const handleLoadSlot = (slot: SaveSlot) => {
    setGameState(slot.state);
    setMobileSheetOpen(false);
    setAiNotice(null);
    setToastMessage(`Đã tải lại "${slot.label}".`);
  };

  const handleDeleteSlot = (slotId: string) => {
    const updated = saveSlots.filter((s) => s.slotId !== slotId);
    setSaveSlots(updated);
    persistSaveSlots(updated);
  };

  const handleUpdateAiSettings = (patch: Partial<AISettings>) => {
    setAiSettings((prev) => {
      const next = { ...prev, ...patch };
      saveAiSettings(next);
      return next;
    });
  };

  const handleTestAiConnection = async () => {
    handleUpdateAiSettings({
      lastTestStatus: "testing",
      lastTestMessage: "Đang kiểm tra kết nối tới Gemini...",
    });
    try {
      const resp = await fetch("/api/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: aiSettings.apiKey.trim() }),
      });
      const data = await resp.json();
      if (data.ok) {
        handleUpdateAiSettings({
          lastTestStatus: "ok",
          lastTestMessage: `${data.message} ("${data.sample}")`,
        });
      } else {
        handleUpdateAiSettings({
          lastTestStatus: "error",
          lastTestMessage: data.message || "Không thể kết nối API key.",
        });
      }
    } catch {
      handleUpdateAiSettings({
        lastTestStatus: "error",
        lastTestMessage: "Lỗi mạng khi kiểm tra kết nối. Bạn vẫn có thể chơi chế độ chuẩn.",
      });
    }
  };

  const handleConfirmNewCharacter = () => {
    setShowResetConfirm(false);
    setMobileSheetOpen(false);
    setAiNotice(null);
    setGameState(null);
  };

  // Show blank Character Creation ONLY when no active character exists
  if (!gameState || !gameState.profile) {
    return (
      <CharacterCreator
        onComplete={handleCreateCharacter}
        existingSlots={saveSlots}
        onLoadSlot={handleLoadSlot}
      />
    );
  }

  const currentLoc = LOCATIONS[gameState.scene.locationId];
  const displayLocationName =
    gameState.scene.locationId === "common_room" && gameState.playerHouse
      ? HOUSES[gameState.playerHouse].commonRoomName
      : currentLoc.name;
  const houseMeta = gameState.playerHouse ? HOUSES[gameState.playerHouse] : null;
  const isSortingHatMoment =
    gameState.scene.phase === "sorting_hat_talk" ||
    gameState.scene.phase === "sorting_revealed";

  return (
    <div className="min-h-screen bg-[#0b0d12] text-[#efe8d8] flex flex-col">
      {/* Compact Sticky Top Bar (<= 56px, single-row 3-zone) */}
      <header className="sticky top-0 z-30 h-14 bg-[#0e1017]/95 backdrop-blur-md border-b border-[#c9a255]/20 px-4">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <HouseCrestSvg house={gameState.playerHouse} className="w-8 h-8 shrink-0" />
            <span className="font-display text-lg md:text-xl font-semibold text-[#f7eed7] whitespace-nowrap truncate">
              Hogwarts 1991
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-[#c5bcab] truncate">
            <span className="text-[#f3ead6] font-medium truncate">{gameState.profile.name}</span>
            <span aria-hidden="true">·</span>
            <span>{houseMeta ? `Nhà ${houseMeta.name}` : "Chờ Phân Loại"}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{gameState.scene.dateLabel}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab("settings");
                setMobileSheetOpen(true);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#efe8d8]/15 bg-[#151822] hover:bg-[#1c202e] text-xs font-medium text-[#e6cf9d] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Cài đặt</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Stage + Right Management Dock */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 pb-20 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Center Visual Novel Stage */}
        <section className="lg:col-span-7 xl:col-span-8 space-y-4">
          {/* Scene Viewport Frame */}
          <div className="relative rounded-2xl overflow-hidden border border-[#c9a255]/25 bg-[#11131b] shadow-2xl aspect-[16/10] sm:aspect-[16/9]">
            <SceneBackdrop
              locationId={gameState.scene.locationId}
              playerHouse={gameState.playerHouse}
              isSortingHatMoment={isSortingHatMoment}
            />

            {/* Top Scene Location Label (unboxed text) */}
            <div className="absolute top-3 left-3.5 right-3.5 z-30 flex items-center justify-between gap-2 pointer-events-none">
              <div className="text-xs sm:text-sm text-[#f7eed7] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                <span className="font-semibold">{displayLocationName}</span>
                <span className="mx-1.5 text-[#c9a255]" aria-hidden="true">·</span>
                <span className="text-[#d6ccb8]">{currentLoc.subtitle}</span>
              </div>
              <span className="text-[11px] sm:text-xs font-mono-num text-[#e6cf9d] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:hidden">
                {gameState.scene.dateLabel}
              </span>
            </div>

            {/* Speaker Portrait + Name Anchor */}
            <div className="absolute bottom-3 left-3.5 right-3.5 z-30 flex items-end gap-3.5">
              <CharacterPortrait
                speakerId={gameState.scene.speakerId}
                playerHouse={gameState.playerHouse}
                size="lg"
              />
              <div className="min-w-0 pb-1">
                <p className="text-xs text-[#c9a255] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {gameState.scene.speakerMood}
                </p>
                <h1 className="text-xl sm:text-2xl font-semibold text-[#f9f2e1] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] truncate">
                  {gameState.scene.speakerName}
                </h1>
              </div>
            </div>
          </div>

          {/* Dialogue & Narration Parchment Box */}
          <div className="parchment-panel rounded-2xl p-4 sm:p-6 space-y-3 shadow-xl">
            <p className="text-[15px] sm:text-base text-[#efe8d8] leading-relaxed">
              {gameState.scene.narration}
            </p>
            {gameState.scene.dialogue && (
              <p className="text-[15px] sm:text-base text-[#f0dab0] italic leading-relaxed pt-2 border-t border-[#c9a255]/18">
                {gameState.scene.dialogue}
              </p>
            )}
          </div>

          {/* 4 Meaningful Story Choices */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#a69d8b] px-1">
              <span>Lựa chọn hành động</span>
              <span className="font-mono-num">Lượt #{gameState.scene.turnCounter}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {gameState.scene.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isAiLoading}
                  onClick={() => handleSelectChoice(choice)}
                  className="min-h-[52px] text-left px-4 py-3 rounded-xl stone-panel hover:border-[#c9a255]/60 hover:bg-[#191d28] active:scale-[0.99] transition-all flex flex-col justify-between gap-1 disabled:opacity-50 cursor-pointer"
                >
                  <span className="text-sm font-medium text-[#f4ead5] leading-snug">
                    {choice.label}
                  </span>
                  <span className="text-[11px] text-[#c9a255]">
                    {TONE_LABELS[choice.tone]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Context-aware Free Action Input */}
          <form onSubmit={handleFreeActionSubmit} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={freeActionInput}
                onChange={(e) => setFreeActionInput(e.target.value)}
                disabled={isAiLoading}
                placeholder="Nhập hành động hoặc lời nói tự do theo bối cảnh hiện tại..."
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#11141c] border border-[#efe8d8]/15 text-sm text-[#efe8d8] placeholder:text-[#787061] focus:outline-none focus:border-[#c9a255]"
              />
              <button
                type="submit"
                disabled={isAiLoading || !freeActionInput.trim()}
                className="min-h-[48px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#c9a255] hover:bg-[#d8b468] disabled:opacity-45 disabled:cursor-not-allowed text-[#111217] font-semibold text-sm flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {isAiLoading ? "Đang xử lý..." : "Thực hiện"}
                </span>
              </button>
            </div>

            {aiNotice && (
              <div className="p-3 rounded-xl bg-[#211a14] border border-[#c9a255]/35 flex flex-wrap items-center justify-between gap-2 text-xs text-[#ebd7ae]">
                <span>{aiNotice.message}</span>
                <div className="flex items-center gap-2">
                  {aiNotice.retryAction && (
                    <button
                      type="button"
                      onClick={() => executeFreeAction(aiNotice.retryAction || "")}
                      className="px-2.5 py-1 rounded-md bg-[#2e2419] hover:bg-[#3d3021] text-[#f7eed7] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Thử lại</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("settings");
                      setMobileSheetOpen(true);
                    }}
                    className="underline text-[#c9a255] cursor-pointer"
                  >
                    Cài đặt
                  </button>
                </div>
              </div>
            )}
          </form>
        </section>

        {/* Desktop Right Dockable Panel (All 8 Tabs) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 flex-col stone-panel rounded-2xl overflow-hidden sticky top-18 max-h-[calc(100vh-5.5rem)]">
          <div className="grid grid-cols-4 gap-1 p-2 border-b border-[#efe8d8]/10 bg-[#0e1017]">
            {PANEL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[42px] px-2 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-[#231e14] text-[#f2dfba] border border-[#c9a255]/45"
                      : "text-[#a69d8b] hover:text-[#efe8d8] hover:bg-[#161923]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 overflow-y-auto flex-1">
            <ManagementPanels
              activeTab={activeTab}
              state={gameState}
              aiSettings={aiSettings}
              saveSlots={saveSlots}
              onMoveLocation={handleMoveLocation}
              onOpenExam={(subj) => setActiveExamSubject(subj)}
              onSaveToSlot={handleSaveToSlot}
              onLoadFromSlot={handleLoadSlot}
              onDeleteSlot={handleDeleteSlot}
              onRequestNewCharacter={() => setShowResetConfirm(true)}
              onUpdateAiSettings={handleUpdateAiSettings}
              onTestAiConnection={handleTestAiConnection}
            />
          </div>
        </aside>
      </main>

      {/* Mobile Bottom Navigation Bar (Natural Thumb Zone, compact <= 56px) */}
      <nav
        aria-label="Menu chức năng"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-[#0e1017]/95 backdrop-blur-md border-t border-[#c9a255]/25 grid grid-cols-5"
      >
        {(
          [
            { id: "profile", label: "Hồ sơ", icon: User },
            { id: "quests", label: "Nhiệm vụ", icon: ScrollText },
            { id: "house_cup", label: "Cúp Nhà", icon: Trophy },
            { id: "map", label: "Bản đồ", icon: MapIcon },
          ] as Array<{ id: PanelTabId; label: string; icon: React.ComponentType<{ className?: string }> }>
        ).map((item) => {
          const Icon = item.icon;
          const active = mobileSheetOpen && activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileSheetOpen(true);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] cursor-pointer ${
                active ? "text-[#c9a255]" : "text-[#b6ad9c]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            if (!["relationships", "inventory", "save_load", "settings"].includes(activeTab)) {
              setActiveTab("relationships");
            }
            setMobileSheetOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] text-[#b6ad9c] cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>Khác</span>
        </button>
      </nav>

      {/* Mobile Bottom Sheet Drawer containing all 8 tabs */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-end"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-h-[82vh] bg-[#10131b] border-t border-[#c9a255]/35 rounded-t-3xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#efe8d8]/10">
              <h2 className="text-lg font-semibold text-[#f7eed7]">
                {PANEL_TABS.find((t) => t.id === activeTab)?.label}
              </h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Đóng bảng"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#c8bfae] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Horizontal scrollable 8-tab strip inside drawer */}
            <div className="flex gap-1.5 px-3 py-2 overflow-x-auto border-b border-[#efe8d8]/10 bg-[#0b0d12]">
              {PANEL_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[#c9a255] text-[#111217] font-semibold"
                      : "bg-[#151822] text-[#cfc5b2]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              <ManagementPanels
                activeTab={activeTab}
                state={gameState}
                aiSettings={aiSettings}
                saveSlots={saveSlots}
                onMoveLocation={handleMoveLocation}
                onOpenExam={(subj) => {
                  setMobileSheetOpen(false);
                  setActiveExamSubject(subj);
                }}
                onSaveToSlot={handleSaveToSlot}
                onLoadFromSlot={handleLoadSlot}
                onDeleteSlot={handleDeleteSlot}
                onRequestNewCharacter={() => setShowResetConfirm(true)}
                onUpdateAiSettings={handleUpdateAiSettings}
                onTestAiConnection={handleTestAiConnection}
              />
            </div>
          </div>
        </div>
      )}

      {/* Official Exam & Practice Modal */}
      {activeExamSubject && (
        <ExamModal
          subjectId={activeExamSubject}
          examProgress={gameState.exams[activeExamSubject]}
          onClose={() => setActiveExamSubject(null)}
          onSubmitExam={handleSubmitExam}
        />
      )}

      {/* In-app Confirmation Dialog for Creating a Different Character */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md parchment-panel rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-semibold text-[#f7eed7]">Tạo nhân vật khác?</h3>
            <p className="text-sm text-[#cfc5b2] leading-relaxed">
              Hồ sơ hiện tại của <strong>{gameState.profile.name}</strong> vẫn an toàn nếu bạn đã
              lưu trong mục <strong>Lưu/Tải</strong>. Tiếp tục sẽ mở màn hình tạo nhân vật mới
              hoàn toàn trống.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#efe8d8]/15 text-sm text-[#dfd5c1] cursor-pointer"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={handleConfirmNewCharacter}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#c94a38] hover:bg-[#d85745] text-white font-semibold text-sm cursor-pointer"
              >
                Tạo mới
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Toast */}
      {toastMessage && (
        <div className="fixed bottom-16 lg:bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1a1e2b] border border-[#c9a255]/50 text-xs sm:text-sm text-[#f7eed7] shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
