(function () {
  // === RESOLVE SCRIPT ELEMENT + ATTRIBUTES ===
  const currentScript = document.currentScript;
  if (!currentScript) {
    console.error("BubbleWidget: Unable to access script element");
    return;
  }

  const chatUuid = currentScript.getAttribute("data-chat-id") || "";
  const bubbleIcon = currentScript.getAttribute("data-icon") || "";
  const bubbleBackgroundcolor =
    currentScript.getAttribute("data-color") || "";
  const bubblePosition =
    currentScript.getAttribute("data-position") || "right";

  if (!chatUuid) {
    console.error("BubbleWidget: Missing data-chat-id");
    return;
  }

  // Derive base origin from the script URL itself so the same launcher works
  // for both SaaS (agents.dronahq.com) and self-host installs without rebuild.
  let BASE_ORIGIN;
  try {
    BASE_ORIGIN = new URL(currentScript.src).origin;
  } catch (_e) {
    console.error("BubbleWidget: Unable to derive origin from script src");
    return;
  }

  const IFRAME_URL = BASE_ORIGIN + "/chat/embed/" + chatUuid;
  const IFRAME_ORIGIN = BASE_ORIGIN;
  const DISMISS_KEY =
    "dhq:chat:external_suggestions_dismissed:" + chatUuid;
  const MAX_EXTERNAL_CHIPS = 3;

  // === BOOT ===
  function boot() {
    if (!document.body) {
      setTimeout(boot, 10);
      return;
    }
    init();
  }

  // === INIT ===
  // The launcher renders immediately. Chip-relevant settings arrive later via
  // postMessage from the iframe (see "dhq:chat:config"), which already loads
  // the full chat interface settings as part of its end-user login flow.
  function init() {
    const bubbleIconSrc = bubbleIcon
      ? "<img alt='Uploaded' class='max-w-full max-h-full object-center' width='32' height='32' src='" +
        bubbleIcon +
        "'>"
      : "<svg stroke=\"currentColor\" fill=\"none\" stroke-width=\"2\" viewBox=\"0 0 24 24\" stroke-linecap=\"round\" stroke-linejoin=\"round\" height=\"24px\" width=\"24px\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"></path><path d=\"M8 10h.01\"></path><path d=\"M12 10h.01\"></path><path d=\"M16 10h.01\"></path></svg>";

    const bubble = document.createElement("div");
    bubble.id = "chat-embed-bubble";
    bubble.innerHTML = bubbleIconSrc;

    const positionStyle =
      bubblePosition === "right" ? "right: 20px;" : "left: 20px;";

    const baseStyle =
      "#chat-embed-bubble {" +
      "  position: fixed;" +
      "  bottom: 20px;" +
      "  " + positionStyle +
      "  width: 50px;" +
      "  height: 50px;" +
      "  background: " + bubbleBackgroundcolor + ";" +
      "  color: white;" +
      "  font-size: 20px;" +
      "  border-radius: 50%;" +
      "  display: flex;" +
      "  align-items: center;" +
      "  justify-content: center;" +
      "  cursor: pointer;" +
      "  z-index: 9999;" +
      "  box-shadow: 0 4px 12px rgba(0,0,0,0.2);" +
      "  transition: transform 0.2s ease;" +
      "}" +
      "#chat-embed-bubble:hover { transform: scale(1.1); }" +
      "#chat-embed-iframe {" +
      "  position: fixed;" +
      "  bottom: 90px;" +
      "  " + positionStyle +
      "  width: 500px;" +
      "  height: calc(95dvh - 90px);" +
      "  background: white;" +
      "  border-radius: 12px;" +
      "  border: 1px solid #ddd;" +
      "  box-shadow: 0 6px 18px rgba(0,0,0,0.25);" +
      "  display: none;" +
      "  z-index: 9999;" +
      "}";

    const styleTag = document.createElement("style");
    styleTag.textContent = baseStyle;
    document.head.appendChild(styleTag);

    const iframe = document.createElement("iframe");
    iframe.id = "chat-embed-iframe";
    iframe.src = IFRAME_URL;
    iframe.allow = "clipboard-write; clipboard-read;";
    let iframeReady = false;
    iframe.addEventListener("load", function () {
      iframeReady = true;
    });

    document.body.appendChild(bubble);
    document.body.appendChild(iframe);

    let open = false;
    function openChat() {
      if (open) return;
      open = true;
      iframe.style.display = "block";
      bubble.innerHTML = "✕";
    }
    function closeChat() {
      if (!open) return;
      open = false;
      iframe.style.display = "none";
      bubble.innerHTML = bubbleIconSrc;
    }
    bubble.addEventListener("click", function () {
      if (open) {
        closeChat();
      } else {
        openChat();
      }
    });

    const chipsCtx = {
      iframe: iframe,
      isIframeReady: function () {
        return iframeReady;
      },
      openChat: openChat,
      positionStyle: positionStyle,
    };
    let chipsInitialized = false;

    // Listen for close + config messages from the iframe.
    window.addEventListener("message", function (event) {
      if (event.origin !== IFRAME_ORIGIN) return;
      const data = event.data;
      if (!data) return;
      if (data.type === "close-chat") {
        closeChat();
        return;
      }
      if (data.type === "dhq:chat:config" && !chipsInitialized) {
        chipsInitialized = true;
        setupExternalChips(
          {
            external_suggestions_enabled:
              data.external_suggestions_enabled === true,
            suggestions: Array.isArray(data.suggestions)
              ? data.suggestions
              : [],
          },
          chipsCtx
        );
      }
    });
  }

  // === EXTERNAL CHIP RENDERING ===
  function setupExternalChips(config, ctx) {
    if (!config || config.external_suggestions_enabled !== true) {
      return;
    }
    const suggestions = Array.isArray(config.suggestions)
      ? config.suggestions.filter(function (s) {
          return s && typeof s.text === "string" && s.text.trim().length > 0;
        })
      : [];
    if (suggestions.length === 0) return;

    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(DISMISS_KEY) === "1";
    } catch (_e) {
      // localStorage may be blocked in some embedding contexts; treat as
      // not-dismissed.
    }
    if (dismissed) return;

    injectChipStyles(ctx.positionStyle);

    const wrap = document.createElement("div");
    wrap.id = "chat-embed-suggestions";
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", "Suggested prompts");

    const dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.id = "chat-embed-suggestions-dismiss";
    dismissBtn.setAttribute("aria-label", "Dismiss suggestion chips");
    dismissBtn.innerHTML = "&times;";
    dismissBtn.addEventListener("click", function () {
      try {
        window.localStorage.setItem(DISMISS_KEY, "1");
      } catch (_e) {
        // ignore
      }
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    });
    wrap.appendChild(dismissBtn);

    const chipList = document.createElement("div");
    chipList.id = "chat-embed-suggestions-list";
    suggestions.slice(0, MAX_EXTERNAL_CHIPS).forEach(function (s) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chat-embed-suggestion-chip";
      btn.textContent = s.text;
      btn.addEventListener("click", function () {
        sendPrompt(ctx, s.text);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      });
      chipList.appendChild(btn);
    });
    wrap.appendChild(chipList);

    document.body.appendChild(wrap);
  }

  function injectChipStyles(positionStyle) {
    // NOTE: CSS @import rules MUST appear before any other rule, so the
    // Montserrat import is the very first thing in the stylesheet.
    const css =
      "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600&display=swap');" +
      "#chat-embed-suggestions {" +
      "  position: fixed;" +
      "  bottom: 84px;" +
      "  " + positionStyle +
      "  max-width: 320px;" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  align-items: flex-end;" +
      "  gap: 6px;" +
      "  z-index: 9998;" +
      "  font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;" +
      "  animation: dhq-chat-chips-in 180ms ease-out;" +
      "}" +
      "#chat-embed-suggestions-list {" +
      "  display: flex;" +
      "  flex-direction: column;" +
      "  align-items: flex-end;" +
      "  gap: 6px;" +
      "  width: 100%;" +
      "}" +
      ".chat-embed-suggestion-chip {" +
      "  background: #ffffff;" +
      "  color: #111111;" +
      "  border: 1px solid #d4d4d8;" +
      "  border-radius: 9999px;" +
      "  padding: 8px 14px;" +
      "  font-family: inherit;" +
      "  font-size: 13px;" +
      "  line-height: 1.2;" +
      "  text-align: left;" +
      "  cursor: pointer;" +
      "  box-shadow: 0 2px 8px rgba(0,0,0,0.08);" +
      "  max-width: 100%;" +
      "  white-space: normal;" +
      "  transition: background 120ms ease, transform 120ms ease;" +
      "}" +
      ".chat-embed-suggestion-chip:hover { background: #f4f4f5; transform: translateY(-1px); }" +
      ".chat-embed-suggestion-chip:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }" +
      "#chat-embed-suggestions-dismiss {" +
      "  align-self: flex-end;" +
      "  background: transparent;" +
      "  border: none;" +
      "  color: #71717a;" +
      "  cursor: pointer;" +
      "  font-family: inherit;" +
      "  font-size: 16px;" +
      "  line-height: 1;" +
      "  padding: 2px 6px;" +
      "  border-radius: 9999px;" +
      "  opacity: 0;" +
      "  visibility: hidden;" +
      "  transition: opacity 150ms ease, visibility 0s linear 150ms;" +
      "}" +
      "#chat-embed-suggestions-dismiss:hover { background: rgba(0,0,0,0.06); color: #18181b; }" +
      "#chat-embed-suggestions:hover #chat-embed-suggestions-dismiss," +
      "#chat-embed-suggestions:focus-within #chat-embed-suggestions-dismiss {" +
      "  opacity: 1;" +
      "  visibility: visible;" +
      "  transition: opacity 150ms ease, visibility 0s linear 0s;" +
      "}" +
      "@keyframes dhq-chat-chips-in {" +
      "  from { opacity: 0; transform: translateY(6px); }" +
      "  to { opacity: 1; transform: translateY(0); }" +
      "}" +
      "@media (max-width: 480px) {" +
      "  #chat-embed-suggestions {" +
      "    left: 12px;" +
      "    right: 12px;" +
      "    max-width: none;" +
      "    align-items: stretch;" +
      "  }" +
      "  #chat-embed-suggestions-list { align-items: stretch; }" +
      "  .chat-embed-suggestion-chip { width: 100%; text-align: left; }" +
      "}" +
      // Touch-only devices have no real hover state — keep the dismiss
      // button visible at all times so mobile users can still close the
      // chip wrapper.
      "@media (hover: none) {" +
      "  #chat-embed-suggestions-dismiss {" +
      "    opacity: 1;" +
      "    visibility: visible;" +
      "    transition: none;" +
      "  }" +
      "}" +
      "@media (prefers-reduced-motion: reduce) {" +
      "  #chat-embed-suggestions { animation: none; }" +
      "  .chat-embed-suggestion-chip { transition: none; }" +
      "  .chat-embed-suggestion-chip:hover { transform: none; }" +
      "  #chat-embed-suggestions-dismiss { transition: none; }" +
      "}";
    const tag = document.createElement("style");
    tag.id = "chat-embed-suggestions-style";
    tag.textContent = css;
    document.head.appendChild(tag);
  }

  function sendPrompt(ctx, prompt) {
    ctx.openChat();
    function postIt() {
      try {
        ctx.iframe.contentWindow.postMessage(
          { type: "dhq:chat:send-prompt", prompt: prompt },
          IFRAME_ORIGIN
        );
      } catch (e) {
        console.warn("BubbleWidget: postMessage failed", e);
      }
    }
    if (ctx.isIframeReady()) {
      postIt();
    } else {
      ctx.iframe.addEventListener("load", postIt, { once: true });
    }
  }

  // === PUBLIC API ===
  // Expose a single hook so an embedding page (or a console user) can clear
  // the dismissal and re-show chips on next load.
  if (!window.ChatWidget) window.ChatWidget = {};
  window.ChatWidget.resetSuggestionDismissal = function () {
    try {
      window.localStorage.removeItem(DISMISS_KEY);
    } catch (_e) {
      // ignore
    }
  };

  // === START ===
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
