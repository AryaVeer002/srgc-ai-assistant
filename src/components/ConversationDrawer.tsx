import { useEffect } from 'react';
import { UI_COPY, type Language } from '../data/campusKnowledge';

export interface ConversationEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface ConversationDrawerProps {
  isOpen: boolean;
  language: Language;
  entries: ConversationEntry[];
  onClose: () => void;
  onClear: () => void;
  onSpeakText: (text: string) => void;
}

export function ConversationDrawer({
  isOpen,
  language,
  entries,
  onClose,
  onClear,
  onSpeakText,
}: ConversationDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copy = UI_COPY[language];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-heading"
      onClick={onClose}
    >
      <aside
        className="animate-drawer-in w-full max-w-md h-full bg-surface-container border-l border-outline-variant flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-outline-variant flex items-center justify-between gap-4">
          <h2 id="history-heading" className="font-headline text-title-lg font-bold text-on-surface">
            {copy.historyTitle}
          </h2>
          <div className="flex items-center gap-2">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-on-surface-variant hover:text-primary-glow border border-outline-variant hover:border-primary transition-colors cursor-pointer"
              >
                {copy.clearHistory}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto kiosk-scroll px-6 py-5 flex flex-col gap-4">
          {entries.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant text-center py-12">
              {copy.idleStatus}
            </p>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className={`p-4 rounded-md border ${
                  entry.role === 'user'
                    ? 'bg-surface border-outline-variant ml-6'
                    : 'bg-surface-container-high border-primary/35 mr-4'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-medium text-on-surface-variant">
                    {entry.role === 'user'
                      ? language === 'hi'
                        ? 'Aapka Sawal'
                        : 'You'
                      : 'SRC Sahayak'}
                  </span>
                  {entry.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => onSpeakText(entry.text)}
                      aria-label={copy.listenAnswer}
                      className="inline-flex items-center gap-1 text-xs text-primary-glow hover:text-on-surface transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        volume_up
                      </span>
                      {copy.listenAnswer}
                    </button>
                  )}
                </div>
                <p className="font-body text-sm text-on-surface leading-relaxed">{entry.text}</p>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
