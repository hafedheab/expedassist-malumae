/* Maluma — boîte intégrable. Ajouter dans la page hôte :
     <script src="https://VOTRE-SITE/maluma/embed.js"></script>
   Options : data-inline="#conteneur" pour l'afficher dans un bloc au lieu d'un bouton flottant ;
             data-topics="0" si la page hôte affiche elle-même les sujets.
   API :  Maluma.open() · Maluma.close() · Maluma.ask("question") · Maluma.alert("snake") · Maluma.lang("ar") · Maluma.topic("Santé")
          Maluma.onReady(function (info) { info.fiches, info.topics = [{fr, ar, en, n, icon, art}] })
   Alertes : snake bite heat heatsigns water storm sand lost cold fatigue checklist sos sun power */
(function () {
  var s = document.currentScript, base = s.src.replace(/embed\.js.*$/, "");
  var inline = s.getAttribute("data-inline"), host = inline && document.querySelector(inline);
  var f = document.createElement("iframe");
  f.src = base + "index.html?embed=1&theme=" + (s.getAttribute("data-theme") || "auto") + (s.getAttribute("data-topics") === "0" ? "&topics=0" : "");
  f.title = "Maluma"; f.loading = "lazy"; f.allow = "microphone";
  var accent = s.getAttribute("data-color") || "#F2A922", ready = false, queue = [], info = null, waiters = [];
  function post(m) { if (ready) f.contentWindow.postMessage(m, "*"); else queue.push(m); }
  addEventListener("message", function (e) {
    if (e.source === f.contentWindow && e.data && e.data.maluma === "ready") {
      ready = true; info = { fiches: e.data.fiches, topics: e.data.topics || [] };
      var l = document.documentElement.lang; if (l === "fr" || l === "ar" || l === "en") f.contentWindow.postMessage({ maluma: "lang", lang: l }, "*");
      queue.splice(0).forEach(post);
      waiters.splice(0).forEach(function (cb) { cb(info); });
    }
  });
  var box, btn;
  if (host) { f.style.cssText = "display:block;width:100%;height:100%;min-height:480px;border:0;border-radius:inherit"; host.appendChild(f); }
  else {
    box = document.createElement("div");
    box.style.cssText = "position:fixed;z-index:99999;inset-inline-end:16px;bottom:84px;width:min(400px,calc(100vw - 32px));height:min(640px,calc(100vh - 110px));display:none;box-shadow:0 20px 60px rgba(0,0,0,.4);border-radius:20px;overflow:hidden;background:#FBEEDB";
    f.style.cssText = "width:100%;height:100%;border:0"; box.appendChild(f);
    btn = document.createElement("button"); btn.type = "button"; btn.setAttribute("aria-label", "Maluma");
    btn.style.cssText = "position:fixed;z-index:99999;inset-inline-end:16px;bottom:16px;width:56px;height:56px;border-radius:50%;border:0;background:" + accent + ";color:#1A1633;font:700 26px/1 serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35)";
    btn.textContent = "✶";
    btn.onclick = function () { api.toggle(); };
    document.body.appendChild(box); document.body.appendChild(btn);
  }
  var api = window.Maluma = {
    open: function () { if (box) box.style.display = "block"; },
    close: function () { if (box) box.style.display = "none"; },
    show: function (v) { if (btn) btn.style.display = v ? "" : "none"; if (!v) api.close(); },
    toggle: function () { if (box) box.style.display = box.style.display === "block" ? "none" : "block"; },
    ask: function (t) { api.open(); post({ maluma: "ask", text: t }); },
    alert: function (k) { api.open(); post({ maluma: "alert", kind: k }); },
    topic: function (name) { api.open(); post({ maluma: "topic", topic: name }); },
    lang: function (l) { post({ maluma: "lang", lang: l }); },
    onReady: function (cb) { if (info) cb(info); else waiters.push(cb); }
  };
})();
