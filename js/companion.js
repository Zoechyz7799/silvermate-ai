// Local, rule-based Cantonese companionship. No network calls or persisted chat text.
import { named } from "./storage.js";
const choice = (label, intent = label, target = null) => ({ label, intent, target });
const BASE = [choice("今日有啲攰", "tired"), choice("想搵人傾吓", "company"), choice("講啲開心嘢", "happy"), choice("好呀，一齊做操", "exercise")];
const MORE = [choice("再傾一陣", "company"), choice("講個港仔小故事", "story"), choice("今日要注意啲咩", "safety"), choice("想玩陣健腦遊戲", "", "mahjong")];

export function getHomeGreeting(completed = 0, hour = new Date().getHours()) {
  const time = hour < 6 ? "夜喇，唔使急住做嘢。" : hour < 12 ? "早晨呀，老友記。" : hour < 18 ? "午安呀，老友記。" : "晚安呀，老友記。";
  if (completed === 4) return named(`${time}今日四式做完喇，辛苦晒。想坐低傾兩句，定係睇吓你嘅熊貓卡？`);
  if (completed > 0) return named(`${time}今日已經郁過，幾好呀。仲想慢慢做，定係休息下傾兩句？你話事。`);
  if (hour < 6 || hour >= 22) return named(`${time}想傾兩句，我喺呢度；攰嘅話，早啲休息都好。`);
  return named("老友記，你好呀！今日想郁下，定係坐低傾兩句？你話事。");
}

