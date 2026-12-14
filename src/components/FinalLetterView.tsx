import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flower2, Heart, RotateCcw } from 'lucide-react';
import type { KeepsakeConfig } from '../data/keepsakeData';
import { playSealOpenChime, playSoftTap } from '../utils/soundFx';

interface FinalLetterViewProps {
  config: KeepsakeConfig;
  jasmineCount: number;
  muted: boolean;
  onAddJasmine: () => void;
  onRestartAll: () => void;
}

interface Petal {
  id: number;
  leftPct: number;
  delayMs: number;
  durationMs: number;
  rotateDeg: number;
}

export function FinalLetterView({
  config,
  jasmineCount,
  muted,
  onAddJasmine,
  onRestartAll,
}: FinalLetterViewProps) {
  const [noteIndex, setNoteIndex] = useState(0);
  const [petals, setPetals] = useState<Petal[]>([]);

  const notes = config.heartNotes;
  const activeNote = notes[noteIndex] ?? notes[0];

  const handlePrevNote = () => {
    playSoftTap(muted);
    setNoteIndex((i) => (i - 1 + notes.length) % notes.length);
  };

  const handleNextNote = () => {
    playSoftTap(muted);
    setNoteIndex((i) => (i + 1) % notes.length);
  };

  const handleSendJasmine = () => {
    playSealOpenChime(muted);
    onAddJasmine();

    const batchId = Date.now();
    const newPetals: Petal[] = Array.from({ length: 10 }, (_, idx) => ({
      id: batchId + idx,
      leftPct: 10 + Math.random() * 80,
      delayMs: idx * 70,
      durationMs: 2200 + Math.random() * 900,
      rotateDeg: Math.round(Math.random() * 180 - 90),
    }));

    setPetals((prev) => [...prev.slice(-14), ...newPetals]);
  };

  return (
    <section
      id="final-letter-section"
      aria-label="الرسالة الكبيرة"
      className="relative mx-auto max-w-3xl px-4 py-8 sm:py-12"
    >
      {/* Gentle Floating Jasmine Petals Overlay */}
      {petals.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-30"
        >
          {petals.map((p) => (
            <div
              key={p.id}
              style={{
                left: `${p.leftPct}%`,
                animation: `jasmineFall ${p.durationMs}ms cubic-bezier(0.16, 1, 0.3, 1) ${p.delayMs}ms forwards`,
              }}
              className="absolute -top-8 opacity-0"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                style={{ transform: `rotate(${p.rotateDeg}deg)` }}
                className="text-[#8E2434]/75 fill-[#FFFFFF]"
              >
                <path
                  d="M12 2C13.5 6 15 8.5 19 10C15 11.5 13.5 14 12 18C10.5 14 9 11.5 5 10C9 8.5 10.5 6 12 2Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
          ))}
        </div>
      )}

      {/* Main Keepsake Letter */}
      <article className="rounded-xl bg-white border border-[#E5E3DC] p-7 sm:p-12 shadow-[0_18px_48px_-22px_rgba(29,33,30,0.16)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-6 border-b border-[#E5E3DC]">
          <p className="text-xs sm:text-sm text-[#5A605C]">
            الرسالة الكبيرة
            <span aria-hidden="true" className="mx-2">·</span>
            مخصوص لـ {config.recipientName}
          </p>
          <span className="text-xs font-semibold text-[#8E2434]">
            {config.nickname}
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1D211E] mt-8 mb-6 leading-tight text-balance">
          {config.finalLetterHeadline}
        </h2>

        <div className="space-y-5 text-base sm:text-lg text-[#1D211E]/90 leading-relaxed sm:leading-loose whitespace-pre-line">
          {config.finalLetterBody}
        </div>

        <div className="mt-8 pt-6 border-t border-[#E5E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="font-display text-xl sm:text-2xl text-[#8E2434] leading-snug">
            {config.finalPromise}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between text-sm text-[#5A605C]">
          <span>{config.senderSignature}</span>
          <Heart className="w-4 h-4 text-[#8E2434] fill-[#8E2434]/20" aria-hidden="true" />
        </div>
      </article>

      {/* Interactive Flipping Heart Notes Stack */}
      {notes.length > 0 && activeNote && (
        <div
          id="heart-notes-section"
          className="mt-8 rounded-xl bg-white border border-[#E5E3DC] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-xs text-[#5A605C]">
                كروت صغيرة من القلب
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="tabular-nums">
                  {noteIndex + 1} من {notes.length}
                </span>
              </p>
              <h3 className="font-display text-2xl font-bold text-[#1D211E] mt-1">
                ليه وجودك فارق معايا؟
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevNote}
                aria-label="السبب السابق"
                className="w-11 h-11 rounded-lg border border-[#E5E3DC] hover:border-[#8E2434] text-[#1D211E] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextNote}
                aria-label="السبب التالي"
                className="w-11 h-11 rounded-lg border border-[#E5E3DC] hover:border-[#8E2434] text-[#1D211E] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="py-5 px-5 sm:px-7 rounded-lg bg-[#FAF9F5]">
            <p className="text-xs font-semibold text-[#8E2434] mb-2">
              {activeNote.title}
            </p>
            <p className="font-display text-xl sm:text-2xl text-[#1D211E] leading-relaxed">
              {activeNote.body}
            </p>
          </div>
        </div>
      )}

      {/* Keepsake Jasmine Action & Reset */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl bg-white border border-[#E5E3DC] p-6">
        <div>
          <p className="text-base font-bold text-[#1D211E]">
            وردة ياسمين لضحكتك يا {config.nickname}
          </p>
          <p className="text-xs sm:text-sm text-[#5A605C] mt-1 tabular-nums">
            {jasmineCount > 0
              ? `بعتّلك ${jasmineCount} وردة ياسمين النهارده`
              : 'اضغطي هنا لو الكلام ده فرحك'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSendJasmine}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
          >
            <Flower2 className="w-4 h-4" />
            <span>ابتسمي وخدي وردة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSoftTap(muted);
              onRestartAll();
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#E5E3DC] hover:border-[#1D211E]/30 text-[#5A605C] hover:text-[#1D211E] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>من الأول</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes jasmineFall {
          0% {
            transform: translateY(0) translateX(0);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          100% {
            transform: translateY(85vh) translateX(24px);
            opacity: 0;
          }
        }
      `}</style>
    </section>
  );
}
