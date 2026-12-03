export function speakEnglish(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  window.speechSynthesis.speak(utterance);
  return true;
}

export const recognitionType = () => typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null;

export function dictateEnglish({ onText, onEnd, onError }) {
  const Recognition = recognitionType();
  if (!Recognition) return null;
  const recognition = new Recognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.onresult = event => onText(Array.from(event.results).map(r => r[0].transcript).join(' ').trim());
  recognition.onerror = event => onError(event.error);
  recognition.onend = onEnd;
  recognition.start();
  return recognition;
}
