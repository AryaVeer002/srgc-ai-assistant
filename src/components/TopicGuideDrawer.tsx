import { useEffect } from 'react';
import {
  ADMISSION_STEPS,
  CONTACT_ITEMS,
  COURSE_GROUPS,
  PLACEMENT_HIGHLIGHTS,
  TOP_RECRUITERS,
  TOPIC_GUIDES,
  UI_COPY,
  type Language,
  type TopicId,
} from '../data/campusKnowledge';

interface TopicGuideDrawerProps {
  topic: TopicId | null;
  language: Language;
  isSpeaking: boolean;
  onClose: () => void;
  onAskQuestion: (question: string) => void;
  onSpeakSummary: (text: string) => void;
  onStopSpeaking: () => void;
}

export function TopicGuideDrawer({
  topic,
  language,
  isSpeaking,
  onClose,
  onAskQuestion,
  onSpeakSummary,
  onStopSpeaking,
}: TopicGuideDrawerProps) {
  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [topic, onClose]);

  if (!topic) return null;

  const guide = TOPIC_GUIDES[topic];
  const copy = UI_COPY[language];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topic-guide-heading"
      onClick={onClose}
    >
      <aside
        className="animate-drawer-in w-full max-w-lg h-full bg-surface-container border-l border-outline-variant flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-outline-variant flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-md bg-primary/15 border border-primary/40 flex items-center justify-center shrink-0 text-primary-glow">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                {guide.icon}
              </span>
            </div>
            <div className="min-w-0">
              <h2
                id="topic-guide-heading"
                className="font-headline text-title-lg font-bold text-on-surface leading-tight"
              >
                {guide.label[language]}
              </h2>
              <p className="font-body text-sm text-on-surface-variant mt-0.5 leading-snug">
                {guide.subtitle[language]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto kiosk-scroll px-6 py-5 flex flex-col gap-6">
          {/* Spoken Summary Card */}
          <div className="p-4 rounded-md bg-surface-container-high border border-outline-variant flex flex-col gap-3">
            <p className="font-body text-body-md text-on-surface leading-relaxed">
              {guide.summary[language]}
            </p>
            <div>
              <button
                type="button"
                onClick={() =>
                  isSpeaking ? onStopSpeaking() : onSpeakSummary(guide.summary[language])
                }
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary text-on-surface hover:bg-primary hover:text-on-primary text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isSpeaking ? 'stop' : 'volume_up'}
                </span>
                {isSpeaking ? copy.stopSpeaking : copy.listenAnswer}
              </button>
            </div>
          </div>

          {/* Structured Topic Details */}
          {topic === 'Courses' && (
            <div className="flex flex-col divide-y divide-outline-variant">
              {COURSE_GROUPS.map((group) => (
                <div key={group.school.en} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-2 mb-1.5">
                    <h3 className="font-headline text-title-md font-semibold text-on-surface">
                      {group.school[language]}
                    </h3>
                    <span className="text-xs font-mono text-on-surface-variant whitespace-nowrap tabular-nums">
                      {group.duration}
                    </span>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {group.programs.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}

          {topic === 'Admissions' && (
            <div className="flex flex-col divide-y divide-outline-variant">
              {ADMISSION_STEPS.map((item) => (
                <div key={item.step} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <span className="font-mono text-sm font-medium text-primary-glow tabular-nums shrink-0 pt-0.5">
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-headline text-title-md font-semibold text-on-surface leading-snug">
                      {item.title[language]}
                    </h3>
                    <p className="font-body text-sm text-on-surface-variant mt-1 leading-relaxed">
                      {item.detail[language]}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {topic === 'Placements' && (
            <div className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-outline-variant pb-5">
                {PLACEMENT_HIGHLIGHTS.map((item) => (
                  <div key={item.label.en} className="flex flex-col gap-1">
                    <span className="font-headline text-xl font-bold text-primary-glow tabular-nums">
                      {item.value}
                    </span>
                    <span className="font-body text-xs text-on-surface-variant">
                      {item.label[language]}
                    </span>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="font-headline text-title-md font-semibold text-on-surface mb-2">
                  {language === 'hi' ? 'Pramukh Recruiters' : 'Key Recruiters'}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                  {TOP_RECRUITERS.join(' · ')}
                </p>
              </div>
            </div>
          )}

          {topic === 'Contact' && (
            <div className="flex flex-col divide-y divide-outline-variant">
              {CONTACT_ITEMS.map((item) => (
                <div key={item.label.en} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5">
                  <span
                    className="material-symbols-outlined text-[20px] text-primary-glow shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-body text-xs text-on-surface-variant">
                      {item.label[language]}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="font-body text-body-md text-on-surface hover:text-primary-glow underline-offset-4 hover:underline transition-colors"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="font-body text-body-md text-on-surface">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Suggested Follow-up Questions */}
          <div className="pt-4 border-t border-outline-variant">
            <h3 className="font-headline text-sm font-semibold text-on-surface-variant mb-3">
              {copy.askMore}
            </h3>
            <div className="flex flex-col gap-2">
              {guide.suggestedQuestions[language].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskQuestion(q);
                  }}
                  className="w-full px-4 py-3 rounded-md bg-surface border border-outline-variant hover:border-primary text-left font-body text-sm text-on-surface flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span>{q}</span>
                  <span
                    className="material-symbols-outlined text-[18px] text-primary-glow shrink-0"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
