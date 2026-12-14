import { useState } from 'react';
import { Heart, MailOpen } from 'lucide-react';
import type { KeepsakeConfig } from '../data/keepsakeData';

interface SealedEnvelopeProps {
  config: KeepsakeConfig;
  isOpened: boolean;
  onOpenEnvelope: () => void;
  onProceedToPuzzles: () => void;
}

export function SealedEnvelope({
  config,
  isOpened,
  onOpenEnvelope,
  onProceedToPuzzles,
}: SealedEnvelopeProps) {
  const [openingAnim, setOpeningAnim] = useState(false);
  const [sealImgError, setSealImgError] = useState(false);

  const handleBreakSeal = () => {
    if (openingAnim || isOpened) return;
    setOpeningAnim(true);
    setTimeout(() => {
      onOpenEnvelope();
    }, 620);
  };

  const flapOpen = openingAnim || isOpened;

  return (
    <section
      aria-label="الظرف المختوم"
      className="mx-auto max-w-4xl px-4 py-10 sm:py-16"
    >
      <div className="text-center mb-10 sm:mb-12">
        <p className="text-sm text-[#5A605C] mb-3">
          رسالة خاصة
          <span aria-hidden="true" className="mx-2">·</span>
          مكتوبة من القلب
        </p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-[#1D211E] leading-tight text-balance">
          إلى {config.nickname}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#5A605C] max-w-xl mx-auto leading-relaxed">
          {config.envelopeSubtitle}
        </p>
      </div>

      {/* Tactile correspondence envelope */}
      <div className="relative mx-auto max-w-lg perspective-1000">
        <div
          className={`relative rounded-xl bg-[#FFFFFF] border border-[#E5E3DC] shadow-[0_20px_50px_-20px_rgba(29,33,30,0.16)] overflow-hidden transition-transform duration-500 ${
            flapOpen ? 'translate-y-1' : 'hover:-translate-y-0.5'
          }`}
        >
          {/* Subtle fine stationery inner frame */}
          <div className="p-6 sm:p-10 min-h-[340px] sm:min-h-[370px] flex flex-col justify-between relative bg-gradient-to-b from-[#FFFFFF] to-[#FAF9F5]">
            {/* Top postal header inside envelope */}
            <div className="flex items-start justify-between border-b border-[#E5E3DC] pb-4">
              <div>
                <p className="text-xs text-[#5A605C]">المُرسَل إليه</p>
                <p className="font-display text-2xl font-bold text-[#1D211E] mt-0.5">
                  {config.recipientName} ({config.nickname})
                </p>
              </div>
              <div className="text-left">
                <p className="text-xs text-[#5A605C]">المحتوى</p>
                <p className="text-sm font-semibold text-[#8E2434] mt-0.5">
                  ٣ ألغاز ورسالة
                </p>
              </div>
            </div>

            {/* Revealed letter card when envelope opens */}
            <div
              className={`my-6 transition-all duration-500 ${
                flapOpen
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-40 translate-y-2'
              }`}
            >
              {isOpened ? (
                <div className="space-y-4 text-center py-2">
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#8E2434]/10 text-[#8E2434] mx-auto">
                    <MailOpen className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D211E]">
                    أهلاً يا {config.nickname}
                  </h2>
                  <p className="text-sm sm:text-base text-[#5A605C] leading-relaxed max-w-md mx-auto">
                    الظرف اتفتح خلاص، وجواه ٣ مفاتيح صغيرة.. كل لغز بتحليه هيفتحلك رسالة متشالة مخصوص عشانك، لحد ما توصلي للرسالة الكبيرة.
                  </p>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="font-display text-xl sm:text-2xl text-[#5A605C]">
                    اضغطي على الختم الشمعي عشان تفتحي الظرف
                  </p>
                </div>
              )}
            </div>

            {/* Bottom action / signature */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E5E3DC]">
              <span className="text-xs sm:text-sm text-[#5A605C]">
                {config.senderSignature}
              </span>
              {isOpened ? (
                <button
                  type="button"
                  onClick={onProceedToPuzzles}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
                >
                  <span>ابدأي أول لغز</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleBreakSeal}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8E2434] hover:bg-[#731B29] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E2434]"
                >
                  <span>افتحي الظرف</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Envelope Top Flap Overlay (when sealed) */}
          {!isOpened && (
            <div
              className={`absolute inset-0 pointer-events-none transition-all duration-700 origin-top ${
                openingAnim ? 'opacity-0 -translate-y-6 scale-y-90' : 'opacity-100'
              }`}
            >
              {/* Soft translucent cream envelope cover with SVG fold lines */}
              <div className="absolute inset-0 bg-[#FAF8F2]/95 border border-[#E5E3DC]">
                <svg
                  viewBox="0 0 500 350"
                  preserveAspectRatio="none"
                  className="w-full h-full opacity-60"
                  aria-hidden="true"
                >
                  <path
                    d="M0,0 L250,185 L500,0"
                    fill="#F2EFE7"
                    stroke="#DDD9CE"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M0,350 L195,180 M500,350 L305,180"
                    stroke="#E5E1D7"
                    strokeWidth="1.2"
                  />
                </svg>

                {/* Addressee typography centered above wax seal */}
                <div className="absolute inset-x-0 top-10 text-center px-6">
                  <p className="text-xs text-[#5A605C] mb-1">ظرف شخصي جدًا</p>
                  <p className="font-display text-3xl sm:text-4xl font-bold text-[#1D211E]">
                    إلى {config.nickname}
                  </p>
                </div>

                {/* Tactile Wax Seal Button */}
                <div className="absolute inset-x-0 top-[46%] flex justify-center pointer-events-auto">
                  <button
                    type="button"
                    onClick={handleBreakSeal}
                    aria-label="اضغطي لكسر الختم وفتح الظرف"
                    className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full shadow-[0_10px_28px_rgba(142,36,52,0.35)] transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8E2434] cursor-pointer overflow-hidden border-2 border-[#731B29]/40 bg-[#8E2434]"
                  >
                    {!sealImgError ? (
                      <img
                        src="/src/assets/images/envelope_wax_emblem_1797278005472.jpg"
                        alt="ختم شمعي أحمر على شكل قلب"
                        referrerPolicy="no-referrer"
                        onError={() => setSealImgError(true)}
                        className="w-full h-full object-cover scale-125"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-[#8E2434] text-white">
                        <Heart className="w-8 h-8 fill-white/25" />
                      </div>
                    )}
                    <span className="sr-only">افتحي الظرف</span>
                  </button>
                </div>

                <div className="absolute inset-x-0 bottom-7 text-center px-4">
                  <p className="text-xs sm:text-sm font-semibold text-[#8E2434]">
                    اضغطي على الختم الأحمر للفتح
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
