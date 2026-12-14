import { useState } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import {
  buildShareableUrl,
  DEFAULT_KEEPSAKE_CONFIG,
  type KeepsakeConfig,
} from '../data/keepsakeData';

interface CustomizeModalProps {
  config: KeepsakeConfig;
  onSave: (nextConfig: KeepsakeConfig) => void;
  onClose: () => void;
}

export function CustomizeModal({ config, onSave, onClose }: CustomizeModalProps) {
  const [draft, setDraft] = useState<KeepsakeConfig>(config);
  const [copied, setCopied] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  const handleCopyLink = async () => {
    onSave(draft);
    const url = buildShareableUrl(draft);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      window.location.hash = url.split('#')[1] ?? '';
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    }
  };

  const handleRestoreDefaults = () => {
    setDraft(DEFAULT_KEEPSAKE_CONFIG);
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1D211E]/50 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl bg-white border border-[#E5E3DC] shadow-2xl p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E3DC]">
          <div>
            <h2
              id="customize-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E]"
            >
              تخصيص الكلام لرحومتي
            </h2>
            <p className="text-xs sm:text-sm text-[#5A605C] mt-1">
              تقدر تعدّل أي كلام هنا أو تنسخ رابط جاهز تبعتهولها يفتح عندها برسائلك إنت.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-10 h-10 rounded-lg border border-[#E5E3DC] text-[#5A605C] hover:text-[#1D211E] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#1D211E] block mb-1.5">
                اسمها
              </span>
              <input
                type="text"
                value={draft.recipientName}
                onChange={(e) =>
                  setDraft({ ...draft, recipientName: e.target.value })
                }
                className="w-full rounded-lg border border-[#D7D4C9] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1D211E] focus:border-[#8E2434] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#1D211E] block mb-1.5">
                الدلع (ده هيكون حل اللغز الأول)
              </span>
              <input
                type="text"
                value={draft.nickname}
                onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
                className="w-full rounded-lg border border-[#D7D4C9] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1D211E] focus:border-[#8E2434] focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-[#1D211E] block mb-1.5">
              توقيعك تحت الظرف والرسالة
            </span>
            <input
              type="text"
              value={draft.senderSignature}
              onChange={(e) =>
                setDraft({ ...draft, senderSignature: e.target.value })
              }
              className="w-full rounded-lg border border-[#D7D4C9] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1D211E] focus:border-[#8E2434] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#1D211E] block mb-1.5">
              كلام الرسالة الأولى (بعد لغز الدلع)
            </span>
            <textarea
              rows={3}
              value={draft.chapter1LetterBody}
              onChange={(e) =>
                setDraft({ ...draft, chapter1LetterBody: e.target.value })
              }
              className="w-full rounded-lg border border-[#D7D4C9] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1D211E] leading-relaxed focus:border-[#8E2434] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#1D211E] block mb-1.5">
              كلام الرسالة الكبيرة الأخيرة
            </span>
            <textarea
              rows={5}
              value={draft.finalLetterBody}
              onChange={(e) =>
                setDraft({ ...draft, finalLetterBody: e.target.value })
              }
              className="w-full rounded-lg border border-[#D7D4C9] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1D211E] leading-relaxed focus:border-[#8E2434] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#1D211E] block mb-1.5">
              وعد الختام
            </span>
            <input
              type="text"
              value={draft.finalPromise}
              onChange={(e) =>
                setDraft({ ...draft, finalPromise: e.target.value })
              }
              className="w-full rounded-lg border border-[#D7D4C9] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#1D211E] focus:border-[#8E2434] focus:outline-none"
            />
          </label>

          <div className="pt-4 border-t border-[#E5E3DC] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A605C] hover:text-[#1D211E] py-2 px-3 rounded-lg cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>استرجاع الكلام الأصلي</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#8E2434] text-[#8E2434] hover:bg-[#8E2434]/5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>اتنسخ الرابط</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ رابط المشاركة لرحمه</span>
                  </>
                )}
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                حفظ التعديل
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
