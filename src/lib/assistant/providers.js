/**
 * ============================================================================
 *  AI 服務商串接（Claude / Gemini / OpenAI），全部在瀏覽器裡直接呼叫
 * ----------------------------------------------------------------------------
 *  🔐 金鑰的去向：
 *     使用者的金鑰只會從「使用者自己的瀏覽器」直接送到他選的 AI 服務商，
 *     本站沒有後端伺服器，金鑰不會經過、也不會存在我們這裡。
 *     三家 SDK 預設不允許在瀏覽器使用（怕網站把「自己的」金鑰寫進前端），
 *     這裡用的是使用者自備的金鑰（BYOK），所以刻意打開 dangerouslyAllowBrowser。
 *
 *  📦 三家的 SDK 都用 import() 動態載入：
 *     一般住客沒填金鑰就不會下載這些程式，網站不會因此變慢。
 *
 *  🔧 要換模型：改下面 PROVIDERS 的 model。
 * ============================================================================
 */

export const PROVIDERS = {
  anthropic: {
    label: "Claude（Anthropic）",
    model: "claude-opus-5-5",
    keyHelpUrl: "https://platform.claude.com/",
  },
  gemini: {
    label: "Gemini（Google）",
    // 實測 flash-lite 開始回答只要 1～2 秒；較大的 flash 模型尖峰時常 503，甚至卡 40 秒才回
    model: "gemini-3.5-flash-lite",
    // 主要模型失敗時依序改用這些
    fallbackModels: ["gemini-3.8-flash", "gemini-3.6-flash"],
    keyHelpUrl: "https://aistudio.google.com/apikey",
  },
  openai: {
    label: "ChatGPT（OpenAI）",
    model: "gpt-6.2-sol",
    keyHelpUrl: "https://platform.openai.com/api-keys",
  },
};

/** 一般回覆用不到太長；設得夠寬，排多日行程也不會被截斷 */
const MAX_OUTPUT_TOKENS = 16000;

/**
 * 清掉複製時常不小心帶到的東西：
 *   空白、換行、引號，以及從設定檔整行複製時的「GEMINI_API_KEY=」「export …=」這類前綴
 */
