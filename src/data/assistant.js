/**
 * ============================================================================
 *  長濱旅遊小管家（右下角的問答按鈕）
 * ----------------------------------------------------------------------------
 *  兩種模式：
 *    體驗模式 —— 沒填金鑰的一般住客。點下面 quickQuestions 的按鈕，
 *                 顯示寫好的固定回覆，不呼叫任何 AI、不花錢。
 *    自由對話 —— 填了自己的 AI 金鑰（Claude / Gemini / OpenAI 任一家），
 *                 就能自由提問、請 AI 排行程。費用由金鑰的帳號支付。
 *
 *  固定回覆的內容「直接從網站其他資料組出來」：
 *    改了交通、美食、景點、行程，這裡的回覆會一起更新，不用改兩次。
 *  想改問題的文字或順序 → 改下面 quickQuestions。
 *  想改 AI 的回答規則 → 改 src/lib/assistant/knowledge.js 的 RULES。
 * ============================================================================
 */

import { attractions } from "./attractions.js";
import { businesses } from "./businesses.js";
import { events } from "./events.js";
import { foodCategories, foodNotes, foodShops } from "./food.js";
import { itineraries, itineraryTypes } from "./itineraries.js";
import { site } from "./site.js";
import { stay } from "./stay.js";
import { transport } from "./transport.js";

const homestay = businesses.find((b) => b.name === site.brandName);

/** 畫面上的文字 */
export const assistantText = {
  title: "長濱旅遊小管家",
  openLabel: "開啟長濱旅遊小管家",
  greeting: `嗨！我是${site.brandName}的長濱旅遊小管家。交通、美食、景點、活動都可以問我，先點下面的常見問題看看吧。`,
  quickTitle: "常見問題",
  unlockTitle: "想自由提問、請 AI 幫你排行程？",
  unlockDescription: "貼上你自己的 Claude、Gemini 或 OpenAI 金鑰就能解鎖。",
  unlockButton: "輸入 AI 金鑰",
  privacyNote:
    "金鑰僅儲存於您的瀏覽器本機端，不會上傳至本站伺服器。提問時，對話會從您的瀏覽器直接傳送到您選擇的 AI 服務商，費用由該金鑰的帳號支付。",
  aiDisclaimer: "AI 回答僅供參考，營業時間、票價與活動細節請出發前再確認。",
  inputPlaceholder: "例如：兩天一夜帶小孩，怎麼排？",
};

function todayInTaipei() {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * 常見問題。answer 是函式，打開時才組文字（活動清單才會是當天的）。
 * link 是選填的「看更多」連結，指向網站內的頁面。
 */
export const quickQuestions = [
  {
    id: "transport",
    question: "怎麼到民宿？",
    answer: () => {
      const recommended = transport.routes.find((r) => r.recommended);
      const routeTitles = transport.routes
        .filter((r) => r !== recommended)
        .map((r) => `・${r.title}`)
        .join("\n");
      return [
        `${site.brandName}在${site.contact.address}。`,
        `最推薦的方式是「${recommended.title}」：${recommended.steps.map((s) => s.name).join(" → ")}。`,
        `其他路線：\n${routeTitles}`,
        transport.tip.text,
      ].join("\n\n");
    },
    link: { label: "看完整交通方式", to: "/transport" },
  },
  {
    id: "food",
    question: "附近有什麼好吃的？",
    answer: () => {
      const lines = foodCategories.map((category) => {
        const shops = foodShops
          .filter((shop) => shop.category === category.id)
          .slice(0, 3)
          .map((shop) => shop.name);
        return `・${category.label}：${shops.join("、")}`;
      });
      return ["這些是民宿主人自己也會去的店：", lines.join("\n"), foodNotes.general].join("\n\n");
    },
    link: { label: "看美食地圖", to: "/food-map" },
  },
  {
    id: "attractions",
    question: "附近有什麼景點？",
    answer: () => {
      const picks = attractions.filter((a) => a.highlight);
      const list = (picks.length ? picks : attractions.slice(0, 4))
        .map((a) => `・${a.name}：${a.description}`)
        .join("\n");
      return `離民宿最近、最推薦的幾個地方：\n\n${list}`;
    },
    link: { label: "看全部景點", to: "/attractions" },
  },
  {
    id: "itineraries",
    question: "有推薦的行程嗎？",
    answer: () => {
      const list = itineraries
        .map((i) => {
          const duration = i.duration ? `（${i.duration}）` : "";
          return `・${itineraryTypes[i.type]?.label ?? ""}｜${i.title}${duration}\n  適合：${i.suitableFor}`;
        })
        .join("\n");
      return `民宿主人整理了幾條路線，可以依時間挑：\n\n${list}`;
    },
    link: { label: "看行程細節", to: "/itineraries" },
  },
  {
    id: "events",
    question: "最近有什麼活動？",
    answer: () => {
      const today = todayInTaipei();
      const current = events.filter((e) => e.endDate >= today).slice(0, 5);
      if (!current.length) return "目前沒有正在進行的活動資料，可以晚點再來看看，活動每天自動更新。";
      const list = current
        .map((e) => `・${e.name}（${e.town}，到 ${e.endDate.replaceAll("-", "/")}）`)
        .join("\n");
      return `台東目前正在舉辦的活動：\n\n${list}\n\n日期與內容以主辦單位公告為準，出發前請再確認。`;
    },
    link: { label: "看全部活動", to: "/events" },
  },
  {
    id: "facilities",
    question: "民宿有哪些設施？",
    answer: () => {
      const { facilities, services } = stay.environment;
      const list = facilities.items.map((item) => `・${item.label}：${item.value}`).join("\n");
      return [
        `設施：\n${list}`,
        `服務：${services.items.join("、")}`,
        stay.environment.roomInquiry.description,
      ].join("\n\n");
    },
    link: { label: "看度假小屋", to: "/stay" },
  },
  {
    id: "contact",
    question: "怎麼訂房、聯絡民宿？",
    answer: () =>
      [
        "訂房可以直接填寫網站上的「立即訂房」表單；房價、空房或入住相關問題，用 LINE 或電話問最快：",
        `・電話：${site.contact.phone}`,
        homestay?.links?.line ? `・LINE：${homestay.links.line}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    link: { label: "前往度假小屋頁", to: "/stay" },
  },
];
