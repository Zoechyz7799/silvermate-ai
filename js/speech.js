let token = 0;
let enabled = true;
try { enabled = localStorage.getItem("silvermate-voice") !== "off"; } catch { /* Preferences are optional. */ }

function scoreVoice(voice) {
  const lang = voice.lang.toLowerCase();
  const blob = `${lang} ${voice.name}`.toLowerCase();
  if (blob.includes("sin-ji") || blob.includes("sinji") || blob.includes("sin ji")) return 100;
  if (lang === "zh-hk" || lang === "yue-hk") return 90;
  if (lang.startsWith("zh-hk") || lang.includes("yue")) return 80;
  if (blob.includes("cantonese") || blob.includes("粵")) return 70;
  return 0;
}

export function pickVoice() {
  if (!window.speechSynthesis) return null;
  return window.speechSynthesis.getVoices().filter((voice) => scoreVoice(voice) > 0).sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
}

export function voiceLabel() {
  if (!enabled) return "語音已關 · 文字照常顯示";
  if (!window.speechSynthesis) return "呢個瀏覽器未支援語音 · 文字照常顯示";
  const voice = pickVoice();
  return voice ? `粵語聲線：${voice.name} · 柔和慢速` : "未搵到粵語聲線 · 暫時只顯示文字，唔會用普通話代替";
}

function signal(state) { window.dispatchEvent(new CustomEvent("silvermate-speech", { detail: { state } })); }
export function isSpeechEnabled() { return enabled; }
export function setSpeechEnabled(value) {
  enabled = Boolean(value);
  try { localStorage.setItem("silvermate-voice", enabled ? "on" : "off"); } catch { /* No persistence available. */ }
  if (!enabled) stopSpeak();
}

export function speak(text) {
  if (!text || !enabled || !window.speechSynthesis) return false;
  const voice = pickVoice();
  if (!voice) { signal("unavailable"); return false; }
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

export function stopSpeak() { token += 1; window.speechSynthesis?.cancel(); signal("idle"); }
export function loadVoices() { window.speechSynthesis?.getVoices(); }
