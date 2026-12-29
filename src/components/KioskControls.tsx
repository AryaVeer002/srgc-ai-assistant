import { FormEvent, useState } from 'react';
import type { Language, TopicId } from '../data/campusKnowledge';
import { TOPIC_GUIDES, TOPIC_ORDER, UI_COPY } from '../data/campusKnowledge';

interface KioskControlsProps {
  language: Language;
  isListening: boolean;
  isThinking: boolean;
  activeTopic: TopicId | null;
  onToggleMic: () => void;
  onSubmitQuestion: (question: string) => void;
  onSelectTopic: (topic: TopicId) => void;
}

export function KioskControls({
  language,
  isListening,
  isThinking,
  activeTopic,
  onToggleMic,
  onSubmitQuestion,
  onSelectTopic,
}: KioskControlsProps) {
  const [input, setInput] = useState('');
  const copy = UI_COPY[language];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;
    onSubmitQuestion(trimmed);
    setInput('');
  };

  return (
    <footer className="relative z-10 w-full shrink-0 px-4 sm:px-7 pb-3 sm:pb-4 pt-0.5 flex flex-col items-center gap-2.5 sm:gap-3">
      {/* Large Red Circular Microphone Button */}
      <div className="relative flex items-center justify-center">
        {isListening && (
          <span
            className="absolute w-[calc(100%+14px)] h-[calc(100%+14px)] rounded-full border-2 border-primary-glow/70 ai-ring-1 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <button
          type="button"
          onClick={onToggleMic}
          aria-label={isListening ? copy.micStopAria : copy.micStartAria}
          aria-pressed={isListening}
          className={`relative z-10 inline-flex items-center justify-center w-[clamp(52px,7.6vh,66px)] h-[clamp(52px,7.6vh,66px)] rounded-full bg-primary text-on-primary border-2 border-white/30 shadow-[0_0_32px_rgba(224,36,84,0.58)] hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white transition-colors duration-150 cursor-pointer ${
            isListening ? 'ring-4 ring-primary-glow/65 bg-primary-deep' : ''
          }`}
        >
          <span
            className="material-symbols-outlined text-[26px] sm:text-[30px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            {isListening ? 'stop' : 'mic'}
          </span>
        </button>
      </div>

      {/* Text Input "Type your question" */}
      <form onSubmit={handleSubmit} className="w-full max-w-lg">
        <label className="flex flex-col w-full">
          <span className="sr-only">{copy.placeholder}</span>
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="material-symbols-outlined absolute left-4 text-on-surface-variant pointer-events-none text-[19px]"
            >
              chat_bubble_outline
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.placeholder}
              disabled={isThinking}
              className="w-full pl-11 pr-12 py-2 sm:py-2.5 rounded-full bg-surface-container/75 backdrop-blur-md border border-outline-variant text-on-surface placeholder-on-surface-variant/70 font-body text-sm sm:text-[15px] focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none disabled:opacity-60 transition-colors duration-150"
            />
            <button
              type="submit"
              aria-label={copy.sendAria}
              disabled={!input.trim() || isThinking}
              className="absolute right-1.5 inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                {isThinking ? 'hourglass_top' : 'arrow_upward'}
              </span>
            </button>
          </div>
        </label>
      </form>

      {/* Four Chips with Red Outline: Courses, Admissions, Placements, Contact */}
      <nav
        aria-label="Quick campus topics"
        className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
      >
        {TOPIC_ORDER.map((topicId) => {
          const guide = TOPIC_GUIDES[topicId];
          const isActive = activeTopic === topicId;
          return (
            <button
              key={topicId}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectTopic(topicId)}
              className={`inline-flex items-center justify-center px-3.5 sm:px-4.5 py-1.5 rounded-full backdrop-blur-md border border-primary/85 font-body text-xs sm:text-[13px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                isActive
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container/65 text-on-surface hover:bg-primary hover:text-on-primary'
              }`}
            >
              {guide.label[language]}
            </button>
          );
        })}
      </nav>
    </footer>
  );
}
