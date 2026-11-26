/* =====================================================================
   contact.js
   1) Contact form  ->  Google Sheet (Google Apps Script web app)
   2) Mobile menu helpers (overlay par click / Esc / resize par band)
   features.js ke BAAD load karein.
   ===================================================================== */
(function () {
  "use strict";

  /* ---- YAHAN APNA Apps Script Web App URL PASTE KAREIN (/exec par khatam hota hai) ---- */
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby0Sktvtu36tDDTJmKk1w43feej9CUQJAaA46T_xemfAYHH_XBHmz_v_KFAY7B5LoaA/exec';

  /* ============================ CONTACT FORM ============================ */
  var form = document.getElementById("form");

  if (form) {
    var btn = form.querySelector(".submit-button");
    var btnLabel = btn ? btn.textContent : "Submit";
    var sending = false;

    var nameEl = form.querySelector('[name="name"]');
    var emailEl = form.querySelector('[name="email"]');
    var msgEl = form.querySelector('[name="message"]');

    // status message (success / error)
    var statusEl = document.createElement("p");
    statusEl.className = "form-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    form.appendChild(statusEl);

    // honeypot: bots bhar dete hain, insaan ko nazar nahi aata
    var trap = document.createElement("input");
    trap.type = "text";
    trap.name = "website";
    trap.tabIndex = -1;
    trap.autocomplete = "off";
    trap.setAttribute("aria-hidden", "true");
    trap.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
    form.appendChild(trap);

    function setStatus(text, type) {
      statusEl.textContent = text;
      statusEl.className = "form-status" + (type ? " " + type : "");
    }
    function mark(el, bad) {
      if (el) el.classList.toggle("invalid", bad);
    }
    function setSending(on) {
      sending = on;
      if (!btn) return;
      btn.disabled = on;
      btn.textContent = on ? "Sending..." : btnLabel;
    }

    [nameEl, emailEl, msgEl].forEach(function (el) {
      if (el) el.addEventListener("input", function () { mark(el, false); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sending) return;

      var name = nameEl.value.trim();
      var email = emailEl.value.trim();
      var message = msgEl.value.trim();

      var okName = name.length >= 2;
      var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      var okMsg = message.length >= 5;
      mark(nameEl, !okName);
      mark(emailEl, !okEmail);
      mark(msgEl, !okMsg);

      if (!okName || !okEmail || !okMsg) {
        setStatus("Please enter a valid name, email and message.", "err");
        return;
      }

      // bot pakda gaya: chup-chap success dikha do, sheet mein kuch na jaye
      if (trap.value) {
        form.reset();
        setStatus("Thank you! Your message has been sent.", "ok");
        return;
      }

      if (SCRIPT_URL.indexOf("PASTE_") === 0) {
        setStatus("Form setup incomplete: Web App URL missing in contact.js", "err");
        console.error("contact.js: SCRIPT_URL set karein.");
        return;
      }

      setSending(true);
      setStatus("", "");

      var data = new URLSearchParams();
      data.append("name", name);
      data.append("email", email);
      data.append("message", message);
      data.append("page", window.location.href);

      var controller = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () {
        if (controller) controller.abort();
      }, 20000);

      fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", // Apps Script par CORS ki problem se bachne ke liye
        body: data,
        signal: controller ? controller.signal : undefined
      })
        .then(function () {
          form.reset();
          setStatus("Thank you! Your message has been sent. We will contact you soon.", "ok");
        })
        .catch(function (err) {
          console.error(err);
          setStatus("Could not send. Check your internet and try again.", "err");
        })
        .then(function () {
          clearTimeout(timer);
          setSending(false);
        });
    });
  }

  /* ========================= MOBILE MENU HELPERS ========================= */
  var header = document.querySelector("header");
  function closeMenu() {
    document.body.classList.remove("show-mobile-menu");
  }
  // dark overlay (menu ke bahar) par click = menu band
  if (header) {
    header.addEventListener("click", function (e) {
      if (e.target === header) closeMenu();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) closeMenu();
  });
})();