export function createCompanion({ thread, choices, prompt, form, input, replay, notify, navigate, getProgress }) {
  let context = "";
  let lastReply = "";
  const visits = new Map();
  let started = false;

  function append(role, text) {
    const row = document.createElement("div");
    row.className = `chat-message ${role}`;
    const name = document.createElement("span");
    name.className = "message-name";
    name.textContent = role === "user" ? "你" : "港仔";
    const content = document.createElement("p");
    content.textContent = text;
    row.append(name, content);
    thread.append(row);
    // Keep the session lightweight without storing anyone's conversation.
    while (thread.children.length > 40) thread.firstElementChild.remove();
    thread.scrollTo({ top: thread.scrollHeight, behavior: "instant" });
  }

  function showChoices(items, caption = "想繼續傾？揀一句就得。") {
    prompt.textContent = caption;
    choices.replaceChildren();
    items.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-secondary";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        if (item.target) {
          navigate(item.target);
          return;
        }
        respond(item.intent, item.label);
      });
      choices.append(button);
    });
  }

  function deliver(text, items = MORE, caption) {
    lastReply = text;
    append("assistant", text);
    showChoices(items, caption);
    notify(text);
  }

  function identify(text) {
    if (/胸痛|胸口.*(痛|唔舒服)|呼吸困難|透唔到氣|暈倒|昏倒|喘唔到氣|想死|自殺|唔想活/.test(text)) return "urgent";
    if (/唔舒服|頭暈|心口|好痛|膊頭痛|肩痛|手痛|生病|病咗/.test(text)) return "unwell";
    if (/唔係|唔明|答非所問|你錯|唔啱/.test(text)) return "repair";
    if (/冇人陪|孤獨|寂寞|一個人|自己一個|想搵人|傾吓|傾下|陪我/.test(text)) return "company";
    if (/唔開心|傷心|難過|擔心|焦慮|煩|冇心機|掛住/.test(text)) return "sad";
    if (/攰|累|疲|冇精神|瞓唔|睡不/.test(text)) return "tired";
    if (/飲水|暖水|口渴/.test(text)) return "water";
    if (/食|飯|奶茶|飲茶|菠蘿|早餐|午餐|晚餐/.test(text)) return "food";
    if (/麻雀|貪死蛇|貪食蛇|遊戲|玩/.test(text)) return "play";
    if (/做操|運動|郁下|舒展|郁吓/.test(text)) return "exercise";
    if (/故事|笑話/.test(text)) return "story";
    if (/開心|高興|好消息|快樂|笑/.test(text)) return "happy";
    if (/注意|安全|貼士|健康/.test(text)) return "safety";
    if (/多謝|謝謝|唔該/.test(text)) return "thanks";
    if (/拜拜|再見|去瞓|晚安/.test(text)) return "bye";
    if (/你好|早晨|午安|hello|hi\b/i.test(text)) return "hello";
    if (context === "company" && /普通|平常|一般|日常|冇乜/.test(text)) return "ordinary";
    if (context === "sad" && /唔想講|唔講|算啦/.test(text)) return "quiet";
    return "unknown";
  }

  function respond(intent, text) {
    append("user", text);
    const key = intent.length < 24 && /^(tired|company|happy|exercise|story|safety|play|rest|quiet|ordinary|family|food|thanks|bye|hello|water|unwell|urgent|repair|sad|unknown|bodyTired|mindTired)$/.test(intent) ? intent : identify(intent);
    const count = visits.get(key) || 0;
    visits.set(key, count + 1);
    context = key;
    switch (key) {
      case "tired":
        deliver(count % 2 === 0 ? "今日有啲攰呀。咁我哋唔急住做操，坐舒服啲先。\n係身體冇乜力，定係心入面有啲攰？唔想講都得。" : "聽到喇，今日真係想歇下。唔使勉強自己做晒所有嘢。\n你想安靜坐一陣，定係傾啲輕鬆嘢？", [choice("身體有啲攰", "bodyTired"), choice("心入面有啲攰", "mindTired"), choice("想安靜休息", "quiet"), choice("傾啲輕鬆嘢", "food")]);
        break;
      case "bodyTired":
        deliver("明白，身體攰就先休息，今日唔做操都冇問題。\n如果疲倦持續，或者仲有暈、痛、呼吸唔順，就同家人講，搵醫護了解下。你想我提你飲啖水，定係先安靜坐一陣？", [choice("想設個飲水提醒", "", "home"), choice("安靜坐一陣", "quiet"), choice("講個小故事", "story"), choice("再傾兩句", "company")]);
        break;
      case "mindTired":
      case "sad":
        context = "sad";
        deliver("心入面攰，同身體攰一樣，都值得俾自己歇下。唔使急住變返開心。\n你想講少少點解，定係暫時唔講，傾啲輕鬆嘢？如果方便，搵個信任嘅人傾吓都好。", [choice("今日有啲擔心", "family"), choice("暫時唔想講", "quiet"), choice("傾啲輕鬆嘢", "food"), choice("講個小故事", "story")]);
        break;
      case "company":
        deliver(count % 2 === 0 ? "好呀，唔使有咩特別事先可以傾。\n今日過成點？係平平淡淡嘅一日，定係有啲嘢掛住喺心？" : "我哋繼續傾。上面講過嘅唔使再由頭講。\n想講吓今日食過啲咩，定係轉個話題，聽港仔講個小故事？", [choice("平平淡淡嘅一日", "ordinary"), choice("有啲掛心嘅事", "sad"), choice("傾吓飲茶", "food"), choice("講個小故事", "story")]);
        break;
      case "ordinary":
        deliver("平平淡淡，都可以有啲舒服嘅小時刻。可能係一杯啱溫度嘅茶，或者坐喺窗邊透下氣。\n今日想留返少少時間飲茶，定係玩陣麻雀配對？", [choice("傾吓飲茶", "food"), choice("開枱配對", "", "mahjong"), choice("慢慢郁下", "exercise"), choice("繼續坐低傾", "company")]);
        break;
      case "family":
        deliver("有掛心嘅事，個人好容易繃緊。你唔使一次過講晒。\n我只識部分日常短句，未必明白件事嘅全部。重要嘅事，最好同信任嘅家人或朋友傾；你想先休息下，定係轉個輕鬆話題？", [choice("想休息下", "quiet"), choice("傾啲輕鬆嘢", "food"), choice("聽個小故事", "story"), choice("想玩一陣", "play")]);
        break;
      case "happy":
        deliver(count % 2 === 0 ? "好呀，講啲輕鬆嘢。港仔有個小故事：一隻熊貓去飲茶，等點心等到打呵欠，點心一到就精神晒。原來等嘅唔係茶，係一盅兩件。\n你飲茶最鍾意叫咩？" : "開心唔一定要好大件事。有時好好食完一餐、同熟人打聲招呼，都幾暖。\n想聽另一個港仔小故事，定係去玩一局？", [choice("蝦餃燒賣", "food"), choice("飲杯茶就好", "food"), choice("再講個故事", "story"), choice("去玩一局", "play")]);
        break;
      case "story": {
        const stories = ["港仔小故事：今日熊貓帶咗把遮出街，朋友問佢：『冇落雨，帶遮做咩？』港仔話：『驚一陣落竹筍雨，遮住個頭，留返雙手接！』\n小故事嚟㗎，笑一笑就好。", "港仔小故事：熊貓去茶記，老闆問『照舊？』佢諗咗諗：『今日唔趕，慢慢飲。』原來有時最好嘅安排，就係俾自己慢一點。", "港仔小故事：熊貓學畫大圈，第一日畫咗個細圈。佢唔惱，話：『今日細圈都好，舒服最緊要。』有啲進步，唔一定要大先值得記住。"];
        deliver(stories[count % stories.length], [choice("再講一個", "story"), choice("傾吓飲茶", "food"), choice("去玩一陣", "play"), choice("想休息下", "quiet")]);
        break;
      }
      case "food":
        deliver(count % 2 === 0 ? "講起飲茶，一盅兩件，最開心係有人坐埋一齊慢慢傾。\n今日食過嘢未？如果未，就先照顧好自己；有特別飲食指示，記得跟返醫護講嘅。" : "飲茶唔使急，慢慢食、慢慢傾就好。圖鑑入面，港仔仲喺茶記留咗個位。\n想睇吓張卡，定係繼續講個小故事？", [choice("食過喇，多謝", "thanks"), choice("去睇茶記熊貓", "", "cards"), choice("聽個小故事", "story"), choice("再傾一陣", "company")]);
        break;
      case "exercise": {
        const completed = getProgress();
        deliver(completed === 4 ? "今日四式已經做完喇，唔使為咗湊次數勉強自己。\n如果仲想郁，就照自己舒服嘅幅度；想休息、睇卡或者傾兩句都得。" : "好呀，我哋先揀張穩固冇轆嘅凳，坐舒服、雙腳踏實地面。\n唔使一下做晒，唔舒服就停。準備好，我帶你睇安全提示先。", [choice("好，睇安全提示", "", "safety"), choice("今日想歇下", "quiet"), choice("睇吓我嘅收藏", "", "cards"), choice("再傾兩句", "company")]);
        break;
      }
      case "safety":
        deliver("今日記住：坐穩、量力而為，同埋唔舒服即刻停。唔使追求同示範一模一樣，舒服先緊要。\n做完休息下，適量飲水；如果醫護有其他指示，就跟返佢哋講嘅。", [choice("一齊做坐式操", "", "safety"), choice("我今日有啲攰", "tired"), choice("想玩一陣", "play"), choice("再傾兩句", "company")]);
        break;
      case "play":
        deliver("好呀，玩陣健腦配對。每一關有字、水果、地標或者圖畫，揭開兩張一樣嘅，幫你記低。冇限時。", [choice("開始健腦配對", "", "mahjong"), choice("唔玩，傾兩句", "company")]);
        break;
      case "quiet":
      case "rest":
        deliver("好，咁我唔講咁多喇。你先坐舒服啲，唔使急住答。\n想返嚟傾、或者轉做其他嘢，撳一下就得。", [choice("繼續傾兩句", "company"), choice("講個小故事", "story"), choice("返回主頁", "", "home")], "休息下先。準備好再揀，冇問題。");
        break;
      case "water":
        deliver("好呀，飲水唔使急，適量就好。如果醫護有叫你限制飲水，就跟返指示。\n主頁可以設三十分鐘提醒，想我帶你返去嗎？", [choice("去設飲水提醒", "", "home"), choice("繼續傾兩句", "company"), choice("今日有啲攰", "tired")]);
        break;
      case "unwell":
        deliver("你話唔舒服，咁先唔好做操，停低休息，同身邊人講一聲。\n我唔係醫護，唔可以判斷原因。症狀持續或加重，請搵醫護；如果胸痛、呼吸困難或暈倒，請立即聯絡當地緊急服務。", [choice("先安靜休息", "quiet"), choice("返回主頁", "", "home")]);
        break;
      case "urgent":
        deliver("你講嘅情況可能需要即時幫助。請先停低運動，立即聯絡當地緊急服務，或者請身邊人幫你，唔好自己一個處理。\n我只係本機陪伴程式，唔能夠叫救護車、聯絡家人，亦唔可以取代真人支援。", [choice("返回主頁", "", "home")], "請優先搵身邊人同緊急服務幫手。");
        break;
      case "thanks":
        deliver(count % 2 === 0 ? "唔使客氣呀。最緊要你用得舒服，唔使為咗遷就我而做啲唔想做嘅嘢。\n仲想坐低傾一陣，定係返主頁揀其他嘢？" : "收到，多謝你同我講。今日照自己嘅步伐就好。", [choice("再傾一陣", "company"), choice("返回主頁", "", "home"), choice("聽個小故事", "story")]);
        break;
      case "bye":
        deliver("好呀，今日先傾到呢度。照顧好自己，攰就休息，得閒再嚟。", [choice("返回主頁", "", "home"), choice("仲想傾兩句", "company")]);
        break;
      case "hello":
        deliver(named("你好呀，老友記。唔使諗好晒先講，揀一句近況就得。\n今日精神點呀？"), BASE);
        break;
      case "repair":
        deliver("唔好意思，頭先未接得啱你意思。你唔使遷就我。\n我只識部分日常短句，你可以講短啲，或者揀一個下面嘅話題，我重新接住。", BASE);
        break;
      default:
        deliver("多謝你講俾我聽。呢句我未必接得準，唔想扮明白。\n你係想傾吓心情、講啲日常嘢，定係想搵個活動？揀一句，我哋慢慢接住傾。", [choice("想傾吓心情", "sad"), choice("想傾啲日常嘢", "food"), choice("搵個活動", "play"), choice("今日有啲攰", "tired")]);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim().slice(0, 240);
    if (!text) { input.focus(); return; }
    input.value = "";
    respond(text, text);
  });
  replay.addEventListener("click", () => { if (lastReply) notify(lastReply); });
  return {
    enter() {
      if (started) return;
      started = true;
      lastReply = named("老友記，我係港仔。今日有咩想講？開心事、煩心事，或者想坐低傾吓都得。\n唔想打字就揀下面一句，慢慢嚟。");
      append("assistant", lastReply);
      showChoices(BASE, "今日嘅你，想點樣過？");
    },
  };
}