export function cleanKey(apiKey) {
  return (apiKey ?? "")
    // 從網頁複製時可能夾帶看不見的字元（零寬空格、BOM 等），\s 抓不到，要另外清
    .replace(/[\u200B-\u200F\u2060-\u2064\uFEFF\u00AD]/g, "")
    // 全形的「．」「：」「＝」換成半形，輸入法開著時貼上偶爾會變成全形
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .trim()
    .replace(/^(export\s+)?[A-Za-z_][A-Za-z0-9_]*\s*[:=]\s*/, "")
    .replace(/\s+/g, "")
    .replace(/^["'`]+|["'`;,]+$/g, "");
}

/**
 * 從金鑰的開頭猜是哪一家，猜不到就回傳 null，讓使用者自己選。
 * 各家的金鑰格式可能會改（例如 Google 新版金鑰從 AIza 改成 AQ. 開頭），
 * 所以這只是方便用的預設，不是唯一的判斷方式。
 * 順序有關係：Claude 的金鑰也是 sk- 開頭，要先比對 sk-ant-。
 */
export function detectProvider(apiKey) {
  const key = cleanKey(apiKey);
  if (key.startsWith("sk-ant-")) return "anthropic";
  // Google 從 2026/5/28 起新建的金鑰改成 AQ. 開頭（auth key），舊的是 AIza 開頭，兩種都認
  if (key.startsWith("AQ.") || key.startsWith("AIza")) return "gemini";
  if (key.startsWith("sk-")) return "openai";
  return null;
}

const SDK_LOADERS = {
  anthropic: () => import("@anthropic-ai/sdk"),
  gemini: () => import("@google/genai"),
  openai: () => import("openai"),
};

/**
 * 預先下載該家的 SDK（打開問答視窗、或剛存好金鑰時呼叫）。
 * 等使用者打完問題按送出時，程式已經在瀏覽器裡了，第一題不用再等下載。
 */
export function preloadProvider(provider) {
  SDK_LOADERS[provider]?.().catch(() => {
    // 預載失敗沒關係，真正送出時會再載一次並顯示錯誤
  });
}

/**
 * 送出對話並以串流方式接收回覆。
 *
 * @param {object}   opts
 * @param {string}   opts.provider  "anthropic" | "gemini" | "openai"
 * @param {string}   opts.apiKey
 * @param {{stable: string, dynamic: string}} opts.system  見 knowledge.js
 * @param {{role: "user"|"assistant", content: string}[]} opts.messages
 * @param {(text: string) => void} opts.onText  每收到一段文字就呼叫一次
 * @param {AbortSignal} opts.signal  按「停止」時中斷
 */
export async function streamReply({ provider, apiKey, system, messages, onText, signal }) {
  const run = { anthropic: streamClaude, gemini: streamGemini, openai: streamOpenAI }[provider];
  if (!run) throw new Error("無法辨識這把金鑰屬於哪一家 AI 服務");
  await run({ apiKey: cleanKey(apiKey), system, messages, onText, signal });
}

async function streamClaude({ apiKey, system, messages, onText, signal }) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });

  const stream = client.beta.messages.stream(
    {
      model: PROVIDERS.anthropic.model,
      max_tokens: MAX_OUTPUT_TOKENS,
      // 旅遊問答不需要深度推理，low 回得比較快；排很複雜的多日行程也還夠用
      output_config: { effort: "low" },
      // 萬一被安全機制誤擋，伺服器端自動改用其他模型重跑
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        // 規則 + 網站資料幾乎不變，標記快取：同一段對話後續提問比較省錢、比較快
        { type: "text", text: system.stable, cache_control: { type: "ephemeral" } },
        { type: "text", text: system.dynamic },
      ],
      messages,
    },
    { signal },
  );

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      onText(event.delta.text);
    }
  }

  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") {
    throw new Error("這個問題 AI 無法回答，換個方式問問看？");
  }
}

async function streamGemini({ apiKey, system, messages, onText, signal }) {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey });

  // 上次成功的模型排第一個：主要模型正忙的期間，下一題就不用再先等它回 503
  const allModels = [PROVIDERS.gemini.model, ...PROVIDERS.gemini.fallbackModels];
  const models = preferFirst(allModels, readPreferredModel());

  const request = (model, thinkingConfig, requestSignal) =>
    ai.models.generateContentStream({
      model,
      // Gemini 的角色名稱是 user / model（不是 assistant）
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      config: {
        systemInstruction: `${system.stable}\n\n${system.dynamic}`,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        thinkingConfig,
        abortSignal: requestSignal,
      },
    });

  const succeeded = await withModelFallback(models, signal, async (model, markStarted, isLastModel) => {
    const started = performance.now();
    const useThinkingConfig = !thinkingRejected.has(model);

    // 逾時：太久沒開始回答就放棄這個模型、換下一個（最後一個模型沒得換，就不設逾時）
    const timeout = new AbortController();
    const requestSignal = AbortSignal.any([signal, timeout.signal].filter(Boolean));
    const timer = isLastModel ? null : setTimeout(() => timeout.abort(), FIRST_TOKEN_TIMEOUT_MS);
    const asTimeout = (err) => (timeout.signal.aborted && !signal?.aborted ? { status: 504, timedOut: true } : err);

    try {
      let stream;
      try {
        // Gemini 3 系列預設會先「思考」再回答，旅遊問答不需要，調低可以縮短等待
        stream = await request(model, useThinkingConfig ? { thinkingLevel: "LOW" } : undefined, requestSignal);
      } catch (err) {
        const reason = asTimeout(err);
        devLog(`${model} ${reason.timedOut ? "逾時" : `失敗 HTTP ${reason?.status ?? "?"}`}`, started);
        // 這個模型不接受思考設定（400）：記住，之後同一個模型就直接不送，不再多跑一趟
        if (!useThinkingConfig || Number(reason?.status) !== 400 || signal?.aborted) throw reason;
        thinkingRejected.add(model);
        stream = await request(model, undefined, requestSignal);
      }

      let first = true;
      for await (const chunk of stream) {
        if (chunk.text) {
          if (first) {
            devLog(`${model} 第一個字`, started);
            clearTimeout(timer); // 開始回答了，之後要寫多久都沒關係
          }
          first = false;
          markStarted();
          onText(chunk.text);
        }
      }
      devLog(`${model} 回答完成`, started);
    } catch (err) {
      throw asTimeout(err);
    } finally {
      clearTimeout(timer);
    }
  });
  savePreferredModel(succeeded);
}

