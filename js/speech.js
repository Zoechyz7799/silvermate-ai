let token = 0;
let voiceAttempt = 0;
let enabled = true;
let voicesHooked = false;
let voicesKnown = false;
let voiceList = [];
try { enabled = localStorage.getItem("silvermate-voice") !== "off"; } catch { /* Preferences are optional. */ }

const NO_CANTONESE = "呢部機未裝廣東話語音包，已自動切換為大字字幕＋柔和提示音模式";

function scoreVoice(voice) {
  const lang = voice.lang.toLowerCase();
  const blob = `${lang} ${voice.name}`.toLowerCase();
  if (blob.includes("sin-ji") || blob.includes("sinji") || blob.includes("sin ji")) return 100;
  if (lang === "zh-hk" || lang === "yue-hk") return 90;
  if (lang.startsWith("zh-hk") || lang.includes("yue")) return 80;
  if (blob.includes("cantonese") || blob.includes("粵") || blob.includes("hong kong")) return 70;
  return 0;
}

function refreshVoices() {
  if (!window.speechSynthesis) return [];
  const latest = window.speechSynthesis.getVoices();
  if (latest.length) {
    voiceList = latest;
    voicesKnown = true;
  }
  return voiceList;
}

export function pickVoice() {
  return refreshVoices().filter((voice) => scoreVoice(voice) > 0).sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
}

export function voiceLabel() {
  if (!enabled) return "語音已關 · 文字照常顯示";
  if (!window.speechSynthesis) return "呢個瀏覽器未支援語音 · 文字照常顯示";
  refreshVoices();
  if (!voiceList.length) return "語音：優先廣東話 zh-HK · 撳一下就會再搵聲線";
  const voice = pickVoice();
  return voice ? `粵語聲線：${voice.name} · 柔和慢速` : NO_CANTONESE;
}

function signal(state) { window.dispatchEvent(new CustomEvent("silvermate-speech", { detail: { state } })); }
export function isSpeechEnabled() { return enabled; }
export function setSpeechEnabled(value) {
  enabled = Boolean(value);
  try { localStorage.setItem("silvermate-voice", enabled ? "on" : "off"); } catch { /* No persistence available. */ }
  if (!enabled) stopSpeak();
}

function speakNow(text, voice) {
  stopSpeak();
  const currentToken = token;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "zh-HK";
  utter.rate = 0.85;
  utter.pitch = 1;
  utter.voice = voice;
  utter.onstart = () => { if (currentToken === token) signal("speaking"); };
  utter.onend = () => { if (currentToken === token) signal("idle"); };
  utter.onerror = () => { if (currentToken === token) signal("idle"); };
  window.speechSynthesis.resume();
  window.speechSynthesis.speak(utter);
  return true;
}

export function speak(text) {
  if (!text || !enabled || !window.speechSynthesis) return false;
  refreshVoices();
  const voice = pickVoice();
  if (voice) return speakNow(text, voice);
  if (voicesKnown) {
    signal("unavailable");
    return false;
  }
  const attempt = ++voiceAttempt;
  let settled = false;
  const finish = () => {
    window.speechSynthesis?.removeEventListener("voiceschanged", finish);
    if (settled || attempt !== voiceAttempt) return;
    settled = true;
    voicesKnown = true;
    refreshVoices();
    const ready = pickVoice();
    if (!ready) {
      signal("unavailable");
      window.dispatchEvent(new CustomEvent("silvermate-voices"));
      return;
    }
    speakNow(text, ready);
  };
  window.speechSynthesis.addEventListener("voiceschanged", finish);
  window.setTimeout(finish, 1200);
  return "pending";
}

export function stopSpeak() { token += 1; voiceAttempt += 1; window.speechSynthesis?.cancel(); signal("idle"); }
export function loadVoices() {
  if (!window.speechSynthesis) return;
  refreshVoices();
  if (voicesHooked) return;
  voicesHooked = true;
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    refreshVoices();
    window.dispatchEvent(new CustomEvent("silvermate-voices"));
  });
}
