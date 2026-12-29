import { useCallback, useRef, useState } from 'react';
import { CampusBackground } from './components/CampusBackground';
import { ConversationDrawer, type ConversationEntry } from './components/ConversationDrawer';
import { KioskControls } from './components/KioskControls';
import { KioskHeader } from './components/KioskHeader';
import { RobotAvatar, type AssistantMode } from './components/RobotAvatar';
import { TopicGuideDrawer } from './components/TopicGuideDrawer';
import {
  matchLocalCampusGuide,
  TOPIC_GUIDES,
  UI_COPY,
  type Language,
  type TopicId,
} from './data/campusKnowledge';
import { useSpeech } from './hooks/useSpeech';

export default function App() {
  const [language, setLanguage] = useState<Language>('hi');
  const [isMuted, setIsMuted] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [statusText, setStatusText] = useState<string>(UI_COPY.hi.idleStatus);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTopic, setActiveTopic] = useState<TopicId | null>(null);
  const [drawerTopic, setDrawerTopic] = useState<TopicId | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [history, setHistory] = useState<ConversationEntry[]>([]);

  const historyRef = useRef<ConversationEntry[]>(history);
  historyRef.current = history;

  const speechErrorHandler = useCallback(
    (code: 'not-supported' | 'not-allowed' | 'no-speech' | 'generic') => {
      const copy = UI_COPY[language];
      if (code === 'not-supported') {
        setErrorMessage(copy.noSpeechSupport);
      } else if (code === 'not-allowed') {
        setErrorMessage(copy.micDenied);
      } else if (code === 'no-speech') {
        setStatusText(copy.idleStatus);
      } else {
        setErrorMessage(
          language === 'hi'
            ? 'Voice input mein samasya aayi. Kripya dobara koshish karein ya type karein.'
            : 'Could not capture audio. Please try again or type your question.'
        );
      }
    },
    [language]
  );

  const askAssistantRef = useRef<(question: string) => void>(() => {});

  const {
    isListening,
    isSpeaking,
    speechBeat,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useSpeech({
    language,
    isMuted,
    onInterimTranscript: (transcript) => {
      setErrorMessage(null);
      setLastQuestion(null);
      setStatusText(`"${transcript}"`);
    },
    onFinalTranscript: (transcript) => {
      askAssistantRef.current(transcript);
    },
    onError: speechErrorHandler,
  });

  const askAssistant = useCallback(
    async (rawQuestion: string) => {
      const question = rawQuestion.trim();
      if (!question) return;

      stopSpeaking();
      setActiveTopic(null);
      setErrorMessage(null);
      setLastQuestion(question);
      setStatusText(UI_COPY[language].thinkingStatus);
      setIsThinking(true);

      const priorHistory = historyRef.current.slice(-6).map((item) => ({
        role: item.role,
        text: item.text,
      }));

      const userEntry: ConversationEntry = {
        id: `${Date.now()}-u`,
        role: 'user',
        text: question,
      };
      setHistory((prev) => [...prev, userEntry]);

      try {
        const res = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question,
            language,
            history: priorHistory,
          }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          answer?: string;
          error?: string;
          code?: string;
        };

        if (!res.ok || !data.answer) {
          if (data.code === 'API_KEY_MISSING') {
            const guideMatch = matchLocalCampusGuide(question, language);
            if (guideMatch) {
              const guideEntry: ConversationEntry = {
                id: `${Date.now()}-a`,
                role: 'assistant',
                text: guideMatch.answer,
              };
              setHistory((prev) => [...prev, guideEntry]);
              setActiveTopic(guideMatch.topic ?? null);
              setStatusText(guideMatch.answer);
              speak(guideMatch.answer);
              return;
            }

            setErrorMessage(null);
            setStatusText(
              language === 'hi'
                ? 'Is sawal ki poori jaankari ke liye neeche diye gaye Courses, Admissions, Placements ya Contact button dabayein, ya +91-131-2620400 par call karein.'
                : 'Try tapping Courses, Admissions, Placements, or Contact below for campus details, or call +91-131-2620400.'
            );
            return;
          }

          const msg =
            data.error ||
            (language === 'hi'
              ? 'Abhi uttar nahi mil saka. Kripya dobara koshish karein.'
              : 'Unable to fetch an answer right now. Please try again.');
          setErrorMessage(msg);
          setStatusText(UI_COPY[language].idleStatus);
          return;
        }

        const assistantEntry: ConversationEntry = {
          id: `${Date.now()}-a`,
          role: 'assistant',
          text: data.answer,
        };
        setHistory((prev) => [...prev, assistantEntry]);
        setStatusText(data.answer);
        speak(data.answer);
      } catch {
        setErrorMessage(
          language === 'hi'
            ? 'Network ki samasya ke kaaran sampark nahi ho saka. Kripya dobara koshish karein.'
            : 'Unable to connect to the campus assistant right now. Please try again.'
        );
        setStatusText(UI_COPY[language].idleStatus);
      } finally {
        setIsThinking(false);
      }
    },
    [language, speak, stopSpeaking]
  );

  askAssistantRef.current = askAssistant;

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    setErrorMessage(null);
    stopListening();
    stopSpeaking();
    if (activeTopic) {
      setStatusText(TOPIC_GUIDES[activeTopic].summary[nextLang]);
    } else if (!lastQuestion) {
      setStatusText(UI_COPY[nextLang].idleStatus);
    }
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) stopSpeaking();
      return next;
    });
  };

  const handleToggleMic = () => {
    setErrorMessage(null);
    if (isListening) {
      stopListening();
      setStatusText(lastQuestion ? statusText : UI_COPY[language].idleStatus);
    } else {
      setActiveTopic(null);
      setStatusText(UI_COPY[language].listeningStatus);
      startListening();
    }
  };

  const handleSelectTopic = (topic: TopicId) => {
    setErrorMessage(null);
    stopListening();
    const summary = TOPIC_GUIDES[topic].summary[language];
    setActiveTopic(topic);
    setLastQuestion(null);
    setStatusText(summary);
    setDrawerTopic(topic);
    speak(summary);
  };

  const handleResetHome = () => {
    stopListening();
    stopSpeaking();
    setErrorMessage(null);
    setActiveTopic(null);
    setDrawerTopic(null);
    setIsHistoryOpen(false);
    setLastQuestion(null);
    setStatusText(UI_COPY[language].idleStatus);
  };

  const handleAvatarClick = useCallback(() => {
    setErrorMessage(null);
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    if (isListening) {
      stopListening();
      return;
    }
    const textToSpeak =
      statusText.trim() ||
      (language === 'hi'
        ? 'Namaste! Main aapki college sahayak hun. Shri Ram Group of Colleges ke baare mein mujhse kuch bhi puchiye — courses, admissions, placements ya campus jaankari.'
        : 'Hello! I am your college assistant. Ask me anything about Shri Ram Group of Colleges — courses, admissions, placements, or campus information.');

    if (isMuted) {
      setIsMuted(false);
    }
    speak(textToSpeak, { force: true });
  }, [isSpeaking, isListening, isMuted, language, statusText, speak, stopSpeaking, stopListening]);

  const copy = UI_COPY[language];
  const assistantMode: AssistantMode = isListening
    ? 'listening'
    : isThinking
      ? 'thinking'
      : isSpeaking
        ? 'speaking'
        : 'idle';

  const canReplayCurrent =
    !isListening &&
    !isThinking &&
    !errorMessage &&
    (activeTopic !== null || lastQuestion !== null);

  return (
    <div className="relative h-dvh max-h-dvh w-full overflow-hidden flex flex-col justify-between bg-surface text-on-surface">
      <CampusBackground />

      <KioskHeader
        language={language}
        isMuted={isMuted}
        historyCount={history.filter((h) => h.role === 'user').length}
        onLanguageChange={handleLanguageChange}
        onToggleMute={handleToggleMute}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onResetHome={handleResetHome}
      />

      {/* Main Center Stage: Enlarged Speakable Ambassador Avatar + Greeting */}
      <main className="relative z-10 flex-1 min-h-0 w-full flex flex-col items-center justify-between px-4 sm:px-7 pt-0.5 pb-1.5 gap-1 overflow-hidden">
        <RobotAvatar
          mode={assistantMode}
          language={language}
          speechBeat={speechBeat}
          onAvatarClick={handleAvatarClick}
        />

        {/* Below the Portrait: Greeting Text + Live Status / Answer */}
        <div className="relative z-20 flex flex-col items-center gap-1 max-w-2xl text-center shrink-0">
          <h1 className="font-headline text-[18px] leading-[24px] sm:text-[clamp(1.25rem,2.7vh,1.8rem)] sm:leading-[1.2] font-bold text-on-surface text-balance">
            {copy.greeting}
          </h1>

          {lastQuestion && !isListening && (
            <p className="font-body text-xs text-primary-glow/90 max-w-xl truncate">
              “{lastQuestion}”
            </p>
          )}

          {errorMessage ? (
            <p
              role="alert"
              className="animate-slide-up font-body text-xs sm:text-sm text-primary-glow max-w-xl leading-snug"
            >
              {errorMessage}
            </p>
          ) : statusText ? (
            <p
              aria-live="polite"
              className="font-body text-xs sm:text-[clamp(0.84rem,1.65vh,0.98rem)] text-on-surface-variant/90 text-pretty max-w-xl leading-snug max-h-[3.6em] overflow-y-auto kiosk-scroll px-1"
            >
              {statusText}
            </p>
          ) : null}

          {/* Contextual inline actions right below live answer */}
          {(canReplayCurrent || activeTopic) && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
              {canReplayCurrent && (
                <button
                  type="button"
                  onClick={() => (isSpeaking ? stopSpeaking() : speak(statusText))}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-on-surface-variant hover:text-primary-glow transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full px-2 py-0.5"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {isSpeaking ? 'stop' : 'volume_up'}
                  </span>
                  {isSpeaking ? copy.stopSpeaking : copy.listenAnswer}
                </button>
              )}

              {activeTopic && (
                <button
                  type="button"
                  onClick={() => setDrawerTopic(activeTopic)}
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-primary-glow hover:text-on-surface underline underline-offset-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full px-2 py-0.5"
                >
                  {copy.viewGuide}
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      <KioskControls
        language={language}
        isListening={isListening}
        isThinking={isThinking}
        activeTopic={activeTopic}
        onToggleMic={handleToggleMic}
        onSubmitQuestion={askAssistant}
        onSelectTopic={handleSelectTopic}
      />

      <TopicGuideDrawer
        topic={drawerTopic}
        language={language}
        isSpeaking={isSpeaking}
        onClose={() => setDrawerTopic(null)}
        onAskQuestion={askAssistant}
        onSpeakSummary={speak}
        onStopSpeaking={stopSpeaking}
      />

      <ConversationDrawer
        isOpen={isHistoryOpen}
        language={language}
        entries={history}
        onClose={() => setIsHistoryOpen(false)}
        onClear={() => setHistory([])}
        onSpeakText={speak}
      />
    </div>
  );
}
