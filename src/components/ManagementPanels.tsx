import React, { useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  RefreshCw,
  Save,
  Trash2,
  UserPlus,
  Wifi,
} from "lucide-react";
import { EXAM_SUBJECTS, HOUSES, LOCATIONS } from "../data/hogwartsData";
import {
  AISettings,
  ExamSubjectId,
  GameState,
  HouseId,
  LocationId,
  SaveSlot,
} from "../types/game";
import { getRelationshipStage } from "../utils/storyEngine";
import { CharacterPortrait, HouseCrestSvg } from "./VisualAssets";

export type PanelTabId =
  | "profile"
  | "relationships"
  | "inventory"
  | "quests"
  | "house_cup"
  | "map"
  | "save_load"
  | "settings";

interface ManagementPanelsProps {
  activeTab: PanelTabId;
  state: GameState;
  aiSettings: AISettings;
  saveSlots: SaveSlot[];
  onMoveLocation: (locId: LocationId) => void;
  onOpenExam: (subjectId: ExamSubjectId) => void;
  onSaveToSlot: (label: string) => void;
  onLoadFromSlot: (slot: SaveSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onRequestNewCharacter: () => void;
  onUpdateAiSettings: (next: Partial<AISettings>) => void;
  onTestAiConnection: () => void;
}

export const ManagementPanels: React.FC<ManagementPanelsProps> = ({
  activeTab,
  state,
  aiSettings,
  saveSlots,
  onMoveLocation,
  onOpenExam,
  onSaveToSlot,
  onLoadFromSlot,
  onDeleteSlot,
  onRequestNewCharacter,
  onUpdateAiSettings,
  onTestAiConnection,
}) => {
  const [slotNameInput, setSlotNameInput] = useState("");
  const [showKey, setShowKey] = useState(false);

  const profile = state.profile;
  const houseMeta = state.playerHouse ? HOUSES[state.playerHouse] : null;

  if (activeTab === "profile" && profile) {
    return (
      <div className="space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-[#efe8d8]/10">
          <HouseCrestSvg house={state.playerHouse} className="w-14 h-14 shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xl font-semibold text-[#f7eed7] truncate">{profile.name}</h3>
            <p className="text-sm text-[#c9a255]">
              {houseMeta ? `Nhà ${houseMeta.name}` : "Chưa phân loại Nhà"} · Năm Nhất (1991)
            </p>
            <p className="text-xs text-[#a69d8b] mt-0.5 capitalize">
              {profile.gender} · {profile.bloodStatus}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-[#10131b] border border-[#efe8d8]/8">
            <dt className="text-xs text-[#a69d8b]">Đặc điểm hình thể</dt>
            <dd className="text-[#efe8d8] mt-1">
              Cao {profile.height} · Tóc {profile.hairColor} · Mắt {profile.eyeColor}
            </dd>
            <dd className="text-[#cfc5b2] text-xs mt-1">{profile.appearance}</dd>
          </div>

          <div className="p-3 rounded-xl bg-[#10131b] border border-[#efe8d8]/8">
            <dt className="text-xs text-[#a69d8b]">Tính cách cốt lõi</dt>
            <dd className="text-[#efe8d8] mt-1">{profile.personality}</dd>
          </div>

          <div className="p-3 rounded-xl bg-[#10131b] border border-[#efe8d8]/8">
            <dt className="text-xs text-[#a69d8b]">Hoàn cảnh gia đình</dt>
            <dd className="text-[#efe8d8] mt-1 leading-relaxed">{profile.familyBackground}</dd>
          </div>

          <div className="p-3 rounded-xl bg-[#10131b] border border-[#efe8d8]/8">
            <dt className="text-xs text-[#a69d8b]">Quá khứ & bí mật riêng</dt>
            <dd className="text-[#efe8d8] mt-1 leading-relaxed">{profile.pastAndSecret}</dd>
          </div>
        </dl>

        <div className="pt-2">
          <button
            type="button"
            onClick={onRequestNewCharacter}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#c94a38]/45 bg-[#261414] hover:bg-[#351b1b] text-sm font-medium text-[#f4c0b8] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tạo nhân vật khác</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === "relationships") {
    const npcList = Object.values(state.relationships).sort((a, b) => {
      if (a.met !== b.met) return a.met ? -1 : 1;
      return b.affinity - a.affinity;
    });

    return (
      <div className="space-y-3">
        <p className="text-xs text-[#a69d8b]">
          Mối quan hệ phát triển tự nhiên theo từng lựa chọn và lời thoại thực tế của bạn.
        </p>
        {npcList.map((npc) => {
          const stage = getRelationshipStage(npc.affinity);
          const barPct = Math.round(((npc.affinity + 100) / 200) * 100);
          return (
            <div
              key={npc.id}
              className="p-3.5 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 flex items-start gap-3"
            >
              <CharacterPortrait speakerId={npc.id} playerHouse={state.playerHouse} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#f3ead6] truncate">{npc.name}</h4>
                  <span className="text-xs font-mono-num text-[#c9a255] shrink-0">
                    {npc.affinity >= 0 ? `+${npc.affinity}` : npc.affinity}
                  </span>
                </div>
                <p className="text-xs text-[#a69d8b] mt-0.5">
                  {npc.role} · {npc.met ? stage : "Chưa tiếp xúc"}
                </p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#1c202c] overflow-hidden">
                  <div
                    className="h-full bg-[#c9a255] transition-all duration-300"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                {npc.notes[0] && (
                  <p className="text-xs text-[#cfc5b2] mt-2 leading-relaxed">{npc.notes[0]}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTab === "inventory") {
    return (
      <div className="space-y-3">
        <p className="text-xs text-[#a69d8b]">
          Hành trang nhập học năm 1991 ({state.inventory.length} vật phẩm).
        </p>
        {state.inventory.map((item) => (
          <div
            key={item.id}
            className="p-3.5 rounded-xl bg-[#10131b] border border-[#efe8d8]/10"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[#f3ead6]">{item.name}</h4>
              <span className="text-xs font-mono-num text-[#c9a255] shrink-0">
                x{item.quantity}
              </span>
            </div>
            <p className="text-xs text-[#a69d8b] mt-0.5">
              {item.category}
              {item.equipped ? " · Đang mang theo" : ""}
            </p>
            <p className="text-xs text-[#cfc5b2] mt-2 leading-relaxed">{item.description}</p>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "quests") {
    return (
      <div className="space-y-4">
        {state.quests.map((q) => (
          <div
            key={q.id}
            className="p-4 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-[#c9a255]">{q.chapter}</p>
                <h4 className="text-base font-semibold text-[#f7eed7]">{q.title}</h4>
              </div>
              <span className="text-xs font-medium text-[#d5c8b0] shrink-0">
                {q.status === "completed" ? "Hoàn thành" : "Đang thực hiện"}
              </span>
            </div>
            <p className="text-xs text-[#bfb5a3] leading-relaxed">{q.description}</p>
            <ul className="space-y-1.5 pt-1">
              {q.objectives.map((obj) => (
                <li
                  key={obj.id}
                  className={`flex items-start gap-2 text-xs ${
                    obj.done ? "text-[#79c29c]" : "text-[#e4dac6]"
                  }`}
                >
                  <span className="mt-0.5 shrink-0">
                    {obj.done ? <Check className="w-3.5 h-3.5" /> : "○"}
                  </span>
                  <span>{obj.text}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#a69d8b] pt-2 border-t border-[#efe8d8]/8">
              Phần thưởng: {q.rewardText}
            </p>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "house_cup") {
    const houseOrder: HouseId[] = ["gryffindor", "slytherin", "ravenclaw", "hufflepuff"];
    const sortedHouses = [...houseOrder].sort(
      (a, b) => state.housePoints[b] - state.housePoints[a]
    );
    const maxPts = Math.max(20, ...houseOrder.map((h) => state.housePoints[h]));

    const examIds = Object.keys(EXAM_SUBJECTS) as ExamSubjectId[];
    const gradedExams = examIds
      .map((id) => state.exams[id])
      .filter((ex) => ex.status === "graded" && ex.officialScore !== null);
    const avgScore =
      gradedExams.length > 0
        ? Math.round(
            gradedExams.reduce((acc, ex) => acc + (ex.officialScore || 0), 0) / gradedExams.length
          )
        : null;

    return (
      <div className="space-y-6">
        {/* House Cup Standings */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#f7eed7]">Bảng Điểm Cúp Nhà 1991</h3>
            <span className="text-xs text-[#a69d8b]">Đồng bộ 4 Nhà</span>
          </div>

          <div className="space-y-2.5">
            {sortedHouses.map((hId, idx) => {
              const meta = HOUSES[hId];
              const pts = state.housePoints[hId];
              const isMine = state.playerHouse === hId;
              return (
                <div
                  key={hId}
                  className={`p-3 rounded-xl border ${
                    isMine
                      ? "bg-[#191b24] border-[#c9a255]/50"
                      : "bg-[#10131b] border-[#efe8d8]/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2.5">
                      <HouseCrestSvg house={hId} className="w-7 h-7 shrink-0" />
                      <div>
                        <span className="text-sm font-semibold text-[#f4e7cb]">
                          #{idx + 1} {meta.name}
                        </span>
                        {isMine && (
                          <span className="text-xs text-[#c9a255] ml-2">· Nhà của bạn</span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-num text-sm font-semibold text-[#f7eed7]">
                      {pts} điểm
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#1c202c] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(4, Math.round((pts / maxPts) * 100))}%`,
                        backgroundColor: meta.accentHex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <h4 className="text-xs font-medium text-[#c9a255] mb-2">
              Nhật ký cộng / trừ điểm hợp lệ
            </h4>
            {state.housePointEvents.length === 0 ? (
              <p className="text-xs text-[#8f8676]">
                Chưa có biến động điểm nào. Hãy hoàn thành Lễ Phân Loại và tham gia lớp học.
              </p>
            ) : (
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {state.housePointEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/8 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#efe8d8]">
                        {HOUSES[ev.house].name} ({ev.delta > 0 ? `+${ev.delta}` : ev.delta})
                      </span>
                      <span className="text-[#8f8676] font-mono-num">{ev.date}</span>
                    </div>
                    <p className="text-[#cfc5b2] mt-1">{ev.reason}</p>
                    <p className="text-[#8f8676] mt-0.5">Người ghi nhận: {ev.source}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Academics & 1-time Exams */}
        <section className="pt-4 border-t border-[#efe8d8]/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#f7eed7]">Học Tập & Thi Cử</h3>
            <span className="text-xs font-mono-num text-[#c9a255]">
              {avgScore !== null ? `TB: ${avgScore}/100` : "Chưa có điểm"}
            </span>
          </div>

          <div className="space-y-2.5">
            {examIds.map((id) => {
              const subj = EXAM_SUBJECTS[id];
              const prog = state.exams[id];
              return (
                <div
                  key={id}
                  className="p-3 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-[#f3ead6]">{subj.name}</h4>
                      <p className="text-xs text-[#a69d8b]">{subj.professor}</p>
                    </div>
                    <span className="text-xs font-mono-num text-[#c9a255] shrink-0">
                      {prog.status === "graded"
                        ? `${prog.officialScore}/100 (${prog.grade})`
                        : prog.status === "available"
                        ? "Sẵn sàng thi"
                        : "Đã khóa"}
                    </span>
                  </div>

                  {prog.status !== "locked" ? (
                    <button
                      type="button"
                      onClick={() => onOpenExam(id)}
                      className="min-h-[40px] w-full px-3 py-2 rounded-lg border border-[#c9a255]/35 bg-[#171a24] hover:bg-[#212533] text-xs font-medium text-[#e9d5a8] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {prog.status === "graded" ? (
                        <>
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Ôn tập lại (Không tính điểm)</span>
                        </>
                      ) : (
                        <>
                          <Award className="w-3.5 h-3.5" />
                          <span>Làm bài thi chính thức (1 lần)</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <p className="text-xs text-[#7d7567] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Mở khóa sau Lễ Phân Loại tại Đại Sảnh Đường</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (activeTab === "map") {
    const locList = Object.values(LOCATIONS);
    return (
      <div className="space-y-4">
        <p className="text-xs text-[#a69d8b]">
          Chọn một khu vực đã mở khóa để di chuyển trực tiếp và cập nhật bối cảnh ngay lập tức.
        </p>

        {/* Interactive SVG Schematic Castle Map */}
        <div className="rounded-xl border border-[#c9a255]/25 bg-[#0d1017] p-3">
          <svg viewBox="0 0 100 95" className="w-full h-44" role="img" aria-label="Bản đồ Hogwarts 1991">
            <path
              d="M14 82 L32 76 L24 58 L50 46 L74 34 M50 46 L64 22 M50 46 L46 74 M50 46 L78 56 M50 46 L32 30 L16 36"
              stroke="#c9a255"
              strokeOpacity="0.28"
              strokeWidth="0.9"
              strokeDasharray="2 2"
              fill="none"
            />
            {locList.map((loc) => {
              const unlocked = state.unlockedLocations.includes(loc.id);
              const isCurrent = state.scene.locationId === loc.id;
              return (
                <g
                  key={loc.id}
                  onClick={() => {
                    if (unlocked && !isCurrent) onMoveLocation(loc.id);
                  }}
                  className={unlocked ? "cursor-pointer" : "cursor-not-allowed"}
                >
                  <circle
                    cx={loc.coords.x}
                    cy={loc.coords.y}
                    r={isCurrent ? 3.5 : 2.6}
                    fill={isCurrent ? "#c9a255" : unlocked ? "#4e7db8" : "#2e323d"}
                    stroke="#efe8d8"
                    strokeOpacity={unlocked ? 0.8 : 0.2}
                    strokeWidth="0.6"
                  />
                  <text
                    x={loc.coords.x}
                    y={loc.coords.y - 4.5}
                    textAnchor="middle"
                    fontSize="3.4"
                    fill={isCurrent ? "#f7eed7" : unlocked ? "#cfc5b2" : "#6b655c"}
                  >
                    {loc.id === "common_room" && houseMeta
                      ? houseMeta.name
                      : loc.name.split(" ")[0] + " " + (loc.name.split(" ")[1] || "")}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-2">
          {locList.map((loc) => {
            const unlocked = state.unlockedLocations.includes(loc.id);
            const isCurrent = state.scene.locationId === loc.id;
            const displayName =
              loc.id === "common_room" && houseMeta ? houseMeta.commonRoomName : loc.name;

            return (
              <button
                key={loc.id}
                type="button"
                disabled={!unlocked || isCurrent}
                onClick={() => onMoveLocation(loc.id)}
                className={`w-full min-h-[48px] text-left p-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                  isCurrent
                    ? "bg-[#221d14] border-[#c9a255] text-[#f7eed7] cursor-default"
                    : unlocked
                    ? "bg-[#10131b] border-[#efe8d8]/12 hover:border-[#c9a255]/50 text-[#efe8d8] cursor-pointer"
                    : "bg-[#0d0f15] border-[#efe8d8]/5 text-[#6f685a] cursor-not-allowed"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 shrink-0 text-[#c9a255]" />
                    <span className="text-sm font-semibold truncate">{displayName}</span>
                  </div>
                  <p className="text-xs text-[#9c9382] mt-0.5 truncate">{loc.subtitle}</p>
                </div>
                <span className="text-xs shrink-0">
                  {isCurrent ? "Đang ở đây" : unlocked ? "Di chuyển" : "Chưa mở"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTab === "save_load") {
    return (
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 space-y-3">
          <h4 className="text-sm font-semibold text-[#f7eed7]">Lưu tiến trình hiện tại</h4>
          <p className="text-xs text-[#a69d8b]">
            Lưu chính xác vị trí, thời điểm, Nhà, điểm Cúp Nhà, quan hệ, vật phẩm và kết quả thi.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={slotNameInput}
              onChange={(e) => setSlotNameInput(e.target.value)}
              placeholder="Đặt tên bản lưu (tùy chọn)..."
              className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-[#0b0d12] border border-[#efe8d8]/15 text-sm text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
            />
            <button
              type="button"
              onClick={() => {
                onSaveToSlot(slotNameInput.trim());
                setSlotNameInput("");
              }}
              className="min-h-[44px] px-4 py-2 rounded-lg bg-[#c9a255] hover:bg-[#d8b468] text-[#111217] font-semibold text-sm flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu</span>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-medium text-[#c9a255]">
            Danh sách bản lưu ({saveSlots.length})
          </h4>
          {saveSlots.length === 0 ? (
            <p className="text-xs text-[#8f8676]">Chưa có bản lưu thủ công nào.</p>
          ) : (
            saveSlots.map((slot) => (
              <div
                key={slot.slotId}
                className="p-3.5 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#f3ead6]">{slot.label}</p>
                    <p className="text-xs text-[#a69d8b] mt-0.5">
                      {slot.characterName}
                      {slot.house ? ` · ${HOUSES[slot.house].name}` : ""}
                    </p>
                    <p className="text-xs text-[#8f8676] mt-0.5">
                      {slot.locationName} · {slot.dateLabel}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono-num text-[#8f8676] shrink-0">
                    {slot.savedAt}
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onLoadFromSlot(slot)}
                    className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#1c2130] hover:bg-[#262c3f] border border-[#c9a255]/35 text-xs font-medium text-[#f2dfba] cursor-pointer"
                  >
                    Tải bản lưu này
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSlot(slot.slotId)}
                    aria-label="Xóa bản lưu"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#c94a38]/35 text-[#e69f96] hover:bg-[#2b1515] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // SETTINGS TAB
  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 space-y-3">
        <h3 className="text-base font-semibold text-[#f7eed7]">
          Cấu hình Gemini AI (Tùy chọn)
        </h3>
        <p className="text-xs text-[#b7ae9c] leading-relaxed">
          Bạn hoàn toàn có thể chơi trọn vẹn luồng cốt truyện cơ bản và hành động tự do mà không
          cần API key. Nếu nhập Gemini API key, các hành động tự do sẽ được AI dẫn dắt linh hoạt
          hơn và tự chuyển mượt về chế độ chuẩn khi gặp lỗi 429, 503 hoặc quá thời gian chờ.
        </p>

        <div>
          <label htmlFor="gemini-api-key" className="block text-xs font-medium text-[#e7dcc5] mb-1.5">
            Gemini API Key
          </label>
          <div className="flex gap-2">
            <input
              id="gemini-api-key"
              type={showKey ? "text" : "password"}
              value={aiSettings.apiKey}
              onChange={(e) => onUpdateAiSettings({ apiKey: e.target.value })}
              placeholder="Dán khóa AIza... (để trống nếu dùng chế độ chuẩn)"
              autoComplete="off"
              className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-[#0b0d12] border border-[#efe8d8]/15 text-sm text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? "Ẩn API key" : "Hiện API key"}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#efe8d8]/15 bg-[#161923] text-[#c8bfae] cursor-pointer"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
          <input
            type="checkbox"
            checked={aiSettings.useAiWhenAvailable}
            onChange={(e) => onUpdateAiSettings({ useAiWhenAvailable: e.target.checked })}
            className="w-4 h-4 accent-[#c9a255]"
          />
          <span className="text-sm text-[#e6dcc8]">
            Ưu tiên Gemini AI cho ô Hành động tự do
          </span>
        </label>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            disabled={aiSettings.lastTestStatus === "testing"}
            onClick={onTestAiConnection}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#c9a255] hover:bg-[#d8b468] disabled:opacity-50 text-[#111217] font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            <Wifi className="w-4 h-4" />
            <span>
              {aiSettings.lastTestStatus === "testing"
                ? "Đang kiểm tra..."
                : "Kiểm tra kết nối"}
            </span>
          </button>

          {aiSettings.lastTestStatus === "error" && (
            <button
              type="button"
              onClick={onTestAiConnection}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#c9a255]/40 text-sm text-[#e6cf9d] hover:bg-[#1c202d] flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Thử lại</span>
            </button>
          )}
        </div>

        {aiSettings.lastTestMessage && (
          <div
            className={`p-3 rounded-lg text-xs border ${
              aiSettings.lastTestStatus === "ok"
                ? "bg-[#14261c] border-[#3b8c66]/50 text-[#bce5cd]"
                : aiSettings.lastTestStatus === "error"
                ? "bg-[#291515] border-[#c94a38]/50 text-[#f3c2bc]"
                : "bg-[#141722] border-[#efe8d8]/10 text-[#cfc5b2]"
            }`}
          >
            {aiSettings.lastTestMessage}
          </div>
        )}
      </div>

      <div className="p-4 rounded-xl bg-[#10131b] border border-[#efe8d8]/10 space-y-2">
        <h4 className="text-sm font-semibold text-[#f7eed7]">Nhật ký gần đây</h4>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {state.logs.slice(-10).reverse().map((log) => (
            <div key={log.id} className="text-xs pb-2 border-b border-[#efe8d8]/8 last:border-0">
              <p className="text-[#c9a255]">
                {log.speaker} · {log.locationName}
              </p>
              <p className="text-[#cfc5b2] mt-0.5 leading-relaxed">{log.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