const PREFERRED_MODEL_KEY = "heyan-assistant-gemini-model";

/** 把 preferred 移到最前面（不在清單裡就維持原順序） */
export function preferFirst(models, preferred) {
  return models.includes(preferred) ? [preferred, ...models.filter((m) => m !== preferred)] : models;
}

// 記在 sessionStorage：同一個分頁有效，關掉分頁就重來（主要模型不忙了會再優先用它）
function readPreferredModel() {
  try {
    return sessionStorage.getItem(PREFERRED_MODEL_KEY);
  } catch {
    return null;
  }
}

function savePreferredModel(model) {
  try {
    sessionStorage.setItem(PREFERRED_MODEL_KEY, model);
  } catch {
    // 存不了就算了，下次照預設順序
  }
}

/** 不接受 thinkingLevel 設定的模型（這次瀏覽期間記住） */
const thinkingRejected = new Set();

/** 只在開發模式（npm run dev）印出耗時，方便找出慢在哪；不會印出金鑰或對話內容 */
function devLog(label, startedAt) {
  if (import.meta.env?.DEV) {
    console.info(`[小管家] ${label}：${((performance.now() - startedAt) / 1000).toFixed(1)} 秒`);
  }
}

/** 伺服器忙碌（例如 503 model overloaded）：等一下再試同一個模型，還不行就換下一個 */
const BUSY = new Set([500, 502, 503, 504]);
/** 這個模型不能用（不在免費額度、沒開放、額度用完）：直接換下一個模型 */
const MODEL_UNAVAILABLE = new Set([400, 403, 404, 429]);

const RETRY_DELAY_MS = 1500;

/** 一個模型超過這麼久還沒開始回答，就換下一個（flash-lite 平常 1～2 秒就開始） */
const FIRST_TOKEN_TIMEOUT_MS = 10000;

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

/**
 * 依序嘗試多個模型，回傳成功的那個模型名稱。
 * Gemini 的 SDK 不會自動重試（Claude、OpenAI 的會），所以自己處理：
 *   - 忙碌（5xx）或模型不能用（400/403/404/429）：直接換下一個模型
 *     （忙碌的模型通常要等好幾秒才回 503，重試同一個只會更久）
 *   - 最後一個模型也忙碌：等一下再試一次（已經沒有別的模型可換了）
 *   - 已經開始回答、使用者按停止、金鑰錯誤（401）：把錯誤丟出去
 *
 * @param {string[]} models
 * @param {AbortSignal} signal
 * @param {(model: string, markStarted: () => void, isLastModel: boolean) => Promise<void>} attempt
 * @param {number} delayMs  測試時可以設成 0
 */
