import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, KeyRound, MessageCircle, Square, Trash2, X } from "lucide-react";
import { assistantText as T, quickQuestions } from "../data/assistant.js";
import { buildSystemPrompt } from "../lib/assistant/knowledge.js";
import { PROVIDERS, cleanKey, detectProvider, friendlyError, preloadProvider, streamReply } from "../lib/assistant/providers.js";

/**
 * 右下角的「長濱旅遊小管家」。
 *
 *   體驗模式：沒填金鑰，只能點常見問題，顯示 data/assistant.js 寫好的回覆。
 *   自由對話：填了自己的金鑰，可以自由提問，由瀏覽器直接呼叫 AI 服務商。
 *
 * 🔐 金鑰只放在這個元件的 state；使用者勾選「記住」才另存到 localStorage。
 *    不會送到本站（本站也沒有後端），不會寫進網址、也不會印到 console。
 */

const STORAGE_KEY = "heyan-assistant-api-key";
/** 使用者手動選的服務商（金鑰格式認不出來時用） */
const PROVIDER_STORAGE_KEY = "heyan-assistant-provider";

/** 送給 AI 的對話只帶最近幾則，避免越聊越貴 */
const HISTORY_LIMIT = 20;

function readStored(name) {
  try {
    return localStorage.getItem(name) ?? "";
  } catch {
    // 無痕模式或瀏覽器禁用儲存時會丟錯，當作沒存就好
    return "";
  }
}

const readStoredKey = () => readStored(STORAGE_KEY);

