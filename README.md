# SilverMate AI（伴老智行）

**Live demo:** [https://zoechyz7799.github.io/silvermate-ai/](https://zoechyz7799.github.io/silvermate-ai/)

Hong Kong Cantonese seated-exercise companion for older adults. A panda coach named 港仔 runs entirely in the browser: large type, one-tap controls, on-device pose check, and a family check-in that needs no backend.

> 繁中亮點：港仔熊貓用粵語陪獨居長者做坐式操、傾兩句、記低今日平安。畫面留喺本機，子女一條連結就設定好。

## One-line pitch

SilverMate turns a lonely, stiff afternoon into a guided seated session, then lets the parent tap once to tell the family they moved and they are well.

## Problem

Hong Kong is ageing fast. Many older adults live alone, sit for long hours, and feel shoulder and neck stiffness, while adult children cannot tell whether Mum or Dad moved today. Existing fitness apps assume small text, Mandarin, accounts, and cloud video. That is the wrong product for this user.

> 痛點：人口老化、獨居孤單、久坐肩頸僵硬。子女想知父母今日有冇郁動，又唔想長者自己搞設定。

## Core features

### 1. 100% on-device privacy CV

Upper-body seated coaching inspired by the Hong Kong Society for the Aged seated exercise programme (香港耆康老人福利會「耆康齡活運動—坐式運動」). MediaPipe Pose Landmarker Lite is bundled under `./vendor/tasks-vision/` and runs in the browser. The camera stays off until the user asks. Frames are never uploaded and never saved as photos. If the model cannot start, the page stays usable in follow-along mode.

> 鏡頭模型內建本機。只睇上半身，唔上傳、唔影相。載入失敗都可以純跟做，頁面唔會卡死。

### 2. Authentic Hong Kong Cantonese UX

Traditional Chinese copy written in spoken Hong Kong Cantonese. Body text stays large, buttons are single-tap, and speech uses `zh-HK` at a slower rate. If the device has no Cantonese voice, large captions and a soft chime take over. The original panda IP, 港仔, is the coach, the chat partner, and the card collection.

> 大字、單擊、地道粵語。語音優先 `zh-HK`。原創角色港仔熊貓一路陪住。

### 3. Family loop and cognitive care

- **WhatsApp check-in.** After four movements, one large button opens `https://wa.me/?text=` with a warm Cantonese note already filled in.
- **Child-setup link.** A quiet footer control lets a son or daughter set a form of address and a water or stand reminder. The result is a URL such as `?name=陳婆婆&care=30`. No server. The name is stored in `localStorage` and reused in the greeting, the chat, the reminder, and the WhatsApp note.
- **Ten memory levels.** Text, pictures, fruit, and Hong Kong landmarks. No timer and no gambling.
- **Deterministic panda cards.** Finish a move, unlock that card. Flip it for a tip. No loot box and no payment.

> 一鍵 WhatsApp 報平安、子女代設專屬連結、十關無賭博記憶配對、做完一式就解鎖一張圖鑑。

## Screenshots

Place the three review images here when they are ready:

![Home — three large actions](docs/home.png)

![Seated exercise with on-device pose](docs/exercise.png)

![Panda card album](docs/cards.png)

## Roadmap and commercialization

Near-term buyers are Hong Kong elderly centres, NGOs, and care homes that already run seated group exercise and need a Cantonese, privacy-first tool they can open on a shared tablet. A natural public-funding path is the Innovation and Technology Fund for Application in Elderly and Rehabilitation Care (樂齡及康復創科應用基金), alongside centre pilots rather than a consumer app-store launch.

Next product step: keep the on-device exercise and the family link, then add a bounded Cantonese LLM conversation so 港仔 can talk beyond the current local scripts, still with a clear hand-off when someone sounds unwell.

> 落地：長者中心、非政府機構、安老院舍，以及樂齡及康復創科應用基金一類 B2B／B2G 試點。下一階段先至接入大模型，做有界線嘅自由粵語對話。

## Run locally

```bash
npm test
npm run build
npm run dev
```

Static files use relative `./` paths so the same build works at the GitHub Pages project URL. `npm run build` rejects simplified Chinese characters before anything is published.
