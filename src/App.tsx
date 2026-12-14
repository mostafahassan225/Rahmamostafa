import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CustomizeModal } from './components/CustomizeModal';
import { FinalLetterView } from './components/FinalLetterView';
import { PuzzleChapters } from './components/PuzzleChapters';
import { SealedEnvelope } from './components/SealedEnvelope';
import {
  clearProgress,
  loadKeepsakeConfig,
  loadProgress,
  saveKeepsakeConfig,
  saveProgress,
  type KeepsakeConfig,
  type ProgressState,
} from './data/keepsakeData';
import { playSealOpenChime, playSoftTap } from './utils/soundFx';

type ViewStage = 'ENVELOPE' | 'PUZZLES' | 'FINAL';

export default function App() {
  const [config, setConfig] = useState<KeepsakeConfig>(() => loadKeepsakeConfig());
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [stage, setStage] = useState<ViewStage>(() => {
    const saved = loadProgress();
    if (saved.solvedChapters.length >= 3) return 'FINAL';
    if (saved.envelopeOpened) return 'PUZZLES';
    return 'ENVELOPE';
  });
  const [muted, setMuted] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [bgImgError, setBgImgError] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const allPuzzlesSolved =
    progress.solvedChapters.includes(1) &&
    progress.solvedChapters.includes(2) &&
    progress.solvedChapters.includes(3);

  const handleOpenEnvelope = () => {
    playSealOpenChime(muted);
    setProgress((prev) => ({ ...prev, envelopeOpened: true }));
  };

  const handleSolveChapter = (chapter: number) => {
    setProgress((prev) => {
      if (prev.solvedChapters.includes(chapter)) return prev;
      return {
        ...prev,
        solvedChapters: [...prev.solvedChapters, chapter].sort((a, b) => a - b),
      };
    });
  };

  const handleAddJasmine = () => {
    setProgress((prev) => ({ ...prev, jasmineCount: prev.jasmineCount + 1 }));
  };

  const handleRestartAll = () => {
    const empty = clearProgress();
    setProgress(empty);
    setStage('ENVELOPE');
  };

  const handleSaveConfig = (nextConfig: KeepsakeConfig) => {
    setConfig(nextConfig);
    saveKeepsakeConfig(nextConfig);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F6F5F1] text-[#1D211E]">
      {/* Ambient Correspondence Desk Backdrop with High-Legibility Veil */}
      {!bgImgError && (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
          <img
            src="/src/assets/images/keepsake_desk_backdrop_1797278002103.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgImgError(true)}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-[#F6F5F1]/75" />
        </div>
      )}

      {/* Clean 3-Zone Top Bar */}
      <header className="relative z-20 border-b border-[#E5E3DC] bg-[#F6F5F1]/90 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              playSoftTap(muted);
              setStage('ENVELOPE');
            }}
            className="font-display text-xl sm:text-2xl font-bold text-[#1D211E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
          >
            إلى {config.nickname}
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="التنقل بين مراحل الرسالة"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#5A605C]"
          >
            <button
              type="button"
              onClick={() => {
                playSoftTap(muted);
                setStage('ENVELOPE');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                stage === 'ENVELOPE'
                  ? 'text-[#8E2434] border-b border-[#8E2434]'
                  : 'hover:text-[#1D211E]'
              }`}
            >
              الظرف
            </button>

            <button
              type="button"
              disabled={!progress.envelopeOpened}
              onClick={() => {
                if (progress.envelopeOpened) {
                  playSoftTap(muted);
                  setStage('PUZZLES');
                }
              }}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
                !progress.envelopeOpened
                  ? 'opacity-40 cursor-not-allowed'
                  : stage === 'PUZZLES'
                  ? 'text-[#8E2434] border-b border-[#8E2434] cursor-pointer'
                  : 'hover:text-[#1D211E] cursor-pointer'
              }`}
            >
              الألغاز
            </button>

            <button
              type="button"
              disabled={!allPuzzlesSolved}
              onClick={() => {
                if (allPuzzlesSolved) {
                  playSoftTap(muted);
                  setStage('FINAL');
                }
              }}
              className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
                !allPuzzlesSolved
                  ? 'opacity-40 cursor-not-allowed'
                  : stage === 'FINAL'
                  ? 'text-[#8E2434] border-b border-[#8E2434] cursor-pointer'
                  : 'hover:text-[#1D211E] cursor-pointer'
              }`}
            >
              الرسالة الكبيرة
            </button>

            <button
              type="button"
              onClick={() => {
                playSoftTap(muted);
                handleRestartAll();
              }}
              className="whitespace-nowrap shrink-0 hover:text-[#1D211E] transition-colors cursor-pointer pb-0.5"
            >
              البداية من جديد
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                playSoftTap(muted);
                setCustomizeOpen(true);
              }}
              className="px-4 py-2 min-h-[40px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
            >
              تخصيص الكلام
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Stage Bar (Only visible < md) */}
      <div className="relative z-10 md:hidden border-b border-[#E5E3DC] bg-white/75 px-4 py-2 flex items-center justify-center gap-5 text-xs font-semibold text-[#5A605C]">
        <button
          type="button"
          onClick={() => {
            playSoftTap(muted);
            setStage('ENVELOPE');
          }}
          className={`py-1 whitespace-nowrap shrink-0 ${
            stage === 'ENVELOPE' ? 'text-[#8E2434] underline underline-offset-4' : ''
          }`}
        >
          الظرف
        </button>
        <button
          type="button"
          disabled={!progress.envelopeOpened}
          onClick={() => {
            if (progress.envelopeOpened) {
              playSoftTap(muted);
              setStage('PUZZLES');
            }
          }}
          className={`py-1 whitespace-nowrap shrink-0 ${
            !progress.envelopeOpened
              ? 'opacity-40'
              : stage === 'PUZZLES'
              ? 'text-[#8E2434] underline underline-offset-4'
              : ''
          }`}
        >
          الألغاز
        </button>
        <button
          type="button"
          disabled={!allPuzzlesSolved}
          onClick={() => {
            if (allPuzzlesSolved) {
              playSoftTap(muted);
              setStage('FINAL');
            }
          }}
          className={`py-1 whitespace-nowrap shrink-0 ${
            !allPuzzlesSolved
              ? 'opacity-40'
              : stage === 'FINAL'
              ? 'text-[#8E2434] underline underline-offset-4'
              : ''
          }`}
        >
          الرسالة الكبيرة
        </button>
      </div>

      {/* Main Content Stage */}
      <main className="relative z-10 flex-1">
        {stage === 'ENVELOPE' && (
          <SealedEnvelope
            config={config}
            isOpened={progress.envelopeOpened}
            onOpenEnvelope={handleOpenEnvelope}
            onProceedToPuzzles={() => {
              playSoftTap(muted);
              setStage('PUZZLES');
            }}
          />
        )}

        {stage === 'PUZZLES' && (
          <PuzzleChapters
            config={config}
            solvedChapters={progress.solvedChapters}
            muted={muted}
            onSolveChapter={handleSolveChapter}
            onOpenFinalLetter={() => setStage('FINAL')}
          />
        )}

        {stage === 'FINAL' && (
          <FinalLetterView
            config={config}
            jasmineCount={progress.jasmineCount}
            muted={muted}
            onAddJasmine={handleAddJasmine}
            onRestartAll={handleRestartAll}
          />
        )}
      </main>

      {/* Quiet Editorial Footer with Sound Toggle */}
      <footer className="relative z-10 border-t border-[#E5E3DC] bg-[#F6F5F1]/85">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5A605C]">
          <p>
            مفاجأة خاصة لـ {config.recipientName}
            <span aria-hidden="true" className="mx-2">·</span>
            {config.nickname}
          </p>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'تشغيل المؤثرات الصوتية' : 'كتم المؤثرات الصوتية'}
            className="inline-flex items-center gap-1.5 py-1.5 px-2.5 rounded-md hover:bg-black/5 text-[#5A605C] hover:text-[#1D211E] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'الصوت صامت' : 'الصوت شغال'}</span>
          </button>
        </div>
      </footer>

      {customizeOpen && (
        <CustomizeModal
          config={config}
          onSave={handleSaveConfig}
          onClose={() => setCustomizeOpen(false)}
        />
      )}
    </div>
  );
}
