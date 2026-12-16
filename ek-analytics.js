/* Google Analytics 4 do site do Elemental Knights.
 *
 * Para ligar: ponha o ID de medição (G-XXXXXXXXXX) em GA_ID. Vazio = nada é
 * carregado nem enviado.
 *
 * Privacidade (LGPD): usa o Modo de Consentimento do Google. Até o visitante
 * aceitar, o GA não grava cookies; ele só manda sinais anônimos, sem
 * identificar ninguém. A escolha fica salva neste navegador e pode ser
 * trocada no link "Cookies" do rodapé.
 *
 * Eventos enviados (além das visualizações de p\u00e1gina e da rolagem, que o GA4
 * j\u00e1 mede sozinho):
 *   tester_step      passos do teste da Play (step 1 = grupo, 2 = p\u00e1gina do
 *                    teste, 3 = loja); o 3 é a conversão principal
 *   play_store_click qualquer link para a loja da Play (inclui o passo 3)
 *   social_click     Instagram / TikTok / YouTube (network)
 *   contact_click    e-mail de contato
 *   section_view     seção do site que apareceu na tela (section = id)
 *   video_start / video_complete   vídeo de gameplay
 *   music_play       faixa da trilha sonora (track)
 *   faq_open         pergunta aberta (question)
 *   page_not_found   p\u00e1gina 404 (path)
 */
/* Origem até a Play (15/12): quem chega com ?utm_source=... (ex.: bio do
 * Instagram) leva essa etiqueta para o link da Google Play, no parâmetro
 * "referrer". Assim a Play Console mostra de onde veio cada instalação.
 * Sem etiqueta na entrada, vai utm_source=site. Vale para a visita toda
 * (sessionStorage), mesmo trocando de página. Roda mesmo sem o GA. */
(function () {
  "use strict";
  var KEY = "ek_utm", PLAY = "play.google.com/store/apps/details";
  var tags = null;
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("utm_source")) {
      tags = {};
      ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
        var v = q.get(k);
        if (v) tags[k] = v.slice(0, 60);
      });
      sessionStorage.setItem(KEY, JSON.stringify(tags));
    } else {
      tags = JSON.parse(sessionStorage.getItem(KEY) || "null");
    }
  } catch (e) { tags = null; }
  if (!tags) tags = { utm_source: "site", utm_medium: "referral" };
  if (!tags.utm_medium) tags.utm_medium = "referral";
  var parts = [];
  for (var k in tags) parts.push(k + "=" + encodeURIComponent(tags[k]));
  var ref = encodeURIComponent(parts.join("&"));

  function tagLinks() {
    document.querySelectorAll('a[href*="' + PLAY + '"]').forEach(function (a) {
      var h = a.getAttribute("href");
      if (h.indexOf("referrer=") >= 0) return;
      a.setAttribute("href", h + (h.indexOf("?") >= 0 ? "&" : "?") + "referrer=" + ref);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tagLinks);
  else tagLinks();
})();

