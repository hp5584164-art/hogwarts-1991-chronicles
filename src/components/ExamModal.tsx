import React, { useState } from "react";
import { Award, CheckCircle2, X } from "lucide-react";
import { EXAM_SUBJECTS } from "../data/hogwartsData";
import { ExamProgress, ExamSubjectId } from "../types/game";

interface ExamModalProps {
  subjectId: ExamSubjectId;
  examProgress: ExamProgress;
  onClose: () => void;
  onSubmitExam: (subjectId: ExamSubjectId, correctCount: number, totalCount: number) => {
    score: number;
    grade: string;
    pointsAwarded: number;
    isPractice: boolean;
  };
}

export const ExamModal: React.FC<ExamModalProps> = ({
  subjectId,
  examProgress,
  onClose,
  onSubmitExam,
}) => {
  const subject = EXAM_SUBJECTS[subjectId];
  const isAlreadyGraded = examProgress.status === "graded";
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{
    score: number;
    grade: string;
    pointsAwarded: number;
    isPractice: boolean;
  } | null>(null);

  const allAnswered = subject.questions.every((q) => typeof answers[q.id] === "number");

  const handleGrade = () => {
    let correct = 0;
    for (const q of subject.questions) {
      if (answers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const res = onSubmitExam(subjectId, correct, subject.questions.length);
    setResult(res);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto parchment-panel rounded-2xl p-5 md:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#efe8d8]/12">
          <div>
            <p className="text-xs text-[#c9a255]">
              {isAlreadyGraded ? "Chế độ ôn tập (Không tính điểm)" : "Kỳ thi chính thức · Chấm điểm 1 lần"} · {subject.professor}
            </p>
            <h2 id="exam-title" className="text-xl md:text-2xl font-semibold text-[#f7eed7] mt-0.5">
              {subject.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài thi"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#efe8d8]/15 text-[#c5bcab] hover:text-[#efe8d8] hover:bg-[#1b1f2b] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#c8bfae] mb-5">{subject.summary}</p>

        {isAlreadyGraded && !result && (
          <div className="mb-5 p-3.5 rounded-xl bg-[#131722] border border-[#c9a255]/30 text-sm text-[#e6cf9d]">
            Bạn đã hoàn thành kỳ thi chính thức môn này với kết quả{" "}
            <strong className="font-mono-num">
              {examProgress.officialScore}/100 (Hạng {examProgress.grade})
            </strong>
            . Lượt làm bài này chỉ phục vụ ôn luyện và không cộng thêm điểm Nhà.
          </div>
        )}

        <div className="space-y-5">
          {subject.questions.map((q, qIdx) => (
            <div key={q.id} className="p-4 rounded-xl bg-[#10131b] border border-[#efe8d8]/10">
              <p className="text-sm md:text-base font-medium text-[#f3ead6] mb-3">
                Câu {qIdx + 1}. {q.prompt}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  const showCorrection = result !== null;
                  const isRight = q.correctIndex === optIdx;

                  let borderStyle = "border-[#efe8d8]/12 bg-[#161923] hover:border-[#c9a255]/45";
                  if (showCorrection) {
                    if (isRight) borderStyle = "border-[#3b8c66] bg-[#162920]";
                    else if (selected && !isRight) borderStyle = "border-[#c94a38] bg-[#2a1515]";
                  } else if (selected) {
                    borderStyle = "border-[#c9a255] bg-[#241f15]";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={result !== null}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${borderStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {result && (
                <p className="text-xs text-[#b9b09f] mt-2.5 pt-2 border-t border-[#efe8d8]/10">
                  Giải thích: {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        {result && (
          <div className="mt-6 p-4 rounded-xl bg-[#181d29] border border-[#c9a255]/45">
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-[#c9a255] shrink-0" />
              <div>
                <h3 className="text-lg font-semibold text-[#f7eed7]">
                  Kết quả: <span className="font-mono-num">{result.score}/100</span> · Xếp hạng{" "}
                  {result.grade}
                </h3>
                <p className="text-sm text-[#cfc5b2] mt-0.5">
                  {result.isPractice
                    ? "Đã hoàn thành lượt ôn tập. Bảng điểm chính thức giữ nguyên kết quả lần thi đầu."
                    : result.pointsAwarded > 0
                    ? `Thành tích xuất sắc mang về +${result.pointsAwarded} điểm cho Nhà của bạn! Trạng thái môn học đã khóa chính thức.`
                    : "Kỳ thi chính thức đã được ghi nhận vào bảng điểm."}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[#efe8d8]/15 text-sm text-[#d6ccb8] hover:bg-[#1a1d28] cursor-pointer"
          >
            {result ? "Đóng" : "Để sau"}
          </button>
          {!result && (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleGrade}
              className="min-h-[44px] px-5 py-2 rounded-lg bg-[#c9a255] hover:bg-[#d8b468] disabled:opacity-45 disabled:cursor-not-allowed text-[#111217] font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isAlreadyGraded ? "Chấm bài ôn tập" : "Nộp bài thi chính thức"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
