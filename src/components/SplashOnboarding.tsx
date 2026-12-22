import React, { useEffect, useState } from 'react';
import { ArrowRight, Compass, Radio, Sparkles, Video } from 'lucide-react';
import { useI18n } from '../i18n';
import { VISUAL_ENGINE_CSS_CLASSES } from '../visualEngine';
import { JivLawLogo } from './JivLawLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface SplashOnboardingProps {
  onCompleteToFeed: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const SplashOnboarding: React.FC<SplashOnboardingProps> = ({
  onCompleteToFeed,
  onOpenAuth,
}) => {
  const { t, fmt } = useI18n();
  const [phase, setPhase] = useState<'splash' | 'onboarding'>('splash');
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = [
    {
      icon: Video,
      title: t.splash.feature1Title,
      desc: t.splash.feature1Desc,
    },
    {
      icon: Sparkles,
      title: t.splash.feature2Title,
      desc: t.splash.feature2Desc,
    },
    {
      icon: Radio,
      title: t.splash.feature3Title,
      desc: t.splash.feature3Desc,
    },
  ];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase('onboarding');
    }, 1600);
    return () => window.clearTimeout(timer);
  }, []);

  const current = slides[slideIdx];
  const Icon = current.icon;

  return (
    <div
      className="fixed inset-0 z-50 jivlaw-screen aurora-canvas-dark text-slate-50 flex flex-col m-0 p-0 overflow-hidden"
    >
      {phase === 'splash' ? (
        <div
          key="splash"
          className="relative w-full h-full m-0 p-0 flex items-center justify-center overflow-hidden animate-fadeIn"
        >
          <img
            src="/assets/aistudio/IMG-20261115-WA3380_5292ee42.jpg"
            alt="JivLaw"
            className="absolute inset-0 w-full h-full object-cover object-center select-none"
          />
          {/* Centered futuristic Aurora energy pulse framing the star emblem */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full blur-2xl animate-pulse ${VISUAL_ENGINE_CSS_CLASSES.auroraSplashHalo}`}
          />
          <div className="pointer-events-none absolute bottom-5 pb-safe left-1/2 -translate-x-1/2 w-40 h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full w-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 origin-left transition-transform duration-[1450ms] ease-in-out animate-pulse"
            />
          </div>
        </div>
      ) : (
        <div
          key="onboarding"
          className="w-full h-full flex flex-col justify-between pt-safe pb-safe overflow-y-auto transition-all duration-300"
        >
          <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0">
            <JivLawLogo size={34} showWordmark />
            <button
              type="button"
              onClick={onCompleteToFeed}
              className="min-h-[44px] px-3 text-xs font-medium text-sky-200 hover:text-white transition whitespace-nowrap"
            >
              {t.splash.exploreFeed}
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center w-full holo-glass border-y border-white/15 px-6 py-8 text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl crystal-btn flex items-center justify-center text-slate-950 shadow-lg">
              <Icon className="w-8 h-8" />
            </div>

            <div key={slideIdx} className="mt-6 max-w-md mx-auto transition-opacity duration-200">
              <h2 className="font-display text-2xl font-bold text-white text-balance">
                {current.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200/90">
                {current.desc}
              </p>
            </div>

            <div className="mt-7 flex items-center justify-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={fmt(t.splash.slideAria, { num: i + 1 })}
                  className={`h-2 rounded-full transition-all ${
                    i === slideIdx
                      ? 'w-8 bg-gradient-to-r from-cyan-400 to-fuchsia-400'
                      : 'w-2.5 bg-white/25 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="w-full px-4 pt-3 pb-4 space-y-2.5 shrink-0">
            <div className="flex items-center gap-2.5">
              {slideIdx < slides.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => i + 1)}
                  className="flex-1 min-h-[48px] rounded-xl holo-glass text-sm font-semibold text-white hover:bg-white/15 transition flex items-center justify-center gap-2"
                >
                  {t.splash.nextBtn}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={onCompleteToFeed}
                className="flex-1 min-h-[48px] rounded-xl crystal-btn text-sm font-bold text-slate-950 transition active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4" />
                {t.splash.startBtn}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="min-h-[46px] rounded-xl holo-glass text-sm font-medium text-sky-100 hover:bg-white/15 transition"
              >
                {t.splash.signInBtn}
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="min-h-[46px] rounded-xl border border-cyan-400/40 bg-cyan-400/10 text-sm font-medium text-cyan-200 hover:bg-cyan-400/20 transition"
              >
                {t.splash.signUpBtn}
              </button>
            </div>

            <div className="flex justify-center pt-0.5">
              <PWAInstallButton compact />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
