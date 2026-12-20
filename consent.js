// BirdieDice cookie banner and Google Analytics.
// Analytics loads only after the visitor taps Accept. The choice is kept on this phone.
(function () {
  var GA_ID = "G-N34J58PTBZ";
  var KEY = "birdie-dice-consent";
  var loaded = false;

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* Private tab: ask again next time. */ } }

  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  // Send an event only if the visitor said yes. Safe to call at any time.
  window.bdTrack = function (name, params) {
    if (loaded && window.gtag) window.gtag("event", name, params || {});
  };

  function removeBanner() {
    var b = document.getElementById("bd-consent");
    if (b) b.parentNode.removeChild(b);
  }

  function showBanner() {
    removeBanner();
    var bar = document.createElement("div");
    bar.id = "bd-consent";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Cookie choice");
    bar.setAttribute("style",
      "position:fixed;left:12px;right:12px;bottom:12px;z-index:9998;max-width:560px;margin:0 auto;" +
      "background:#1f3a2c;color:#f6f1e4;border:1px solid rgba(227,183,76,0.5);border-radius:14px;" +
      "padding:14px 16px;padding-bottom:calc(14px + env(safe-area-inset-bottom, 0px));" +
      "box-shadow:0 8px 28px rgba(0,0,0,0.35);font:15px/1.4 'IBM Plex Sans',-apple-system,BlinkMacSystemFont,sans-serif");
    var p = document.createElement("p");
    p.setAttribute("style", "margin:0 0 10px");
    p.innerHTML = "May we use Google Analytics cookies to see how people find and use BirdieDice? Your game and scores never leave your phone. <a href=\"/privacy.html\" style=\"color:#e3b74c\">Privacy</a>";
    var row = document.createElement("div");
    row.setAttribute("style", "display:flex;gap:10px;flex-wrap:wrap");
    function btn(label, primary, choice) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.setAttribute("style",
        "font:600 15px/1 inherit;font-family:inherit;padding:11px 18px;border-radius:999px;cursor:pointer;" +
        (primary ? "background:#e3b74c;color:#1f3a2c;border:0" : "background:transparent;color:#f6f1e4;border:1px solid rgba(246,241,228,0.5)"));
      b.addEventListener("click", function () {
        setChoice(choice);
        removeBanner();
        if (choice === "yes") loadGA();
      });
      return b;
    }
    row.appendChild(btn("Accept", true, "yes"));
    row.appendChild(btn("No thanks", false, "no"));
    bar.appendChild(p);
    bar.appendChild(row);
    document.body.appendChild(bar);
  }

  // Lets the privacy page reopen the choice.
  window.bdCookieSettings = function () { showBanner(); };

  // Count clicks that matter, once the visitor has said yes.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("mailto:") === 0) window.bdTrack("generate_lead", { method: "email" });
    else if (href.indexOf("/play?install") === 0) window.bdTrack("install_click", {});
    else if (href === "/play" || href.indexOf("/play?") === 0 || href.indexOf("/play#") === 0) window.bdTrack("play_click", { location: location.pathname });
  });

  function start() {
    var choice = getChoice();
    if (choice === "yes") loadGA();
    else if (choice !== "no") showBanner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
