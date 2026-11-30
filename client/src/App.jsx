import { useCallback, useEffect, useRef, useState } from 'react';
import DemoBar from './components/DemoBar';
import FollowUpCard from './components/FollowUpCard';
import GuidanceModal from './components/GuidanceModal';
import Header from './components/Header';
import ProfileCard from './components/ProfileCard';
import SchemeList from './components/SchemeList';
import VoicePanel from './components/VoicePanel';
import { getStrings } from './utils/i18n';
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from './utils/speech';

const SAVED_STORAGE_KEY = 'sc_saved_schemes_v1';

function loadSavedSchemes() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [language, setLanguage] = useState('en');
  const [aiMode, setAiMode] = useState('local-rules');
  const [demoScenarios, setDemoScenarios] = useState([]);
  const [activeDemoTitle, setActiveDemoTitle] = useState('');

  const [voiceState, setVoiceState] = useState('idle'); // 'idle' | 'listening' | 'processing' | 'speaking'
  const [transcript, setTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [muted, setMuted] = useState(false);
  const [lastSpokenText, setLastSpokenText] = useState('');

  const [profile, setProfile] = useState({});
  const [confirmFields, setConfirmFields] = useState([]);
  const [skippedFields, setSkippedFields] = useState([]);
  const [nextQuestion, setNextQuestion] = useState(null);
  const [matchedSchemes, setMatchedSchemes] = useState([]);
  const [excludedCount, setExcludedCount] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);

  const [savedSchemes, setSavedSchemes] = useState(loadSavedSchemes);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [guideScheme, setGuideScheme] = useState(null);

  const recognizerRef = useRef(null);
  const speechSupported = isSpeechRecognitionSupported();
  const strings = getStrings(language);

  useEffect(() => {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedSchemes));
  }, [savedSchemes]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => {
        if (data?.aiMode) setAiMode(data.aiMode);
      })
      .catch(() => {});

    fetch('/api/demo-scenarios')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setDemoScenarios(data);
      })
      .catch(() => {});
  }, []);

  const speak = useCallback(
    (text, langOverride) => {
      if (!text) return;
      setLastSpokenText(text);
      if (muted) return;
      speakText(text, langOverride || language, {
        onStart: () => setVoiceState('speaking'),
        onEnd: () => setVoiceState((prev) => (prev === 'speaking' ? 'idle' : prev)),
      });
    },
    [language, muted]
  );

  const runAnalysis = useCallback(
    async ({
      message = '',
      lang = language,
      currentProfile = profile,
      currentSkipped = skippedFields,
      autoSpeak = true,
    }) => {
      setVoiceState('processing');
      setSpeechError('');
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message,
            language: lang,
            currentProfile,
            skippedFields: currentSkipped,
          }),
        });
        if (!res.ok) throw new Error('Failed to analyze eligibility');
        const data = await res.json();

        setProfile(data.updatedProfile || {});
        setConfirmFields(data.confirmFields || []);
        setNextQuestion(data.nextQuestion || null);
        setMatchedSchemes(data.matchedSchemes || []);
        setExcludedCount(data.excludedCount || 0);
        if (data.aiMode) setAiMode(data.aiMode);
        setHasSearched(true);
        setShowSavedOnly(false);
        setVoiceState('idle');

        if (autoSpeak) {
          if (data.nextQuestion?.question) {
            speak(data.nextQuestion.question, lang);
          } else if (data.matchedSchemes?.length > 0) {
            const top = data.matchedSchemes[0];
            speak(
              `Found ${data.matchedSchemes.length} potential schemes. Top match: ${top.name}. ${top.benefits}`,
              lang
            );
          }
        }
      } catch {
        setVoiceState('idle');
        setSpeechError('Could not reach the eligibility server. Please try again.');
      }
    },
    [language, profile, skippedFields, speak]
  );

  const handleSelectLanguage = (newLang) => {
    setLanguage(newLang);
    const nextStrings = getStrings(newLang);
    speak(nextStrings.welcome, newLang);
  };

  const handleToggleMic = () => {
    if (voiceState === 'listening') {
      recognizerRef.current?.stop();
      setVoiceState('idle');
      return;
    }

    stopSpeaking();
    setSpeechError('');

    const recognizer = createSpeechRecognizer(language, {
      onInterim: (text) => setTranscript(text),
      onFinal: (text) => setTranscript(text),
      onError: () => {
        setVoiceState('idle');
        setSpeechError(strings.speechError);
      },
      onEnd: () => {
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });

    recognizerRef.current = recognizer;
    setVoiceState('listening');
    recognizer.start();
  };

  const handleSendTranscript = (text) => {
    setActiveDemoTitle('');
    runAnalysis({ message: text });
    setTranscript('');
  };

  const handleSelectDemo = (scenario) => {
    stopSpeaking();
    const localizedMessage = scenario.messages?.[language] || scenario.message;
    setActiveDemoTitle(scenario.title);
    setTranscript(localizedMessage);
    setSkippedFields([]);
    runAnalysis({
      message: localizedMessage,
      lang: language,
      currentProfile: {},
      currentSkipped: [],
    });
  };

  const handleUpdateProfileField = (key, value) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
    runAnalysis({ message: '', currentProfile: updated, autoSpeak: false });
  };

  const handleClearProfileField = (key) => {
    const updated = { ...profile };
    delete updated[key];
    if (key === 'occupation' && updated.isStudent) {
      delete updated.isStudent;
    }
    setProfile(updated);
    runAnalysis({ message: '', currentProfile: updated, autoSpeak: false });
  };

  const handleSkipQuestion = (field) => {
    const nextSkipped = [...new Set([...skippedFields, field])];
    setSkippedFields(nextSkipped);
    runAnalysis({ message: '', currentSkipped: nextSkipped });
  };

  const handleToggleSave = (scheme) => {
    setSavedSchemes((prev) => {
      const exists = prev.some((s) => s.id === scheme.id);
      if (exists) return prev.filter((s) => s.id !== scheme.id);
      return [...prev, scheme];
    });
  };

  const handleReset = () => {
    stopSpeaking();
    recognizerRef.current?.stop();
    setVoiceState('idle');
    setTranscript('');
    setSpeechError('');
    setActiveDemoTitle('');
    setProfile({});
    setConfirmFields([]);
    setSkippedFields([]);
    setNextQuestion(null);
    setMatchedSchemes([]);
    setExcludedCount(0);
    setHasSearched(false);
    setShowSavedOnly(false);
  };

  const handleToggleMute = () => {
    if (!muted) stopSpeaking();
    setMuted((prev) => !prev);
  };

  const displayedSchemes = showSavedOnly ? savedSchemes : matchedSchemes;
  const savedIds = savedSchemes.map((s) => s.id);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header
        language={language}
        onSelectLanguage={handleSelectLanguage}
        strings={strings}
        aiMode={aiMode}
        savedCount={savedSchemes.length}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => setShowSavedOnly((prev) => !prev)}
        muted={muted}
        onToggleMute={handleToggleMute}
        onReset={handleReset}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          {/* Left Column on Desktop (sticky): Voice Input, Compact Demos, Extracted Profile */}
          <div className="contents lg:flex lg:flex-col lg:gap-4 lg:col-span-5 lg:sticky lg:top-4">
            <div className="order-2 lg:order-1">
              <VoicePanel
                strings={strings}
                voiceState={voiceState}
                speechSupported={speechSupported}
                speechError={speechError}
                transcript={transcript}
                onTranscriptChange={setTranscript}
                onToggleMic={handleToggleMic}
                onSend={handleSendTranscript}
                onSpeakLast={() => speak(lastSpokenText || strings.welcome)}
                lastSpokenText={lastSpokenText}
              />
            </div>

            <div className="order-1 lg:order-2">
              <DemoBar
                scenarios={demoScenarios}
                language={language}
                activeDemoTitle={activeDemoTitle}
                onSelectDemo={handleSelectDemo}
                isProcessing={voiceState === 'processing'}
              />
            </div>

            <div className="order-4 lg:order-3">
              <ProfileCard
                profile={profile}
                confirmFields={confirmFields}
                onUpdateField={handleUpdateProfileField}
                onClearField={handleClearProfileField}
              />
            </div>
          </div>

          {/* Right Column on Desktop: Follow-Up Card + Matched Scheme Cards */}
          <div className="contents lg:flex lg:flex-col lg:gap-4 lg:col-span-7">
            <div className="order-3 lg:order-1">
              <FollowUpCard
                nextQuestion={nextQuestion}
                strings={strings}
                isProcessing={voiceState === 'processing'}
                speechSupported={speechSupported}
                onAnswer={(ans) => runAnalysis({ message: ans })}
                onSkip={handleSkipQuestion}
                onTriggerMic={handleToggleMic}
              />
            </div>

            <div className="order-5 lg:order-2">
              <SchemeList
                schemes={displayedSchemes}
                hasSearched={hasSearched}
                excludedCount={excludedCount}
                showSavedOnly={showSavedOnly}
                savedIds={savedIds}
                strings={strings}
                onToggleSave={handleToggleSave}
                onSpeakScheme={(scheme) =>
                  speak(
                    `${scheme.name}. ${scheme.benefits} ${
                      scheme.matchedConditions?.length
                        ? `Matches: ${scheme.matchedConditions.map((c) => c.label).join(', ')}.`
                        : ''
                    }`
                  )
                }
                onOpenGuide={(scheme) => setGuideScheme(scheme)}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-slate-600">
        {strings.trustNotice}
      </footer>

      <GuidanceModal
        scheme={guideScheme}
        strings={strings}
        onClose={() => setGuideScheme(null)}
        onSpeakSteps={(scheme) =>
          speak(
            `${scheme.name}. Steps to apply: ${scheme.applicationSteps
              .map((s, i) => `Step ${i + 1}: ${s}`)
              .join(' ')}`
          )
        }
      />
    </div>
  );
}