let nextId = 1;
const newId = () => nextId++;

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);

  // 金鑰
  const [apiKey, setApiKey] = useState(readStoredKey);
  const [remember, setRemember] = useState(() => Boolean(readStoredKey()));
  const [keyFormOpen, setKeyFormOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  // "auto" = 看金鑰開頭自動判斷；也可以手動指定 anthropic / gemini / openai
  const [savedChoice, setSavedChoice] = useState(() => readStored(PROVIDER_STORAGE_KEY) || "auto");
  const [choiceDraft, setChoiceDraft] = useState("auto");

  const resolve = (key, choice) => (!cleanKey(key) ? null : choice in PROVIDERS ? choice : detectProvider(key));
  const provider = resolve(apiKey, savedChoice);
  const draftProvider = resolve(keyDraft, choiceDraft);

  const abortRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  // 打開視窗且有金鑰時，先在背景下載那一家的程式，第一題就不用等
  useEffect(() => {
    if (open && provider) preloadProvider(provider);
  }, [open, provider]);

  // 新訊息進來時捲到最底
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, keyFormOpen]);

  // 按 Esc 關閉，焦點回到右下角按鈕
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // 離開頁面時，中斷還在跑的 AI 請求
  useEffect(() => () => abortRef.current?.abort(), []);

  function closePanel() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  function askQuick(item) {
    setMessages((prev) => [
      ...prev,
      { id: newId(), role: "user", content: item.question },
      { id: newId(), role: "assistant", content: item.answer(), link: item.link },
    ]);
  }

  async function sendToAI(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || streaming || !provider) return;

    const userMessage = { id: newId(), role: "user", content: text };
    const replyId = newId();

    // 歷史：只送一問一答的文字（錯誤訊息不送），而且第一則一定要是使用者的提問
    const history = [...messages, userMessage]
      .filter((m) => !m.error && m.content)
      .slice(-HISTORY_LIMIT)
      .map(({ role, content }) => ({ role, content }));
    while (history.length && history[0].role !== "user") history.shift();

    setInput("");
    setMessages((prev) => [...prev, userMessage, { id: replyId, role: "assistant", content: "", ai: true }]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const appendToReply = (chunk) =>
      setMessages((prev) => prev.map((m) => (m.id === replyId ? { ...m, content: m.content + chunk } : m)));

    try {
      await streamReply({
        provider,
        apiKey,
        system: buildSystemPrompt(),
        messages: history,
        onText: appendToReply,
        signal: controller.signal,
      });
    } catch (err) {
      const message = controller.signal.aborted ? null : friendlyError(err);
      setMessages((prev) =>
        prev
          .map((m) => {
            if (m.id !== replyId) return m;
            if (message) return { ...m, content: m.content ? `${m.content}\n\n（${message}）` : message, error: !m.content };
            return m;
          })
          // 按了停止又一個字都沒收到，就把空白泡泡拿掉
          .filter((m) => m.id !== replyId || m.content),
      );
    } finally {
      setStreaming(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }

  function saveKey(event) {
    event.preventDefault();
    const key = cleanKey(keyDraft);
    if (!draftProvider) return;
    setApiKey(key);
    setSavedChoice(choiceDraft);
    try {
      if (remember) {
        localStorage.setItem(STORAGE_KEY, key);
        localStorage.setItem(PROVIDER_STORAGE_KEY, choiceDraft);
      } else {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(PROVIDER_STORAGE_KEY);
      }
    } catch {
      // 存不了就只放在這次瀏覽的記憶體裡
    }
    setKeyDraft("");
    setChoiceDraft("auto");
    setKeyFormOpen(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function clearKey() {
    abortRef.current?.abort();
    setApiKey("");
    setKeyDraft("");
    setSavedChoice("auto");
    setChoiceDraft("auto");
    setRemember(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PROVIDER_STORAGE_KEY);
    } catch {
      // 忽略
    }
  }

  return (
    <>
      {/* 右下角開關按鈕 */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => (open ? closePanel() : setOpen(true))}
        aria-expanded={open}
        aria-controls="assistant-panel"
        aria-label={open ? "關閉長濱旅遊小管家" : T.openLabel}
        className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-forest text-canvas shadow-[0_10px_30px_-8px_rgb(29_32_30/0.5)] transition-colors duration-300 hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest sm:bottom-7 sm:right-7"
      >
        {open ? <X size={22} strokeWidth={1.75} aria-hidden="true" /> : <MessageCircle size={22} strokeWidth={1.75} aria-hidden="true" />}
      </button>

      {open ? (
        <section
          id="assistant-panel"
          role="dialog"
          aria-label={T.title}
          className="fixed inset-x-3 bottom-[5.5rem] z-40 flex max-h-[calc(100dvh-7rem)] flex-col border border-hairline bg-surface shadow-[0_24px_60px_-20px_rgb(29_32_30/0.45)] sm:inset-x-auto sm:bottom-[6.5rem] sm:right-7 h-[min(640px,calc(100dvh-7rem))] sm:h-[min(640px,calc(100dvh-9rem))] sm:w-[400px]"
        >
          {/* 標題列 */}
          <header className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4">
            <div>
              <h2 className="text-[1.05rem] tracking-[0.08em]">{T.title}</h2>
              <p className="mt-0.5 text-[0.72rem] tracking-[0.06em] text-muted">
                {provider ? `自由對話・${PROVIDERS[provider].label}` : "體驗模式"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setKeyFormOpen((v) => !v)}
              aria-expanded={keyFormOpen}
              className="flex items-center gap-1.5 text-[0.75rem] tracking-[0.06em] text-muted transition-colors hover:text-ink"
            >
              <KeyRound size={14} strokeWidth={1.75} aria-hidden="true" />
              {provider ? "金鑰設定" : "輸入金鑰"}
            </button>
          </header>

          {/* 對話內容 */}
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
            <Bubble role="assistant">{T.greeting}</Bubble>

            {messages.map((m) => (
              <Bubble key={m.id} role={m.role} error={m.error}>
                {m.content || (streaming ? <span className="text-muted">思考中…</span> : null)}
                {m.link ? (
                  <Link to={m.link.to} onClick={closePanel} className="link-line mt-3 inline-flex text-[0.8rem] text-forest">
                    {m.link.label} →
                  </Link>
                ) : null}
              </Bubble>
            ))}

            {/* 金鑰設定 */}
            {keyFormOpen ? (
              <form onSubmit={saveKey} className="space-y-3 border border-hairline bg-canvas p-4 text-[0.82rem]">
                <p className="leading-[1.8] text-ink/80">{T.unlockDescription}</p>

                {provider ? (
                  <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3">
                    <span className="text-muted">目前使用：{PROVIDERS[provider].label}</span>
                    <button type="button" onClick={clearKey} className="flex items-center gap-1 text-[#8a3b2e] hover:underline">
                      <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                      清除金鑰
                    </button>
                  </div>
                ) : null}

                <label className="block">
                  <span className="sr-only">AI 金鑰</span>
                  <input
                    type="password"
                    value={keyDraft}
                    onChange={(e) => setKeyDraft(e.target.value)}
                    placeholder={provider ? "貼上新的金鑰以更換" : "sk-ant-… / AQ.… / sk-…"}
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full border border-hairline bg-surface px-3 py-2.5 font-mono text-[0.8rem] outline-none focus:border-forest"
                  />
                </label>
                <label className="flex items-center gap-2 text-muted">
                  <span className="shrink-0">服務商</span>
                  <select
                    value={choiceDraft}
                    onChange={(e) => setChoiceDraft(e.target.value)}
                    className="flex-1 border border-hairline bg-surface px-2 py-2 text-[0.8rem] text-ink outline-none focus:border-forest"
                  >
                    <option value="auto">自動辨識</option>
                    {Object.entries(PROVIDERS).map(([id, p]) => (
                      <option key={id} value={id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
                {keyDraft ? (
                  <p className={draftProvider ? "text-forest" : "text-[#8a3b2e]"}>
                    {draftProvider
                      ? `✓ ${choiceDraft === "auto" ? "辨識為" : "使用"} ${PROVIDERS[draftProvider].label}`
                      : "認不出這把金鑰是哪一家，請在上面的「服務商」手動選擇。"}
                  </p>
                ) : null}

                <label className="flex items-start gap-2 text-muted">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="mt-1 accent-forest" />
                  <span>在這台裝置記住金鑰（不勾選的話，關閉或重新整理網頁就會忘記）</span>
                </label>

                <p className="flex items-start gap-1.5 bg-paper/70 p-3 leading-[1.75] text-ink/75">🔒 {T.privacyNote}</p>

                <p className="text-[0.75rem] text-muted">
                  取得金鑰：
                  {Object.entries(PROVIDERS).map(([id, p], i) => (
                    <span key={id}>
                      {i ? "・" : ""}
                      <a href={p.keyHelpUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                        {p.label.split("（")[0]}
                      </a>
                    </span>
                  ))}
                </p>

                <div className="flex gap-2">
                  <button type="submit" disabled={!draftProvider} className="btn btn-solid btn-sm disabled:cursor-not-allowed disabled:opacity-40">
                    儲存
                  </button>
                  <button type="button" onClick={() => setKeyFormOpen(false)} className="btn btn-outline btn-sm">
                    取消
                  </button>
                </div>
              </form>
            ) : null}
          </div>

          {/* 常見問題（兩種模式都能用，固定回覆、不花錢） */}
          <div className="border-t border-hairline px-5 pt-3">
            <p className="text-[0.7rem] tracking-[0.14em] text-muted">{T.quickTitle}</p>
            <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-3">
              {quickQuestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => askQuick(item)}
                  className="shrink-0 border border-hairline bg-canvas px-3 py-1.5 text-[0.78rem] tracking-[0.04em] text-ink/85 transition-colors hover:border-forest hover:text-forest"
                >
                  {item.question}
                </button>
              ))}
            </div>
          </div>

          {/* 輸入區：有金鑰才能自由提問 */}
          {provider ? (
            <form onSubmit={sendToAI} className="border-t border-hairline px-4 py-3">
              <div className="flex items-end gap-2">
                <label className="flex-1">
                  <span className="sr-only">輸入問題</span>
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      // Enter 送出、Shift+Enter 換行；輸入法選字中的 Enter 不算
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        e.currentTarget.form.requestSubmit();
                      }
                    }}
                    rows={1}
                    placeholder={T.inputPlaceholder}
                    className="max-h-28 min-h-[2.75rem] w-full resize-none border border-hairline bg-canvas px-3 py-2.5 text-[0.88rem] leading-[1.6] outline-none focus:border-forest"
                  />
                </label>
                {streaming ? (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    aria-label="停止回答"
                    className="flex size-11 shrink-0 items-center justify-center bg-ink text-canvas"
                  >
                    <Square size={14} fill="currentColor" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="送出"
                    className="flex size-11 shrink-0 items-center justify-center bg-forest text-canvas transition-colors hover:bg-ink disabled:opacity-40"
                  >
                    <ArrowUp size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-[0.68rem] leading-[1.6] text-muted">{T.aiDisclaimer}</p>
            </form>
          ) : (
            <div className="border-t border-hairline bg-paper/60 px-5 py-4">
              <p className="text-[0.85rem] tracking-[0.04em]">{T.unlockTitle}</p>
              <button
                type="button"
                onClick={() => setKeyFormOpen(true)}
                className="mt-2 flex items-center gap-1.5 text-[0.8rem] text-forest underline underline-offset-4 hover:text-ink"
              >
                <KeyRound size={14} strokeWidth={1.75} aria-hidden="true" />
                {T.unlockButton}
              </button>
            </div>
          )}
        </section>
      ) : null}
    </>
  );
}

/** 一則對話泡泡。純文字顯示（不解析 HTML），AI 回覆裡的內容不會被當成程式碼執行 */
function Bubble({ role, error, children }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={[
          "max-w-[88%] whitespace-pre-wrap break-words px-4 py-3 text-[0.86rem] leading-[1.85]",
          isUser
            ? "bg-forest text-canvas"
            : error
              ? "border border-[#8a3b2e]/40 bg-canvas text-[#8a3b2e]"
              : "border border-hairline bg-canvas text-ink/90",
        ].join(" ")}
      >
        {children}
      </div>
    </div>
  );
}
