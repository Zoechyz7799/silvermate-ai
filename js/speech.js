let token = 0;

function scoreVoice(voice) {
  const blob = `${voice.lang} ${voice.name}`.toLowerCase();
  if (blob.includes("sin-ji") || blob.includes("sinji") || blob.includes("sin ji")) return 100;
  if (voice.lang.toLowerCase() === "zh-hk" || voice.lang.toLowerCase() === "yue-hk") return 90;
  if (voice.lang.toLowerCase().startsWith("zh-hk") || voice.lang.toLowerCase().includes("yue")) return 80;
  if (blob.includes("hong kong") || blob.includes("cantonese") || blob.includes("粵")) return 70;
  return 0;
}

export function pickVoice() {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  let best = null;
  let bestScore = 0;
  for (const voice of voices) {
    const score = scoreVoice(voice);
    if (score > bestScore) {
      best = voice;
      bestScore = score;
    }
  }
  return bestScore > 0 ? best : null;
}

export function voiceLabel() {
  const voice = pickVoice();
  if (!voice) return "語音：優先廣東話 zh-HK（未搵到聲線都會照讀）";
  return `語音：${voice.name}（${voice.lang}）`;
}

export function speak(text) {
  if (!text || !window.speechSynthesis) return;
  token += 1;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "zh-HK";
  utter.rate = 0.85;
  const voice = pickVoice();
  if (voice) utter.voice = voice;
  window.speechSynthesis.resume();
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
}

export function stopSpeak() {
  token += 1;
  window.speechSynthesis?.cancel();
}

export function loadVoices() {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    window.speechSynthesis.getVoices();
  });
}
