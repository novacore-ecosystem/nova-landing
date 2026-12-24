/*
 * Nova Embed SDK: mounts the chat iframe on a host page.
 * Usage: NovaEmbed.init({ baseUrl: "https://landing.example.com", template: "summer", chat: { target: "#chat-button" } })
 * `template` is the code of an embed template; an unknown code shows the default template.
 */
(function (global) {
  "use strict";

  var SOURCE = "nova-embed";
  var VERSION = 1;

  function init(config) {
    var baseUrl = new URL(config.baseUrl);
    var button = config.chat && config.chat.target ? document.querySelector(config.chat.target) : null;
    var listeners = {};
    var chat = null;

    var style = document.createElement("style");
    style.textContent =
      ".nova-chat{position:fixed;right:20px;bottom:90px;width:360px;height:520px;max-height:calc(100dvh - 110px);z-index:2147483000;background:#fff;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden}" +
      ".nova-chat iframe{width:100%;height:100%;border:0}" +
      ".nova-close{position:absolute;top:6px;right:8px;border:0;background:rgba(255,255,255,.25);border-radius:50%;width:28px;height:28px;padding:0;font:14px/1 sans-serif;color:#fff;cursor:pointer;z-index:1}" +
      "@media (max-width:480px){.nova-chat{inset:0;width:100%;height:100%;max-height:none;border-radius:0}}";
    document.head.appendChild(style);

    function emit(type, payload) {
      (listeners[type] || []).concat(listeners["*"] || []).forEach(function (listener) {
        // A failing host handler must not stop the SDK
        try {
          listener(payload, type);
        } catch (error) {
          console.error(error);
        }
      });
    }

    function open() {
      // Created on first open, then only hidden
      if (!chat) {
        var url = new URL("/embed/chat", baseUrl);
        url.searchParams.set("parentOrigin", location.origin);
        if (config.template) url.searchParams.set("template", config.template);

        var iframe = document.createElement("iframe");
        iframe.src = url.href;
        iframe.title = "Chat";
        var box = document.createElement("div");
        box.className = "nova-chat";
        var close = document.createElement("button");
        close.type = "button";
        close.className = "nova-close";
        close.textContent = "\u2715";
        close.setAttribute("aria-label", "Close");
        close.onclick = function () {
          box.hidden = true;
        };
        box.append(close, iframe);
        document.body.appendChild(box);
        chat = { box: box, iframe: iframe };
      }
      chat.box.hidden = false;
    }

    function toggle() {
      if (chat && !chat.box.hidden) chat.box.hidden = true;
      else open();
    }

    function onMessage(event) {
      // Only our iframe, only from the app origin
      if (event.origin !== baseUrl.origin) return;
      if (!chat || chat.iframe.contentWindow !== event.source) return;

      var data;
      try {
        data = JSON.parse(event.data);
      } catch (error) {
        return;
      }
      if (!data || data.source !== SOURCE || data.version !== VERSION) return;

      emit(data.type === "ready" ? "chat:ready" : data.type, data.payload);
    }

    if (button) button.addEventListener("click", toggle);
    window.addEventListener("message", onMessage);

    return {
      open: open,
      close: function () {
        if (chat) chat.box.hidden = true;
      },
      toggle: toggle,
      on: function (type, listener) {
        (listeners[type] = listeners[type] || []).push(listener);
      },
      destroy: function () {
        window.removeEventListener("message", onMessage);
        if (button) button.removeEventListener("click", toggle);
        if (chat) chat.box.remove();
        style.remove();
      },
    };
  }

  global.NovaEmbed = { init: init };
})(window);
