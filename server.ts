import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const AI_TIMEOUT_MS = 12000;

function createAiClient(customKey?: string) {
  const key = (customKey || process.env.GEMINI_API_KEY || "").trim();
  if (!key) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function classifyAiError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err || "");
  const lower = raw.toLowerCase();

  if (lower.includes("timeout") || lower.includes("hết thời gian")) {
    return {
      status: 504,
      code: "TIMEOUT",
      message: "Kết nối AI quá thời gian chờ (12 giây). Hệ thống đã chuyển về chế độ kể chuyện chuẩn.",
    };
  }
  if (lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return {
      status: 429,
      code: "RATE_LIMIT_429",
      message: "Gemini API đang quá tải hoặc hết hạn mức (429). Đã tự động chuyển sang chế độ kể chuyện chuẩn.",
    };
  }
  if (lower.includes("503") || lower.includes("unavailable") || lower.includes("overloaded")) {
    return {
      status: 503,
      code: "SERVICE_UNAVAILABLE_503",
      message: "Dịch vụ Gemini tạm thời gián đoạn (503). Đã tự động chuyển sang chế độ kể chuyện chuẩn.",
    };
  }
  if (
    lower.includes("401") ||
    lower.includes("403") ||
    lower.includes("api_key_invalid") ||
    lower.includes("permission_denied") ||
    lower.includes("invalid api key")
  ) {
    return {
      status: 401,
      code: "INVALID_KEY",
      message: "API key không hợp lệ hoặc bị từ chối quyền truy cập. Vui lòng kiểm tra lại trong Cài đặt.",
    };
  }

  return {
    status: 500,
    code: "AI_ERROR",
    message: "Không thể kết nối AI lúc này. Đã tự động chuyển sang chế độ kể chuyện chuẩn.",
  };
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI request timeout")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      hasServerKey: Boolean((process.env.GEMINI_API_KEY || "").trim()),
    });
  });

  app.post("/api/ai/test", async (req, res) => {
    const customKey = typeof req.body?.apiKey === "string" ? req.body.apiKey : "";
    const ai = createAiClient(customKey);

    if (!ai) {
      res.status(400).json({
        ok: false,
        code: "NO_KEY",
        message: "Chưa có Gemini API key. Bạn vẫn có thể chơi đầy đủ bằng chế độ kể chuyện chuẩn.",
      });
      return;
    }

    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: "gemini-helium",
          input: "Trả lời ngắn gọn bằng tiếng Việt đúng 1 câu chào mừng học sinh mới tới Hogwarts năm 1991.",
          generation_config: { thinking_level: "minimal" },
          store: false,
        }),
        10000
      );

      res.json({
        ok: true,
        message: "Kết nối Gemini thành công.",
        sample: interaction.output_text?.trim() || "Sẵn sàng.",
      });
    } catch (err) {
      const mapped = classifyAiError(err);
      res.status(mapped.status).json({
        ok: false,
        code: mapped.code,
        message: mapped.message,
      });
    }
  });

  app.post("/api/ai/narrate", async (req, res) => {
    const customKey = typeof req.body?.apiKey === "string" ? req.body.apiKey : "";
    const ai = createAiClient(customKey);

    if (!ai) {
      res.status(200).json({
        ok: false,
        fallback: true,
        code: "NO_KEY",
        message: "Chưa thiết lập API key — đang dùng chế độ kể chuyện chuẩn.",
      });
      return;
    }

    const {
      playerProfile,
      houseName,
      locationName,
      dateLabel,
      actionText,
      presentNpcs,
      recentHistory,
      relationshipsSummary,
    } = req.body || {};

    if (!actionText || typeof actionText !== "string") {
      res.status(400).json({
        ok: false,
        fallback: true,
        code: "INVALID_INPUT",
        message: "Hành động không hợp lệ.",
      });
      return;
    }

    const systemInstruction = [
      "Bạn là Người Kể Chuyện của game Visual Novel 'Biên Niên Sử Hogwarts 1991'.",
      "Bối cảnh: Năm học 1991 tại thế giới Harry Potter. Tuyệt đối giữ đúng tinh thần nguyên tác: người chơi là học sinh năm nhất mới, KHÔNG thay thế vai Harry, Hermione, Ron hay Draco.",
      "Nhân vật nguyên tác giữ đúng tính cách năm 1991 (Harry khiêm nhường tò mò, Hermione nguyên tắc ham học, Ron trung thành bộc trực, Draco kiêu ngạo dòng dõi, Snape lạnh lùng sắc bén, McGonagall nghiêm nghị công bằng).",
      "Ngôn ngữ: 100% tiếng Việt tự nhiên, văn phong Gothic ấm áp, giàu hình ảnh. Không nhắc tới prompt, hệ thống hay biến kỹ thuật.",
      "Phản hồi hành động tự do của người chơi một cách hợp lý theo địa điểm và nhân vật đang có mặt. Tình cảm thay đổi rất từ từ (-4 đến +5 điểm mỗi tương tác).",
      "Chỉ cộng/trừ điểm Nhà khi có lý do học đường thật sự hợp lý và có giáo sư chứng kiến (tối đa -10 đến +10, phần lớn là 0).",
      "Trả về JSON hợp lệ theo schema."
    ].join(" ");

    const promptInput = [
      `Hồ sơ học sinh: Tên ${playerProfile?.name || "Học sinh mới"}, Giới tính ${playerProfile?.gender || ""}, Xuất thân ${playerProfile?.bloodStatus || ""}, Tính cách: ${playerProfile?.personality || ""}, Hoàn cảnh: ${playerProfile?.familyBackground || ""}, Bí mật: ${playerProfile?.pastAndSecret || ""}.`,
      `Nhà hiện tại: ${houseName || "Chưa phân loại"}.`,
      `Thời điểm: ${dateLabel || "Tháng 9/1991"} · Địa điểm: ${locationName || "Hogwarts"}.`,
      `Nhân vật đang có mặt: ${Array.isArray(presentNpcs) && presentNpcs.length > 0 ? presentNpcs.join(", ") : "Không có ai nổi bật"}.`,
      `Quan hệ hiện tại: ${relationshipsSummary || "Mới quen biết"}.`,
      `Diễn biến gần đây: ${recentHistory || "Bắt đầu năm học mới."}`,
      `Hành động / lời nói của người chơi: "${actionText.slice(0, 400)}"`,
      "Hãy viết tiếp diễn biến ngắn gọn (2-4 câu kể chuyện + lời thoại nếu có nhân vật đáp lại) và 4 lựa chọn tiếp theo hợp ngữ cảnh."
    ].join("\n");

    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: "gemini-helium",
          input: promptInput,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: "low" },
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                narration: {
                  type: "string",
                  description: "Đoạn tường thuật bối cảnh và phản ứng tự nhiên bằng tiếng Việt (2-4 câu).",
                },
                speakerId: {
                  type: "string",
                  description: "ID nhân vật nói chuyện chính (narrator, harry, hermione, ron, draco, neville, mcgonagall, snape, dumbledore, hagrid).",
                },
                speakerName: {
                  type: "string",
                  description: "Tên hiển thị của người nói (ví dụ: 'Hermione Granger' hoặc 'Người kể chuyện').",
                },
                dialogue: {
                  type: "string",
                  description: "Lời thoại trực tiếp bằng tiếng Việt nếu có nhân vật trả lời, hoặc chuỗi rỗng.",
                },
                affinityDelta: {
                  type: "integer",
                  description: "Thay đổi thiện cảm với nhân vật đang nói (-4 đến 5, hoặc 0).",
                },
                housePointDelta: {
                  type: "integer",
                  description: "Điểm Nhà thay đổi nếu có sự kiện giáo sư chứng kiến (-10 đến 10, thường là 0).",
                },
                housePointReason: {
                  type: "string",
                  description: "Lý do cộng/trừ điểm Nhà nếu housePointDelta khác 0.",
                },
                nextChoices: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      label: { type: "string", description: "Nhãn nút lựa chọn ngắn gọn tiếng Việt." },
                      tone: { type: "string", description: "can_trong | than_thien | tao_bao | tri_tue" },
                    },
                    required: ["label", "tone"],
                  },
                },
              },
              required: ["narration", "speakerId", "speakerName", "dialogue", "affinityDelta", "housePointDelta", "housePointReason", "nextChoices"],
            },
          },
        }),
        AI_TIMEOUT_MS
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("Empty AI response");
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ok: true,
        fallback: false,
        data: parsed,
      });
    } catch (err) {
      const mapped = classifyAiError(err);
      res.status(200).json({
        ok: false,
        fallback: true,
        code: mapped.code,
        httpStatus: mapped.status,
        message: mapped.message,
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