export async function withModelFallback(models, signal, attempt, delayMs = RETRY_DELAY_MS) {
  for (const [index, model] of models.entries()) {
    const isLastModel = index === models.length - 1;

    for (let retry = 0; ; retry++) {
      let started = false;
      try {
        await attempt(
          model,
          () => {
            started = true;
          },
          isLastModel,
        );
        return model;
      } catch (err) {
        if (started || signal?.aborted) throw err;

        const status = Number(err?.status);
        const canSwitch = (BUSY.has(status) || MODEL_UNAVAILABLE.has(status)) && !isLastModel;
        const canRetry = BUSY.has(status) && isLastModel && retry === 0;
        if (import.meta.env?.DEV) {
          console.info(`[小管家] ${model} 失敗 HTTP ${status || "?"}${canSwitch ? "，換下一個模型" : canRetry ? "，稍後重試" : ""}`);
        }
        if (canSwitch) break;
        if (canRetry) {
          await wait(delayMs, signal);
          continue;
        }
        throw err;
      }
    }
  }
}

async function streamOpenAI({ apiKey, system, messages, onText, signal }) {
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });

  const stream = await client.responses.create(
    {
      model: PROVIDERS.openai.model,
      instructions: `${system.stable}\n\n${system.dynamic}`,
      input: messages.map((m) => ({ role: m.role, content: m.content })),
      max_output_tokens: MAX_OUTPUT_TOKENS,
      // 推理模型預設會先想一段時間，調低回得比較快
      reasoning: { effort: "low" },
      stream: true,
    },
    { signal },
  );

  for await (const event of stream) {
    if (event.type === "response.output_text.delta") onText(event.delta);
  }
}

/**
 * 把各家的錯誤轉成住客看得懂的中文。
 * 三家 SDK 的錯誤物件都有 HTTP 狀態碼（status），用它判斷就好，不比對錯誤訊息字串。
 */
export function friendlyError(err) {
  if (err?.name === "AbortError" || err?.constructor?.name === "APIUserAbortError") return null;

  const status = Number(err?.status ?? err?.code);
  const summary = summarizeStatus(status, err);
  const detail = errorDetail(err);
  // 附上服務商回傳的原始說明，出問題時才查得出真正原因
  return detail ? `${summary}\n（服務商訊息${status ? ` ${status}` : ""}：${detail}）` : summary;
}

function summarizeStatus(status, err) {
  if (status === 400) return "請求被拒絕：金鑰可能無效（Gemini 金鑰錯誤時會出現這個），或這把金鑰無法使用設定的模型。";
  if (status === 401 || status === 403) return "金鑰無效或沒有權限，請確認是否貼對、是否已啟用。";
  if (status === 402) return "這把金鑰的帳戶餘額不足，請到服務商後台儲值。";
  if (status === 404) return "找不到設定的 AI 模型，這把金鑰可能無法使用它。";
  if (status === 429) return "使用量超過限制或額度用完了，請稍等一下再試，或到服務商後台確認額度。";
  if (status >= 500) return "AI 服務目前太忙（已自動重試並換過模型），請過一兩分鐘再試。";
  if (err instanceof TypeError) return "連線失敗，請檢查網路後再試一次。";
  return "發生錯誤，請稍後再試。";
}

/**
 * 從錯誤裡取出服務商寫的說明文字（各家都是 JSON 裡的 error.message）。
 * 為了安全，看起來像金鑰的字串一律遮掉，再截短。
 */
export function errorDetail(err) {
  // 各家的錯誤 JSON 格式不完全一樣：有的前後夾著其他文字，Gemini 還會把 JSON 包在 JSON 字串裡。
  // 所以一層一層找 "message" 欄位，直到裡面沒有更深的一層為止。
  let text = String(err?.message ?? "");
  for (let depth = 0; depth < 4; depth++) {
    const match = text.match(/"message"\s*:\s*("(?:[^"\\]|\\.)*")/);
    if (!match) break;
    try {
      text = JSON.parse(match[1]);
    } catch {
      break;
    }
  }
  return text
    .replace(/(sk-ant-|sk-|AIza|AQ\.)[\w.-]{6,}/g, "***")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}
