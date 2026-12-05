export const EXERCISES = [
  {
    id: "circle",
    card: 1,
    title: "熱身：雙手畫大圈",
    short: "雙手畫大圈",
    cue: "慢慢舉高雙手，向外畫個大圈，記得吸氣呼氣呀！",
    move: "circle",
  },
  {
    id: "curl",
    card: 2,
    title: "帶氧：雙手屈曲",
    short: "雙手屈曲",
    cue: "雙手慢慢屈埋嚟，再輕輕放低，練下手臂力！",
    move: "curl",
  },
  {
    id: "raise",
    card: 3,
    title: "帶氧：雙手向上舉",
    short: "雙手向上舉",
    cue: "坐直少少，雙手慢慢向上舉，去到舒服嘅位置就得。",
    move: "raise",
  },
  {
    id: "breath",
    card: 4,
    title: "緩和：雙手畫大圈＋深呼吸",
    short: "雙手畫大圈＋深呼吸",
    cue: "慢慢舉手吸大啖氣，再由兩邊放下呼氣放鬆。",
    move: "breath",
  },
];

export const PHASES = {
  circle: [
    { key: "ready", text: "坐穩先，準備畫大圈", ms: 1600 },
    { key: "up", text: "慢慢舉高雙手", ms: 1800 },
    { key: "out", text: "向外畫個大圈", ms: 1800 },
    { key: "down", text: "慢慢放低，記得呼氣", ms: 1700, rep: true },
  ],
  curl: [
    { key: "ready", text: "雙手垂低，準備屈曲", ms: 1400 },
    { key: "up", text: "慢慢屈埋嚟，靠近膊頭", ms: 1800 },
    { key: "down", text: "輕輕放低", ms: 1700, rep: true },
  ],
  raise: [
    { key: "ready", text: "坐直，挺胸收腹", ms: 1400 },
    { key: "up", text: "雙手盡量向上舉高", ms: 2000 },
    { key: "down", text: "慢慢放返落嚟", ms: 1700, rep: true },
  ],
  breath: [
    { key: "ready", text: "放鬆膊頭，準備深呼吸", ms: 1800 },
    { key: "up", text: "慢慢舉手，吸大啖氣", ms: 2600 },
    { key: "out", text: "由兩邊打開", ms: 1800 },
    { key: "down", text: "慢慢放下，呼氣放鬆", ms: 2400, rep: true },
  ],
};

export const CHATS = [
  {
    label: "好呀，一齊做操",
    reply: "好呀！我哋慢慢嚟，坐穩張冇轆嘅凳先。準備好就撳「一齊做坐式操」，我陪住你做。",
  },
  {
    label: "今日有啲攰",
    reply: "攰就歇一歇，唔使勉強呀。飲啖暖水，慢慢吸氣呼氣，我喺度陪住你。",
  },
  {
    label: "講啲開心嘢",
    reply: "講你知，熊貓最鍾意晒太陽同飲茶。你今日肯郁下已經好叻，身子會多謝你㗎！",
  },
  {
    label: "今日要注意啲咩",
    reply: "今日記住三樣：坐穩張凳、量力而為、覺得唔舒服就即刻停。做完記得多飲開水呀。",
  },
];

export const PRAISES = ["偵測到一次喇，繼續慢慢做。", "呢次都做到，記得自然呼吸。", "三次完成喇，辛苦晒。", "做到喇，舒服先緊要。"];

export const CARE = {
  water: {
    label: "提我飲水（30 分鐘）",
    ms: 30 * 60 * 1000,
    confirm: "好呀，三十分鐘後我提你飲暖水。",
    title: "飲啖暖水啦",
    text: "老友記，歇一歇，適量飲啖水啦。慢慢飲，唔使急；如果醫護有飲水指示，就跟返佢哋講嘅。",
  },
  move: {
    label: "起身郁下（45 分鐘）",
    ms: 45 * 60 * 1000,
    confirm: "好呀，四十五分鐘後我提你起身郁下。",
    title: "起身郁下啦",
    text: "坐咗一陣喇，想郁下就慢慢嚟。如果起身方便又穩陣，可以活動下；唔方便就坐住輕輕郁下膊頭。唔舒服就先休息。",
  },
  demo: {
    label: "即刻試聽（10 秒 Demo）",
    ms: 10 * 1000,
    confirm: "好，十秒後我示範點樣提你。",
    title: "關懷提示示範",
    text: "老友記，呢個係關懷提示示範。記得定時飲暖水，同埋起身郁下呀。",
  },
};

export const GREETING =
  "老友記，我係港仔熊貓。今日我哋坐定定，慢慢郁下膊頭同雙手，好輕鬆㗎。";

export const SAFETY = [
  "用一張穩固、冇轆嘅凳，雙腳踏實地面，坐穩先開始。",
  "量力而為，做到幾多得幾多，唔使同人比。",
  "如果暈、痛或者唔舒服，即刻停低休息。",
  "做完記得飲足夠開水。",
];
