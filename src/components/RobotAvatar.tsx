import { useState } from 'react';
import type { Language } from '../data/campusKnowledge';

export type AssistantMode = 'idle' | 'listening' | 'thinking' | 'speaking';

interface RobotAvatarProps {
  mode: AssistantMode;
  language: Language;
  speechBeat: number;
  onAvatarClick: () => void;
}

const AMBASSADOR_IMG_SRC = '/assets/aistudio/Gemini_Generated_Image_0e5f1184f0d3dfd9_f321781f.png';

export function RobotAvatar({ mode, language, speechBeat, onAvatarClick }: RobotAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const modeClass =
    mode === 'listening'
      ? 'is-listening'
      : mode === 'thinking'
        ? 'is-thinking'
        : mode === 'speaking'
          ? 'is-speaking'
          : '';

  const isSpeaking = mode === 'speaking';
  const showLiveWave = mode === 'listening' || mode === 'thinking' || isSpeaking;

  // Alternate subtle organic scale/elevation pulse synchronized with spoken word cadence
  const cadenceHigh = isSpeaking && speechBeat % 2 === 1;

  const ariaLabel = isSpeaking
    ? language === 'hi'
      ? 'Bolna rokein'
      : 'Stop speaking'
    : language === 'hi'
      ? 'Sunne ke liye tap karein'
      : 'Tap to hear greeting';

  return (
    <div
      className={`relative flex-1 min-h-0 w-full flex flex-col items-center justify-center overflow-hidden select-none ${modeClass}`}
    >
      {/* Enlarged Concentric Glowing Crimson & Navy AI Wave Stage */}
      <div className="relative flex items-center justify-center h-[96%] max-h-[470px] aspect-square max-w-[92vw]">
        {/* Ambient backlight glow */}
        <div
          className="avatar-ambient-glow pointer-events-none absolute inset-[2%] rounded-full blur-3xl transition-opacity duration-300"
          style={{
            background: isSpeaking
              ? 'radial-gradient(circle, rgba(255, 77, 119, 0.56) 0%, rgba(229, 178, 76, 0.25) 45%, rgba(0, 58, 102, 0.32) 70%, rgba(0, 24, 46, 0) 82%)'
              : 'radial-gradient(circle, rgba(224, 36, 84, 0.42) 0%, rgba(0, 58, 102, 0.35) 55%, rgba(0, 24, 46, 0) 78%)',
          }}
          aria-hidden="true"
        />

        {/* Expanding speaking sound-ripple rings */}
        {isSpeaking && (
          <>
            <span
              className="avatar-speak-ripple pointer-events-none absolute inset-[10%] rounded-full border-2 border-primary-glow/75"
              aria-hidden="true"
            />
            <span
              className="avatar-speak-ripple-delayed pointer-events-none absolute inset-[10%] rounded-full border-2 border-gold/60"
              aria-hidden="true"
            />
          </>
        )}

        {/* Pulsing outer rings */}
        <div
          className="ai-ring-3 pointer-events-none absolute inset-0 rounded-full border border-primary/25"
          aria-hidden="true"
        />
        <div
          className="ai-ring-2 pointer-events-none absolute inset-[5%] rounded-full border border-gold/35 shadow-[0_0_52px_rgba(0,58,102,0.52)]"
          aria-hidden="true"
        />
        <div
          className="ai-ring-1 pointer-events-none absolute inset-[9.5%] rounded-full border-2 border-primary-glow/70 shadow-[0_0_68px_rgba(224,36,84,0.45)]"
          aria-hidden="true"
        />

        {/* Subtle rotating dashed orbit ring */}
        <svg
          viewBox="0 0 200 200"
          className="avatar-orbit-ring pointer-events-none absolute inset-[6.5%] w-[87%] h-[87%] opacity-65"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="100"
            cy="100"
            r="96"
            stroke={isSpeaking ? '#FF4D77' : '#E5B24C'}
            strokeWidth="1.4"
            strokeDasharray="10 14 4 14"
            strokeLinecap="round"
          />
        </svg>

        {/* Larger Interactive Speakable Circular Portrait Button */}
        <button
          type="button"
          onClick={onAvatarClick}
          aria-label={ariaLabel}
          title={ariaLabel}
          className={`group relative z-10 w-[76%] h-[76%] rounded-full overflow-hidden border-[3.5px] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-glow transition-all duration-150 shadow-[0_22px_56px_rgba(0,12,24,0.82)] bg-[#002847] ${
            isSpeaking
              ? cadenceHigh
                ? 'border-gold scale-[1.04] shadow-[0_0_48px_rgba(255,77,119,0.55)]'
                : 'border-primary-glow scale-[1.02] shadow-[0_0_36px_rgba(224,36,84,0.45)]'
              : mode === 'listening'
                ? 'border-primary-glow scale-[1.03]'
                : 'border-white/85 hover:border-primary-glow hover:scale-[1.025]'
          }`}
        >
          {imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container text-on-surface">
              <span className="material-symbols-outlined text-[64px] text-primary-glow">
                person
              </span>
            </div>
          ) : (
            <img
              src={AMBASSADOR_IMG_SRC}
              alt="Shri Ram Group of Colleges Sahayak Campus Ambassador"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              draggable={false}
              className={`w-full h-full object-cover object-[50%_18%] transition-transform duration-150 ${
                cadenceHigh ? 'scale-[1.105] -translate-y-[1px]' : 'scale-[1.08]'
              }`}
            />
          )}

          {/* Subtle bottom inner navy vignette to blend blazer neatly with bezel */}
          <div
            className="absolute inset-x-0 bottom-0 h-[24%] pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(0, 24, 46, 0) 0%, rgba(0, 24, 46, 0.45) 100%)',
            }}
          />

          {/* Subtle luminous rim flash while actively speaking */}
          {isSpeaking && (
            <div
              className={`pointer-events-none absolute inset-0 rounded-full border-2 border-white/40 transition-opacity duration-150 ${
                cadenceHigh ? 'opacity-80' : 'opacity-25'
              }`}
            />
          )}
        </button>

        {/* Bottom rim badge: live equalizer while active, subtle speak icon when idle */}
        <button
          type="button"
          onClick={onAvatarClick}
          aria-label={ariaLabel}
          className={`absolute bottom-[6%] z-20 cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            showLiveWave
              ? 'px-4 py-1.5 rounded-full bg-surface-container/95 backdrop-blur-md border border-primary/70 shadow-xl flex items-center justify-center gap-1.5'
              : 'w-9 h-9 rounded-full bg-primary/95 hover:bg-primary border-2 border-white/80 shadow-[0_6px_20px_rgba(224,36,84,0.6)] flex items-center justify-center text-white hover:scale-105'
          }`}
        >
          {showLiveWave ? (
            <>
              <span className="wave-bar-1 w-1 h-2.5 rounded-full bg-primary-glow" />
              <span className="wave-bar-2 w-1 h-4 rounded-full bg-primary" />
              <span className="wave-bar-3 w-1 h-5 rounded-full bg-gold" />
              <span className="wave-bar-4 w-1 h-4 rounded-full bg-primary" />
              <span className="wave-bar-5 w-1 h-2.5 rounded-full bg-primary-glow" />
            </>
          ) : (
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              volume_up
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
