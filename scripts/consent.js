(() => {
  const copy = {
    es: ["Ajustes de cookies", "¿Nos permites usar cookies de Google Analytics para saber qué páginas se visitan y mejorar la web?", "Más información", "Rechazar", "Aceptar"],
    en: ["Cookie settings", "May we use Google Analytics cookies to see which pages people visit and improve our website?", "Learn more", "Reject", "Accept"],
  };
  const cookie = "ono_analytics";
  const readChoice = () => document.cookie.split("; ").find(item => item.startsWith(cookie + "="))?.split("=")[1];
  let loaded = false;

  function startAnalytics() {
    if (loaded || ["localhost", "127.0.0.1"].includes(location.hostname)) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-5SMWCCKN";
    document.head.append(script);
  }

  const settings = document.createElement("button");
  settings.className = "cookie-settings";
  document.querySelector(".c-footer__meta").append(" · ", settings);
  const panel = document.createElement("aside");
  panel.className = "cookie-panel";
  panel.innerHTML = '<p></p><a href="/privacy"></a><div><button></button><button></button></div>';
  const [reject, accept] = panel.querySelectorAll("button");
  function translate() {
    const [label, message, info, no, yes] = copy[document.documentElement.lang] || copy.en;
    settings.textContent = label;
    panel.setAttribute("aria-label", label);
    panel.querySelector("p").textContent = message;
    panel.querySelector("a").textContent = info;
    reject.textContent = no;
    accept.textContent = yes;
  }
  translate();
  document.addEventListener("languagechange", translate);
  const choice = readChoice();
  panel.hidden = choice === "yes" || choice === "no";
  document.body.append(panel);
  if (choice === "yes") startAnalytics();

  settings.onclick = () => {
    panel.hidden = false;
    reject.focus();
  };
  function choose(value) {
    document.cookie = cookie + "=" + value + "; Path=/; Max-Age=15552000; SameSite=Lax" +
      (location.protocol === "https:" ? "; Secure" : "");
    panel.hidden = true;
    if (value === "yes") {
      startAnalytics();
      return;
    }
    for (const item of document.cookie.split("; ")) {
      const name = item.split("=")[0];
      if (!/^_ga($|_)/.test(name)) continue;
      document.cookie = name + "=; Path=/; Max-Age=0";
      document.cookie = name + "=; Path=/; Max-Age=0; Domain=onobikeshop.com";
    }
    if (loaded) location.reload();
  }
  reject.onclick = () => choose("no");
  accept.onclick = () => choose("yes");
  window.addEventListener("pageshow", () => {
    if (loaded && readChoice() !== "yes") location.reload();
  });
})();
