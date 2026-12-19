import React, { useState } from "react";
import { BookOpen, FolderOpen, Sparkles } from "lucide-react";
import { EMPTY_CHARACTER_PROFILE } from "../data/hogwartsData";
import { BloodStatus, CharacterProfile, GenderOption, SaveSlot } from "../types/game";
import { HouseCrestSvg } from "./VisualAssets";

interface CharacterCreatorProps {
  onComplete: (profile: CharacterProfile) => void;
  existingSlots: SaveSlot[];
  onLoadSlot: (slot: SaveSlot) => void;
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({
  onComplete,
  existingSlots,
  onLoadSlot,
}) => {
  const [form, setForm] = useState<CharacterProfile>(EMPTY_CHARACTER_PROFILE);
  const [errorMsg, setErrorMsg] = useState("");
  const [showLoadDrawer, setShowLoadDrawer] = useState(false);

  const updateField = <K extends keyof CharacterProfile>(key: K, value: CharacterProfile[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredChecks: Array<[string, string]> = [
      [form.name.trim(), "Tên nhân vật"],
      [form.gender, "Giới tính"],
      [form.hairColor.trim(), "Màu tóc"],
      [form.eyeColor.trim(), "Màu mắt"],
      [form.height.trim(), "Chiều cao"],
      [form.appearance.trim(), "Ngoại hình"],
      [form.personality.trim(), "Tính cách"],
      [form.bloodStatus, "Xuất thân"],
      [form.familyBackground.trim(), "Hoàn cảnh gia đình"],
      [form.pastAndSecret.trim(), "Quá khứ & bí mật"],
    ];

    const missing = requiredChecks.filter(([val]) => !val).map(([, label]) => label);
    if (missing.length > 0) {
      setErrorMsg(`Vui lòng điền đầy đủ thông tin trước khi nhập học: ${missing.join(", ")}.`);
      return;
    }

    onComplete({
      ...form,
      name: form.name.trim(),
      appearance: form.appearance.trim(),
      hairColor: form.hairColor.trim(),
      eyeColor: form.eyeColor.trim(),
      height: form.height.trim(),
      personality: form.personality.trim(),
      familyBackground: form.familyBackground.trim(),
      pastAndSecret: form.pastAndSecret.trim(),
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[#0b0d12] text-[#efe8d8] px-4 py-6 md:py-10">
      <div className="max-w-4xl mx-auto">
        {/* Top editorial title */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-[#c9a255]/20">
          <div className="flex items-center gap-4">
            <HouseCrestSvg house={null} className="w-12 h-12 shrink-0" />
            <div>
              <p className="text-xs text-[#c9a255] tracking-wide">
                Thư mời nhập học · Ngày 01 tháng 09 năm 1991
              </p>
              <h1 className="text-2xl md:text-4xl font-semibold text-[#f7eed7] leading-tight">
                Biên Niên Sử Hogwarts 1991
              </h1>
            </div>
          </div>

          {existingSlots.length > 0 && (
            <button
              type="button"
              onClick={() => setShowLoadDrawer((prev) => !prev)}
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[#c9a255]/35 bg-[#151822] hover:bg-[#1c202d] text-sm font-medium text-[#e6cf9d] flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Tải bản lưu ({existingSlots.length})</span>
            </button>
          )}
        </header>

        {showLoadDrawer && existingSlots.length > 0 && (
          <section className="mb-6 p-4 md:p-5 rounded-xl parchment-panel">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-[#f2dfba]">Hồ sơ đã lưu</h2>
              <button
                type="button"
                onClick={() => setShowLoadDrawer(false)}
                className="text-xs text-[#a69d8b] hover:text-[#efe8d8] px-2 py-1 cursor-pointer"
              >
                Đóng
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {existingSlots.map((slot) => (
                <button
                  key={slot.slotId}
                  type="button"
                  onClick={() => onLoadSlot(slot)}
                  className="text-left p-3.5 rounded-lg border border-[#efe8d8]/12 bg-[#11141c] hover:border-[#c9a255]/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#f4e7cb] truncate">{slot.characterName}</span>
                    <span className="text-xs text-[#c9a255] shrink-0">{slot.label}</span>
                  </div>
                  <p className="text-xs text-[#a69d8b] mt-1">
                    {slot.locationName} · {slot.dateLabel}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Main Blank Character Creation Form */}
        <form onSubmit={handleSubmit} className="parchment-panel rounded-2xl p-5 md:p-8 shadow-2xl">
          <div className="flex items-start gap-3 pb-5 mb-6 border-b border-[#efe8d8]/10">
            <BookOpen className="w-5 h-5 text-[#c9a255] mt-1 shrink-0" />
            <div>
              <h2 className="text-xl md:text-2xl font-semibold text-[#f7eed7]">
                Hồ Sơ Tân Học Sinh Năm Nhất
              </h2>
              <p className="text-sm text-[#b7ae9c] mt-1 leading-relaxed">
                Hãy tự tay viết nên lai lịch của riêng bạn. Hồ sơ này là duy nhất và sẽ theo bạn
                xuyên suốt Lễ Phân Loại cùng năm học 1991 tại Hogwarts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Tên nhân vật */}
            <div>
              <label htmlFor="char-name" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Tên nhân vật
              </label>
              <input
                id="char-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Nhập họ tên nhân vật của bạn..."
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Giới tính */}
            <div>
              <label htmlFor="char-gender" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Giới tính
              </label>
              <select
                id="char-gender"
                value={form.gender}
                onChange={(e) => updateField("gender", e.target.value as GenderOption)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] focus:outline-none focus:border-[#c9a255]"
              >
                <option value="">-- Chọn giới tính --</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Phi nhị nguyên">Phi nhị nguyên</option>
              </select>
            </div>

            {/* Màu tóc */}
            <div>
              <label htmlFor="char-hair" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Màu tóc
              </label>
              <input
                id="char-hair"
                type="text"
                value={form.hairColor}
                onChange={(e) => updateField("hairColor", e.target.value)}
                placeholder="Ví dụ: Đen tuyền, nâu hạt dẻ, bạch kim..."
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Màu mắt */}
            <div>
              <label htmlFor="char-eye" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Màu mắt
              </label>
              <input
                id="char-eye"
                type="text"
                value={form.eyeColor}
                onChange={(e) => updateField("eyeColor", e.target.value)}
                placeholder="Ví dụ: Xám khói, hổ phách, xanh rêu..."
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Chiều cao */}
            <div>
              <label htmlFor="char-height" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Chiều cao (tuổi 11)
              </label>
              <input
                id="char-height"
                type="text"
                value={form.height}
                onChange={(e) => updateField("height", e.target.value)}
                placeholder="Ví dụ: 1m42, mảnh khảnh..."
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Xuất thân */}
            <div>
              <label htmlFor="char-blood" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Xuất thân huyết thống
              </label>
              <select
                id="char-blood"
                value={form.bloodStatus}
                onChange={(e) => updateField("bloodStatus", e.target.value as BloodStatus)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] focus:outline-none focus:border-[#c9a255]"
              >
                <option value="">-- Chọn xuất thân --</option>
                <option value="thuần chủng">Thuần chủng</option>
                <option value="phù thủy lai">Phù thủy lai</option>
                <option value="muggle sinh">Muggle sinh</option>
              </select>
            </div>

            {/* Ngoại hình */}
            <div className="md:col-span-2">
              <label htmlFor="char-appearance" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Ngoại hình & nét đặc trưng
              </label>
              <input
                id="char-appearance"
                type="text"
                value={form.appearance}
                onChange={(e) => updateField("appearance", e.target.value)}
                placeholder="Mô tả dáng vẻ, ánh nhìn, trang phục thường ngày hoặc dấu ấn riêng..."
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Tính cách */}
            <div className="md:col-span-2">
              <label htmlFor="char-personality" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Tính cách cốt lõi
              </label>
              <input
                id="char-personality"
                type="text"
                value={form.personality}
                onChange={(e) => updateField("personality", e.target.value)}
                placeholder="Ví dụ: Trầm tĩnh, thích quan sát nhưng bộc trực khi bảo vệ bạn bè..."
                autoComplete="off"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Hoàn cảnh gia đình */}
            <div className="md:col-span-2">
              <label htmlFor="char-family" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Hoàn cảnh gia đình
              </label>
              <textarea
                id="char-family"
                rows={2}
                value={form.familyBackground}
                onChange={(e) => updateField("familyBackground", e.target.value)}
                placeholder="Gia đình bạn sống ở đâu, làm nghề gì, có truyền thống phép thuật hay bất ngờ khi nhận thư cú..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>

            {/* Quá khứ & bí mật */}
            <div className="md:col-span-2">
              <label htmlFor="char-secret" className="block text-sm font-medium text-[#e7dcc5] mb-1.5">
                Quá khứ & bí mật riêng
              </label>
              <textarea
                id="char-secret"
                rows={3}
                value={form.pastAndSecret}
                onChange={(e) => updateField("pastAndSecret", e.target.value)}
                placeholder="Kỷ niệm thời thơ ấu, hiện tượng phép thuật vô thức đầu tiên hoặc bí mật bạn chưa từng kể với ai..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d1017] border border-[#efe8d8]/15 text-[#efe8d8] placeholder:text-[#6f685a] focus:outline-none focus:border-[#c9a255]"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-lg bg-[#8a2b24]/20 border border-[#c94a38]/50 text-sm text-[#f7c5bf]"
            >
              {errorMsg}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[#efe8d8]/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <p className="text-xs text-[#a69d8b]">
              Nhà Hogwarts không thể tự chọn trước — Chiếc Mũ Phân Loại sẽ quyết định tại Đại Sảnh Đường.
            </p>
            <button
              type="submit"
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#c9a255] hover:bg-[#d8b468] text-[#111217] font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Chơi Ngay</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
