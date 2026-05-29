'use client';

let currentUtterance = null;

export function speakText(text, onEnd) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  // Stop any current speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.85;
  utterance.pitch = 1.1;
  utterance.volume = 1;

  // Try to get a female Hindi voice
  const voices = window.speechSynthesis.getVoices();
  const hindiVoice = voices.find(
    (v) => v.lang === 'hi-IN' && v.name.toLowerCase().includes('female')
  ) || voices.find((v) => v.lang === 'hi-IN') || voices.find((v) => v.lang.startsWith('hi'));

  if (hindiVoice) utterance.voice = hindiVoice;

  if (onEnd) utterance.onend = onEnd;
  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeaking() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false;
  return window.speechSynthesis.speaking;
}

export function startVoiceInput(onResult, onError, onStart) {
  if (typeof window === 'undefined') return null;

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError('आपके फोन में voice recognition उपलब्ध नहीं है। कृपया टाइप करें।');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'hi-IN';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    if (onStart) onStart();
  };

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .map((r) => r[0].transcript)
      .join('');
    onResult(transcript, event.results[event.results.length - 1].isFinal);
  };

  recognition.onerror = (event) => {
    let msg = 'माइक में कोई समस्या आई।';
    if (event.error === 'no-speech') msg = 'कोई आवाज़ नहीं आई। फिर से बोलें।';
    if (event.error === 'not-allowed') msg = 'माइक की अनुमति नहीं दी। Settings में जाकर माइक allow करें।';
    if (event.error === 'network') msg = 'इंटरनेट की समस्या है। WiFi या डेटा जांचें।';
    onError(msg);
  };

  recognition.start();
  return recognition;
}

export function buildDiagnosisText(diagnosis, animalType, animalAge) {
  if (!diagnosis) return '';
  return `पशु चिकित्सक AI की रिपोर्ट।
पशु: ${animalType || ''}, उम्र: ${animalAge || ''}।

संभावित बीमारी: ${diagnosis.disease}

तुरंत करें: ${(diagnosis.immediate || []).join(', ')}

दवाई: ${(diagnosis.medicine || []).join(', ')}

डॉक्टर को कब दिखाएं: ${(diagnosis.warning || []).join(', ')}

परहेज़: ${(diagnosis.avoid || []).join(', ')}

देखभाल के टिप्स: ${(diagnosis.care || []).join(', ')}`;
}
