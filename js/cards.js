export const CARDS = [
  {
    id: 1,
    title: "飲茶一盅熊貓",
    need: "雙手畫大圈",
    tip: "飲茶一盅兩件，記得多叫杯暖水。慢慢嘆，唔使趕，坐定定都算休息。",
    scene: "tea",
  },
  {
    id: 2,
    title: "維港晨運熊貓",
    need: "雙手屈曲",
    tip: "朝早沿住維港行兩步最好。如果落雨，坐喺屋企郁下膊頭都得，一樣有益。",
    scene: "harbour",
  },
  {
    id: 3,
    title: "茶記歎茶熊貓",
    need: "雙手向上舉",
    tip: "茶記飲奶茶，記住唔好坐太耐。每隔一陣伸個懶腰，挺起心口，膊頭就鬆啲。",
    scene: "cafe",
  },
  {
    id: 4,
    title: "獅子山下・港仔大合照",
    need: "做齊四式",
    tip: "集齊四式，好似獅子山咁穩陣。每日慢慢做，飲夠開水，身子會輕鬆啲。",
    scene: "lion",
  },
];

function miniPanda(x, y, scale = 1) {
  return `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <ellipse cx="0" cy="-46" rx="16" ry="14" fill="#1D1D20" stroke="#1C1915" stroke-width="1.4"/>
      <ellipse cx="28" cy="-46" rx="16" ry="14" fill="#1D1D20" stroke="#1C1915" stroke-width="1.4"/>
      <ellipse cx="14" cy="-18" rx="26" ry="24" fill="#FFF9F0" stroke="#1C1915" stroke-width="1.6"/>
      <ellipse cx="4" cy="-18" rx="8.5" ry="9.5" fill="#1D1D20" transform="rotate(-10 4 -18)"/>
      <ellipse cx="24" cy="-18" rx="8.5" ry="9.5" fill="#1D1D20" transform="rotate(10 24 -18)"/>
      <circle cx="6" cy="-19" r="3.2" fill="#fff"/>
      <circle cx="22" cy="-19" r="3.2" fill="#fff"/>
      <circle cx="7" cy="-19" r="1.5" fill="#1B1B1B"/>
      <circle cx="21" cy="-19" r="1.5" fill="#1B1B1B"/>
      <ellipse cx="14" cy="-6" rx="4.2" ry="3" fill="#1B1B1B"/>
      <path d="M8 0 Q14 7 20 0 Q14 4 8 0 Z" fill="#1B1B1B"/>
      <ellipse cx="14" cy="2" rx="3.4" ry="2" fill="#D96F6B"/>
      <rect x="-8" y="8" width="44" height="36" rx="12" fill="#2F8557" stroke="#1C1915" stroke-width="1.6"/>
      <path d="M-6 12 Q14 20 34 12" fill="none" stroke="#F3E2C0" stroke-width="3"/>
      <g fill="#F7F1E4" stroke="#1C1915" stroke-width="1">
        <circle cx="14" cy="19" r="2.6"/><circle cx="14" cy="25" r="2.6"/><circle cx="14" cy="31" r="2.6"/>
      </g>
      <rect x="-9" y="30" width="46" height="4.5" fill="#D23B3B"/>
      <rect x="-9" y="34.5" width="46" height="3.5" fill="#F7F4EE"/>
      <rect x="-9" y="38" width="46" height="4.5" fill="#2C5FBF"/>
      <g fill="#F3E2C0" stroke="#1C1915" stroke-width="1">
        <rect x="-12" y="16" width="8" height="16" rx="3"/>
        <rect x="32" y="16" width="8" height="16" rx="3"/>
      </g>
    </g>`;
}

function sceneArt(card) {
  if (card.scene === "tea") {
    return `
      <rect width="320" height="180" fill="#F6D7B0"/>
      <rect y="120" width="320" height="60" fill="#C96B4A"/>
      <rect x="36" y="78" width="70" height="46" rx="8" fill="#F4EFE6" stroke="#1C1915" stroke-width="2"/>
      <path d="M106 96 h16 a10 10 0 0 1 0 20 h-16" fill="none" stroke="#1C1915" stroke-width="3"/>
      <ellipse cx="71" cy="86" rx="18" ry="6" fill="#7A9E6A"/>
      ${miniPanda(150, 78, 1.15)}
      <text x="20" y="36" fill="#6A2E24" font-size="22" font-family="PingFang HK, sans-serif">一盅兩件</text>`;
  }
  if (card.scene === "harbour") {
    return `
      <rect width="320" height="180" fill="#D7EEF6"/>
      <circle cx="250" cy="40" r="18" fill="#F6D56A" stroke="#1C1915" stroke-width="2"/>
      <path d="M0 110 H320 V180 H0 Z" fill="#7EB6D6"/>
      <path d="M20 110 Q70 78 120 110 Q170 142 220 110 Q270 78 320 110" fill="none" stroke="#F7F4EE" stroke-width="6"/>
      <path d="M40 150 H280" stroke="#F4E3C4" stroke-width="4"/>
      ${miniPanda(40, 86, 1.2)}`;
  }
  if (card.scene === "cafe") {
    return `
      <rect width="320" height="180" fill="#E7F2DF"/>
      <g fill="#F7F4EE" stroke="#B7D3AE">
        <rect x="0" y="0" width="40" height="40"/>
        <rect x="80" y="0" width="40" height="40"/>
        <rect x="160" y="0" width="40" height="40"/>
        <rect x="240" y="0" width="40" height="40"/>
        <rect x="40" y="40" width="40" height="40"/>
        <rect x="120" y="40" width="40" height="40"/>
        <rect x="200" y="40" width="40" height="40"/>
      </g>
      <rect x="188" y="78" width="46" height="62" rx="8" fill="#F4E3C4" stroke="#1C1915" stroke-width="2"/>
      <rect x="196" y="92" width="30" height="34" rx="4" fill="#C96B4A"/>
      <rect x="188" y="74" width="46" height="8" rx="3" fill="#F7F4EE" stroke="#1C1915"/>
      ${miniPanda(48, 84, 1.15)}
      <text x="150" y="36" fill="#1C1915" font-size="22" font-family="PingFang HK, sans-serif">凍奶茶</text>`;
  }
  return `
    <rect width="320" height="180" fill="#F8E7B2"/>
    <path d="M0 150 L70 92 L120 128 L190 60 L250 120 L320 86 V180 H0 Z" fill="#C9842A"/>
    <path d="M150 60 L190 108 H128 Z" fill="#E8C56A" stroke="#1C1915" stroke-width="2"/>
    ${miniPanda(18, 92, 1)}
    ${miniPanda(78, 100, 0.82)}
    ${miniPanda(214, 96, 0.9)}`;
}

export function cardFaces(card) {
  const gold = card.id === 4 ? " is-gold" : "";
  return { gold, art: sceneArt(card) };
}