(function () {
  "use strict";
  var GA_ID = "G-E24W9GQD96";
  if (!GA_ID) return;

  var KEY = "ek_consent";
  var w = window, d = document;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* modo privado */ }
  }

  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  w.gtag = gtag;

  var granted = stored() === "granted";
  gtag("consent", "default", {
    analytics_storage: granted ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500
  });
  gtag("js", new Date());
  gtag("config", GA_ID);

  var s = d.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  d.head.appendChild(s);

  function ev(name, params) { gtag("event", name, params || {}); }

  // ---------- aviso de cookies ----------
  function banner() {
    if (d.getElementById("ek-consent")) return;
    var b = d.createElement("div");
    b.id = "ek-consent";
    b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "Cookies");
    b.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;" +
      "box-sizing:border-box;width:calc(100% - 32px);max-width:560px;" +
      "background:#17121f;color:#efe6d2;border:1px solid #5a4a2a;border-radius:10px;padding:14px 16px;" +
      "font:14px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)";
    var p = d.createElement("p");
    p.style.cssText = "margin:0 0 10px";
    // acentos em \u para não depender da codificação da p\u00e1gina
    p.innerHTML = "Usamos cookies de an\u00e1lise para saber quais partes do site ajudam mais. Nada de an\u00fancios. " +
      '<a href="https://irontyro.github.io/privacidade.html" style="color:#e9c46a">Privacidade</a>';
    var row = d.createElement("div");
    row.style.cssText = "display:flex;gap:10px;justify-content:flex-end";
    function btn(label, primary, val) {
      var x = d.createElement("button");
      x.type = "button";
      x.textContent = label;
      x.style.cssText = "cursor:pointer;border-radius:8px;padding:8px 14px;font:600 14px system-ui,sans-serif;" +
        (primary ? "background:#e9c46a;color:#1a1208;border:0" : "background:transparent;color:#efe6d2;border:1px solid #6b5a3a");
      x.addEventListener("click", function () {
        store(val);
        gtag("consent", "update", { analytics_storage: val });
        b.remove();
      });
      return x;
    }
    b.appendChild(p);
    row.appendChild(btn("Recusar", false, "denied"));
    row.appendChild(btn("Aceitar", true, "granted"));
    b.appendChild(row);
    d.body.appendChild(b);
  }

  // ---------- eventos ----------
  function where(el) {
    var sec = el.closest && el.closest("section[id], header, footer");
    if (!sec) return "page";
    return sec.id || sec.tagName.toLowerCase();
  }

  function onClick(e) {
    var a = e.target.closest && e.target.closest("a, [data-ek-cookies]");
    if (!a) return;
    if (a.hasAttribute("data-ek-cookies")) {
      e.preventDefault();
      banner();
      return;
    }
    var href = a.getAttribute("href") || "";
    var loc = where(a);
    if (href.indexOf("groups.google.com") >= 0) {
      ev("tester_step", { step: 1, link_location: loc });
    } else if (href.indexOf("play.google.com/apps/testing") >= 0) {
      ev("tester_step", { step: 2, link_location: loc });
    } else if (href.indexOf("play.google.com/store/apps") >= 0) {
      ev("play_store_click", { link_location: loc });
    } else if (href.indexOf("instagram.com") >= 0) {
      ev("social_click", { network: "instagram", link_location: loc });
    } else if (href.indexOf("tiktok.com") >= 0) {
      ev("social_click", { network: "tiktok", link_location: loc });
    } else if (href.indexOf("youtube.com") >= 0) {
      ev("social_click", { network: "youtube", link_location: loc });
    } else if (href.indexOf("mailto:") === 0) {
      ev("contact_click", { link_location: loc });
    }
  }

  function watchSections() {
    if (!("IntersectionObserver" in w)) return;
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var id = en.target.id;
        if (en.isIntersecting && !seen[id]) {
          seen[id] = true;
          ev("section_view", { section: id });
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.4 });
    d.querySelectorAll("main section[id]").forEach(function (sec) { io.observe(sec); });
  }

  function watchMedia() {
    d.querySelectorAll("video").forEach(function (v) {
      var name = (v.querySelector("source") || v).getAttribute("src") || "video";
      v.addEventListener("play", function () { ev("video_start", { video_title: name }); }, { once: true });
      v.addEventListener("ended", function () { ev("video_complete", { video_title: name }); }, { once: true });
    });
    d.querySelectorAll("audio").forEach(function (au) {
      var fig = au.closest("figure");
      var t = fig && fig.querySelector("figcaption b");
      var name = t ? t.textContent : (au.getAttribute("src") || "audio");
      au.addEventListener("play", function () { ev("music_play", { track: name }); }, { once: true });
    });
    d.querySelectorAll("details").forEach(function (q) {
      var sum = q.querySelector("summary");
      q.addEventListener("toggle", function () {
        if (q.open && sum) ev("faq_open", { question: sum.textContent.trim().slice(0, 100) });
      });
    });
  }

  function start() {
    d.addEventListener("click", onClick, true);
    watchSections();
    watchMedia();
    if (d.body && d.body.getAttribute("data-page") === "404") {
      ev("page_not_found", { path: location.pathname + location.search });
    }
    if (stored() === null) banner();
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start);
  else start();
})();
