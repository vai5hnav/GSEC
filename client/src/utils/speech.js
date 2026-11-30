const LOCALE_MAP = {
  en: 'en-IN',
  ta: 'ta-IN',
  ml: 'ml-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

export function getBcp47Locale(langCode) {
  return LOCALE_MAP[langCode] || 'en-IN';
}

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
}

export function createSpeechRecognizer(langCode, { onInterim, onFinal, onError, onEnd } = {}) {
  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  if (!SpeechRecognition) {
    return {
      start: () => {
        onError?.('Speech recognition is not supported in this browser.');
      },
      stop: () => {},
    };
  }

  const recognition = new SpeechRecognition();
  recognition.lang = getBcp47Locale(langCode);
  recognition.interimResults = true;
  recognition.continuous = false;

  let finalTranscript = '';

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript || '';
      if (result.isFinal) {
        finalTranscript += (finalTranscript ? ' ' : '') + text.trim();
      } else {
        interim += text;
      }
    }
    if (interim) {
      onInterim?.(finalTranscript ? `${finalTranscript} ${interim}`.trim() : interim.trim());
    }
    if (finalTranscript) {
      onFinal?.(finalTranscript.trim());
    }
  };

  recognition.onerror = (event) => {
    onError?.(event.error || 'speech-error');
  };

  recognition.onend = () => {
    onEnd?.(finalTranscript.trim());
  };

  return {
    start: () => {
      finalTranscript = '';
      recognition.start();
    },
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
    },
  };
}

export function stopSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText(text, langCode, { onStart, onEnd } = {}) {
  if (!isSpeechSynthesisSupported() || !text) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();

  const locale = getBcp47Locale(langCode);
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = 0.96;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const exactMatch = voices.find((v) => v.lang.toLowerCase() === locale.toLowerCase());
    const prefixMatch = voices.find((v) =>
      v.lang.toLowerCase().startsWith(locale.split('-')[0].toLowerCase())
    );
    if (exactMatch || prefixMatch) {
      utterance.voice = exactMatch || prefixMatch;
    }
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}
