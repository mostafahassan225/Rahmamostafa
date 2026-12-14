import { useEffect, useMemo, useState } from 'react';
import { Check, HelpCircle, Lock, RotateCcw, Sparkles } from 'lucide-react';
import type { KeepsakeConfig } from '../data/keepsakeData';
import {
  playGentleError,
  playSealOpenChime,
  playSoftTap,
  playSuccessChord,
} from '../utils/soundFx';

interface PuzzleChaptersProps {
  config: KeepsakeConfig;
  solvedChapters: number[];
  muted: boolean;
  onSolveChapter: (chapter: number) => void;
  onOpenFinalLetter: () => void;
}

interface TileItem {
  id: string;
  char: string;
}

const MEMORY_WORDS = ['ضحكتك', 'طيبتك', 'ونسك', 'هدوءك', 'عيونك', 'قلبك'];

interface MemoryCard {
  id: number;
  word: string;
  flipped: boolean;
  matched: boolean;
}

function buildShuffledTiles(targetWord: string): TileItem[] {
  const chars = Array.from(targetWord.replace(/\s+/g, ''));
  const extras = ['ق', 'ن'].filter((ch) => !chars.includes(ch));
  const combined = [...chars, ...extras].map((char, index) => ({
    id: `tile-${index}-${char}`,
    char,
  }));
  // Deterministic friendly shuffle so letters aren't already in order
  return combined.sort((a, b) => a.char.localeCompare(b.char, 'ar'));
}

function buildMemoryDeck(): MemoryCard[] {
  const doubled = [...MEMORY_WORDS, ...MEMORY_WORDS];
  // Fisher-Yates shuffle
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((word, index) => ({
    id: index,
    word,
    flipped: false,
    matched: false,
  }));
}

export function PuzzleChapters({
  config,
  solvedChapters,
  muted,
  onSolveChapter,
  onOpenFinalLetter,
}: PuzzleChaptersProps) {
  const [activeChapter, setActiveChapter] = useState<number>(() => {
    if (!solvedChapters.includes(1)) return 1;
    if (!solvedChapters.includes(2)) return 2;
    return 3;
  });

  // Chapter 1 state
  const targetNickname = useMemo(
    () => (config.nickname.trim() || 'رحومتي').replace(/\s+/g, ''),
    [config.nickname]
  );
  const targetChars = useMemo(() => Array.from(targetNickname), [targetNickname]);
  const [availableTiles, setAvailableTiles] = useState<TileItem[]>(() =>
    buildShuffledTiles(targetNickname)
  );
  const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
  const [ch1Error, setCh1Error] = useState<string>('');
  const [ch1HintOpen, setCh1HintOpen] = useState(false);

  useEffect(() => {
    setAvailableTiles(buildShuffledTiles(targetNickname));
    setSelectedTileIds([]);
    setCh1Error('');
  }, [targetNickname]);

  // Chapter 2 state
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildMemoryDeck());
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isCheckingPair, setIsCheckingPair] = useState(false);

  // Chapter 3 state
  const [ch3Reaction, setCh3Reaction] = useState<string>('');
  const [ch3HintOpen, setCh3HintOpen] = useState(false);

  const isSolved = (num: number) => solvedChapters.includes(num);
  const isUnlocked = (num: number) => num === 1 || solvedChapters.includes(num - 1) || isSolved(num);

  // Chapter 1 handlers
  const handleSelectTile = (tileId: string) => {
    if (isSolved(1)) return;
    if (selectedTileIds.includes(tileId)) return;
    if (selectedTileIds.length >= targetChars.length) return;

    playSoftTap(muted);
    setCh1Error('');
    const nextIds = [...selectedTileIds, tileId];
    setSelectedTileIds(nextIds);

    if (nextIds.length === targetChars.length) {
      const attempt = nextIds
        .map((id) => availableTiles.find((t) => t.id === id)?.char ?? '')
        .join('');
      if (attempt === targetNickname) {
        playSuccessChord(muted);
        onSolveChapter(1);
      } else {
        playGentleError(muted);
        setCh1Error('قريبة أوي! جربي ترتبي الحروف تاني عشان تطلع كلمة الدلع.');
      }
    }
  };

  const handleRemovePlacedTile = (indexToRemove: number) => {
    if (isSolved(1)) return;
    playSoftTap(muted);
    setCh1Error('');
    setSelectedTileIds((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleResetCh1 = () => {
    playSoftTap(muted);
    setSelectedTileIds([]);
    setCh1Error('');
  };

  // Chapter 2 handlers
  const handleCardFlip = (cardId: number) => {
    if (isSolved(2) || isCheckingPair) return;
    const card = deck.find((c) => c.id === cardId);
    if (!card || card.flipped || card.matched) return;

    playSoftTap(muted);
    const updatedDeck = deck.map((c) =>
      c.id === cardId ? { ...c, flipped: true } : c
    );
    setDeck(updatedDeck);

    const nextFlipped = [...flippedIds, cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setIsCheckingPair(true);
      const [firstId, secondId] = nextFlipped;
      const firstCard = updatedDeck.find((c) => c.id === firstId);
      const secondCard = updatedDeck.find((c) => c.id === secondId);

      if (firstCard && secondCard && firstCard.word === secondCard.word) {
        setTimeout(() => {
          const matchedDeck = updatedDeck.map((c) =>
            c.id === firstId || c.id === secondId ? { ...c, matched: true } : c
          );
          setDeck(matchedDeck);
          setFlippedIds([]);
          setIsCheckingPair(false);

          const allMatched = matchedDeck.every((c) => c.matched);
          if (allMatched) {
            playSuccessChord(muted);
            onSolveChapter(2);
          } else {
            playSoftTap(muted);
          }
        }, 320);
      } else {
        setTimeout(() => {
          setDeck((prev) =>
            prev.map((c) =>
              c.id === firstId || c.id === secondId ? { ...c, flipped: false } : c
            )
          );
          setFlippedIds([]);
          setIsCheckingPair(false);
        }, 720);
      }
    }
  };

  const handleResetMemory = () => {
    playSoftTap(muted);
    setDeck(buildMemoryDeck());
    setFlippedIds([]);
    setMoves(0);
    setIsCheckingPair(false);
  };

  // Chapter 3 options
  const ch3Options = [
    {
      id: 'coffee',
      label: 'فنجان قهوة زيادة سكر',
      correct: false,
      feedback: 'القهوة بتفوق بس.. إنما انتي بتفرحي قلبي كله. جربي اختيار تاني!',
    },
    {
      id: 'sleep',
      label: 'إني أنام طول اليوم',
      correct: false,
      feedback: 'لا طبعاً، أكلمك أحلى من النوم مليون مرة. اختاري الصح!',
    },
    {
      id: 'rahomty',
      label: `ضحكتك وصوتك يا ${config.nickname}`,
      correct: true,
      feedback: '',
    },
    {
      id: 'traffic',
      label: 'الشارع يكون فاضي',
      correct: false,
      feedback: 'حلو الشارع الفاضي، بس وجودك في يومي هو اللي بيهون الدنيا!',
    },
  ];

  const handleSelectCh3 = (opt: (typeof ch3Options)[number]) => {
    if (isSolved(3)) return;
    if (opt.correct) {
      playSuccessChord(muted);
      setCh3Reaction('');
      onSolveChapter(3);
    } else {
      playGentleError(muted);
      setCh3Reaction(opt.feedback);
    }
  };

  const chapters = [
    { num: 1, title: 'لغز الدلع' },
    { num: 2, title: 'تفاصيل فيكِ' },
    { num: 3, title: 'قفل القلب' },
  ];

  return (
    <section
      id="puzzles-section"
      aria-label="الألغاز والرسائل"
      className="mx-auto max-w-3xl px-4 py-8 sm:py-12"
    >
      {/* Clean Segmented Stage Switcher */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-4">
        <div>
          <p className="text-xs text-[#5A605C]">
            مراحل المفاجأة
            <span aria-hidden="true" className="mx-2">·</span>
            <span className="tabular-nums">
              {solvedChapters.length} من ٣ مفتوحة
            </span>
          </p>
        </div>

        <div
          role="tablist"
          aria-label="اختيار اللغز"
          className="flex items-center gap-1 p-1 bg-[#ECEAE2] rounded-lg"
        >
          {chapters.map((ch) => {
            const unlocked = isUnlocked(ch.num);
            const solved = isSolved(ch.num);
            const active = activeChapter === ch.num;

            return (
              <button
                key={ch.num}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={!unlocked}
                onClick={() => {
                  if (unlocked) {
                    playSoftTap(muted);
                    setActiveChapter(ch.num);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434] ${
                  active
                    ? 'bg-white text-[#1D211E] shadow-sm'
                    : unlocked
                    ? 'text-[#5A605C] hover:text-[#1D211E] cursor-pointer'
                    : 'text-[#5A605C]/45 cursor-not-allowed'
                }`}
              >
                {solved ? (
                  <Check className="w-3.5 h-3.5 text-[#8E2434]" aria-hidden="true" />
                ) : !unlocked ? (
                  <Lock className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                ) : null}
                <span>
                  0{ch.num}. {ch.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Active Stationery Card */}
      <div className="rounded-xl bg-white border border-[#E5E3DC] p-6 sm:p-10 shadow-[0_12px_36px_-18px_rgba(29,33,30,0.12)]">
        {/* CHAPTER 1 */}
        {activeChapter === 1 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <p className="text-xs sm:text-sm text-[#5A605C]">
                اللغز الأول
                <span aria-hidden="true" className="mx-2">·</span>
                رتّبي الحروف
              </p>
              {!isSolved(1) && (
                <button
                  type="button"
                  onClick={() => {
                    playSoftTap(muted);
                    setCh1HintOpen((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E2434] hover:text-[#731B29] py-1.5 px-2.5 rounded-md hover:bg-[#8E2434]/5 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>تلميح بسيط</span>
                </button>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E] leading-snug text-balance">
              اسم على مسمى.. بينور يومي كله، بس لما بناديكِ بالاسم اللي في قلبي وبزودله لمسة دلع بيبقى إيه؟
            </h2>

            {ch1HintOpen && !isSolved(1) && (
              <p className="mt-3 text-sm text-[#5A605C]">
                التلميح: نفس الكلمة اللي دايماً بدلعك بيها ({targetChars.length} حروف، بتبدأ بحرف "{targetChars[0]}").
              </p>
            )}

            {!isSolved(1) ? (
              <div className="mt-8 space-y-6">
                {/* Answer Slots */}
                <div>
                  <p className="text-xs text-[#5A605C] mb-3">
                    الكلمة المطلوبة (اضغطي على الحرف لإزالته):
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-4 px-3 rounded-lg bg-[#F6F5F1]">
                    {targetChars.map((_, slotIndex) => {
                      const placedId = selectedTileIds[slotIndex];
                      const placedTile = placedId
                        ? availableTiles.find((t) => t.id === placedId)
                        : null;

                      return (
                        <button
                          key={slotIndex}
                          type="button"
                          disabled={!placedTile}
                          onClick={() => handleRemovePlacedTile(slotIndex)}
                          className={`w-12 h-14 sm:w-14 sm:h-16 rounded-lg font-display text-2xl sm:text-3xl font-bold flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434] ${
                            placedTile
                              ? 'bg-white text-[#8E2434] border border-[#8E2434]/40 shadow-sm cursor-pointer hover:-translate-y-0.5'
                              : 'bg-white/60 text-transparent border border-dashed border-[#C9C5B8] cursor-default'
                          }`}
                          aria-label={
                            placedTile
                              ? `حرف ${placedTile.char} - اضغطي للإزالة`
                              : `خانة فارغة رقم ${slotIndex + 1}`
                          }
                        >
                          {placedTile ? placedTile.char : '·'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {ch1Error && (
                  <p role="alert" className="text-sm font-semibold text-[#8E2434] text-center">
                    {ch1Error}
                  </p>
                )}

                {/* Tile Pool */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-[#5A605C]">اختاري الحروف بالترتيب:</p>
                    {selectedTileIds.length > 0 && (
                      <button
                        type="button"
                        onClick={handleResetCh1}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A605C] hover:text-[#1D211E] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>مسح</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    {availableTiles.map((tile) => {
                      const used = selectedTileIds.includes(tile.id);
                      return (
                        <button
                          key={tile.id}
                          type="button"
                          disabled={used}
                          onClick={() => handleSelectTile(tile.id)}
                          className={`min-w-[48px] h-12 sm:min-w-[54px] sm:h-14 px-3 rounded-lg font-display text-2xl font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434] ${
                            used
                              ? 'bg-[#F6F5F1] text-[#5A605C]/30 border border-[#E5E3DC] cursor-default'
                              : 'bg-[#FFFFFF] text-[#1D211E] border border-[#D7D4C9] hover:border-[#8E2434] hover:text-[#8E2434] active:scale-95 cursor-pointer shadow-xs'
                          }`}
                        >
                          {tile.char}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* Unlocked Message 1 */
              <div className="mt-8 pt-8 border-t border-[#E5E3DC] space-y-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8E2434]">
                  <Check className="w-4 h-4" />
                  <span>اتحل اللغز الأول · {config.nickname}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E]">
                  {config.chapter1LetterTitle}
                </h3>
                <p className="text-base sm:text-lg text-[#1D211E]/90 leading-relaxed sm:leading-loose">
                  {config.chapter1LetterBody}
                </p>
                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      playSoftTap(muted);
                      setActiveChapter(2);
                    }}
                    className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
                  >
                    كمّلي للغز التاني
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CHAPTER 2 */}
        {activeChapter === 2 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <p className="text-xs sm:text-sm text-[#5A605C]">
                اللغز التاني
                <span aria-hidden="true" className="mx-2">·</span>
                جمّعي كل كلمتين شبه بعض
              </p>
              {!isSolved(2) && (
                <div className="flex items-center gap-4 text-xs text-[#5A605C]">
                  <span className="tabular-nums">المحاولات: {moves}</span>
                  <button
                    type="button"
                    onClick={handleResetMemory}
                    className="inline-flex items-center gap-1 font-semibold text-[#8E2434] hover:text-[#731B29] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة خلط</span>
                  </button>
                </div>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E] leading-snug text-balance">
              ٦ حاجات فيكِ بتخليني أبتسم من غير ما أحس.. اقلبي الكروت وجمّعي كل اتنين سوا.
            </h2>

            {!isSolved(2) ? (
              <div className="mt-8 grid grid-cols-3 sm:grid-cols-4 gap-3 sm:gap-4">
                {deck.map((card) => {
                  const revealed = card.flipped || card.matched;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={revealed || isCheckingPair}
                      onClick={() => handleCardFlip(card.id)}
                      aria-label={revealed ? card.word : 'كارت مقلوب'}
                      className="perspective-1000 h-24 sm:h-28 w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434] rounded-lg cursor-pointer"
                    >
                      <div
                        className={`relative w-full h-full preserve-3d transition-transform duration-300 ${
                          revealed ? 'rotate-y-180' : ''
                        }`}
                      >
                        {/* Card Back */}
                        <div className="absolute inset-0 backface-hidden rounded-lg bg-[#F6F5F1] border border-[#DDD9CE] hover:border-[#8E2434]/50 flex flex-col items-center justify-center">
                          <span className="font-display text-xl text-[#9A7B4F]" aria-hidden="true">
                            ✦
                          </span>
                        </div>

                        {/* Card Front */}
                        <div
                          className={`absolute inset-0 backface-hidden rotate-y-180 rounded-lg flex flex-col items-center justify-center p-2 border ${
                            card.matched
                              ? 'bg-[#8E2434]/8 border-[#8E2434]/40 text-[#8E2434]'
                              : 'bg-white border-[#D7D4C9] text-[#1D211E]'
                          }`}
                        >
                          <span className="font-display text-lg sm:text-xl font-bold">
                            {card.word}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Unlocked Message 2 */
              <div className="mt-8 pt-8 border-t border-[#E5E3DC] space-y-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8E2434]">
                  <Check className="w-4 h-4" />
                  <span>جمّعتي كل التفاصيل الحلوة</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E]">
                  {config.chapter2LetterTitle}
                </h3>
                <p className="text-base sm:text-lg text-[#1D211E]/90 leading-relaxed sm:leading-loose">
                  {config.chapter2LetterBody}
                </p>
                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      playSoftTap(muted);
                      setActiveChapter(3);
                    }}
                    className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
                  >
                    كمّلي للغز الأخير
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CHAPTER 3 */}
        {activeChapter === 3 && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <p className="text-xs sm:text-sm text-[#5A605C]">
                اللغز الأخير
                <span aria-hidden="true" className="mx-2">·</span>
                مفتاح الرسالة الكبيرة
              </p>
              {!isSolved(3) && (
                <button
                  type="button"
                  onClick={() => {
                    playSoftTap(muted);
                    setCh3HintOpen((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E2434] hover:text-[#731B29] py-1.5 px-2.5 rounded-md hover:bg-[#8E2434]/5 transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>تلميح بسيط</span>
                </button>
              )}
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E] leading-snug text-balance">
              لو اليوم كان تقيل وزحمة ومودي وحش.. إيه الحاجة الوحيدة اللي بتصلّح يومي كله في ثانية؟
            </h2>

            {ch3HintOpen && !isSolved(3) && (
              <p className="mt-3 text-sm text-[#5A605C]">
                التلميح: الإجابة ليها علاقة بيكِ انتي شخصياً!
              </p>
            )}

            {!isSolved(3) ? (
              <div className="mt-8 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {ch3Options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectCh3(opt)}
                      className="text-right p-4 min-h-[56px] rounded-lg bg-[#FAF9F5] border border-[#DFDCD2] hover:border-[#8E2434] hover:bg-white text-[#1D211E] font-semibold text-sm sm:text-base transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {ch3Reaction && (
                  <p role="status" className="text-sm font-semibold text-[#8E2434] pt-2">
                    {ch3Reaction}
                  </p>
                )}
              </div>
            ) : (
              /* Unlocked Message 3 + CTA to Grand Letter */
              <div className="mt-8 pt-8 border-t border-[#E5E3DC] space-y-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#8E2434]">
                  <Sparkles className="w-4 h-4" />
                  <span>كل الأقفال اتفتحت يا {config.nickname}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E]">
                  {config.chapter3LetterTitle}
                </h3>
                <p className="text-base sm:text-lg text-[#1D211E]/90 leading-relaxed sm:leading-loose">
                  {config.chapter3LetterBody}
                </p>
                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      playSealOpenChime(muted);
                      onOpenFinalLetter();
                    }}
                    className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
                  >
                    افتحي الرسالة الكبيرة
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
