(function () {
  "use strict";
  var root = document.documentElement, C = window.CONTACT || {};
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var say = {}, sayers = [];
  function t(en, pt) { return root.lang === "en" ? en : pt; }
  function hint(k, en, pt) { say[k] = [en, pt]; $('[data-hint="' + k + '"]').textContent = t(en, pt); }

  /* Contacts: only the ones filled in config.js */
  function add(label, href) {
    var a = document.createElement("a");
    a.className = "btn"; a.textContent = label; a.href = href;
    if (href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
    $("#links").appendChild(a);
    return a;
  }
  if (C.whatsapp) (function () {
    var a = add("WhatsApp", "https://wa.me/" + C.whatsapp);
    sayers.push(function () {
      a.href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(t("Hi! I saw your portfolio and I'd like a website for my business.", "Oi! Vi seu portfólio e quero um site para o meu negócio."));
    });
  })();
  if (C.instagram) add("Instagram", "https://www.instagram.com/" + C.instagram + "/");
  if (C.email) add(C.email, "mailto:" + C.email);
  if (C.photo) {
    var me = new Image();
    me.onload = function () { $("#face").replaceChildren(me); };
    me.alt = "Nycolas"; me.src = C.photo;
  }

  /* Form: goes to Formspree if set, otherwise opens an email, otherwise WhatsApp */
  (function () {
    var form = $("#form"), note = $("#form-note"), msg = null;
    var way = C.formspree ? "post" : C.email ? "mail" : "zap";
    var hints = {
      post: ["", ""],
      mail: ["This opens your email app with the message ready to send.", "Abre o seu e-mail com a mensagem pronta para enviar."],
      zap: ["This opens WhatsApp with the message ready to send.", "Abre o WhatsApp com a mensagem pronta para enviar."]
    };
    function tell(m) { msg = m; note.textContent = t(m[0], m[1]); }
    sayers.push(function () { tell(msg || hints[way]); });
    if (way === "post") { $("#reply").hidden = false; form.elements.reply.required = true; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, v = function (n) { return f[n].value.trim(); };
      var subject = t("Free demo: ", "Demo grátis: ") + v("business");
      var text = t("Hi! I'd like a free demo for my business.", "Oi! Quero uma demo grátis para o meu negócio.") + "\n\n" +
        t("Name: ", "Nome: ") + v("name") + "\n" + t("Business: ", "Negócio: ") + v("business") + "\n" + t("City: ", "Cidade: ") + v("city") + "\n\n" + v("message");
      if (way === "mail") location.href = "mailto:" + C.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
      else if (way === "zap") window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      else {
        var b = form.querySelector("button"), data = new FormData(form);
        data.append("_subject", subject);
        b.disabled = true; tell(["Sending…", "Enviando…"]);
        fetch("https://formspree.io/f/" + C.formspree, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw 0; form.reset(); tell(["Got it. I’ll write back soon.", "Recebi. Respondo em breve."]); })
          .catch(function () { tell(["That didn’t go through. Try again, or use the WhatsApp button.", "Não foi enviado. Tente de novo ou use o botão do WhatsApp."]); })
          .then(function () { b.disabled = false; });
      }
    });
  })();

  /* The window sign: whatever you type is lettered in gold leaf, sized to fit the glass */
  (function () {
    var glass = $("#glass"), gilt = $("#gilt"), biz = $("#biz");
    function split(s) {
      var w = s.split(" "), best = [s], gap = 1e9;
      if (s.length < 10) return best;
      for (var i = 1; i < w.length; i++) {
        var a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), d = Math.abs(a.length - b.length);
        if (d < gap) { gap = d; best = [a, b]; }
      }
      return best;
    }
    function draw() {
      var s = biz.value.trim().replace(/\s+/g, " ") || t("Your name here", "Seu nome aqui");
      gilt.replaceChildren.apply(gilt, split(s.toLocaleUpperCase()).map(function (l) {
        var e = document.createElement("span"); e.className = "foil"; e.textContent = l; e.dataset.t = l; return e;
      }));
      gilt.classList.toggle("marks", /Q/i.test(s) || s.normalize("NFD") !== s);
      fit();
    }
    function fit() {
      gilt.style.fontSize = "100px";
      var lines = [].slice.call(gilt.children), wide = Math.max.apply(null, lines.map(function (e) { return e.offsetWidth; }));
      var box = getComputedStyle(glass), room = glass.clientWidth - parseFloat(box.paddingLeft) * 2, tall = glass.clientHeight - parseFloat(box.paddingTop) * 2;
      gilt.style.fontSize = Math.floor(Math.min(100 * room / wide, tall / lines.length / (gilt.classList.contains("marks") ? 1.2 : 0.92))) + "px";
      wide = Math.max.apply(null, lines.map(function (e) { return e.offsetWidth; })); /* small letters are cut wider: measure again */
      if (wide > room) gilt.style.fontSize = Math.floor(parseFloat(gilt.style.fontSize) * room / wide) + "px";
    }
    biz.addEventListener("input", function () { draw(); glass.style.setProperty("--shine", (biz.value.length * 17 % 100) + "%"); });
    glass.addEventListener("pointermove", function (e) {
      var r = glass.getBoundingClientRect();
      glass.style.setProperty("--shine", (100 * (e.clientX - r.left) / r.width).toFixed(1) + "%");
    });
    $("#try").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = $("#form").elements;
      f.business.value = biz.value.trim();
      $("#contact").scrollIntoView();
      f.name.focus({ preventScroll: true });
    });
    sayers.push(draw);
    if (document.fonts) document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
  })();

  /* Bravus: each tap plays one punch, frame by frame */
  var punch = $("#punch");
  if (punch) (function () {
    var img = punch.querySelector("img"), hits = 0, busy = false, turn = 0;
    var moves = [["0160", "0184", "0200", "0216", "0232!", "0240", "0256", "0160", "0128"], ["0976", "0992", "1000!", "1008", "1024", "0160", "0128"]];
    var cache = {};
    function load() {
      moves.join().replace(/!/g, "").split(",").forEach(function (f) {
        if (!cache[f]) { cache[f] = new Image(); cache[f].src = "img/bravus/g" + f + ".webp"; }
      });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: "600px" });
      io.observe(punch);
    } else load();
    punch.addEventListener("click", function () {
      if (busy) return;
      load(); busy = true; hits++;
      var seq = moves[turn++ % 2], i = 0;
      (function step() {
        var f = seq[i], boom = f.slice(-1) === "!";
        img.src = "img/bravus/g" + f.replace("!", "") + ".webp";
        if (boom) {
          punch.classList.remove("boom"); void punch.offsetWidth; punch.classList.add("boom");
          hint("bravus", hits === 1 ? "Good one. Again!" : hits + " punches.", hits === 1 ? "Boa! De novo!" : hits + " golpes.");
        }
        if (++i < seq.length) setTimeout(step, boom ? 130 : 60); else busy = false;
      })();
    });
  })();

  /* Vokta: the sign lights up during opening hours */
  var hour = $("#hour");
  function sign() {
    var v = +hour.value, h = Math.floor(v / 2), m = v % 2 ? "30" : "00", open = v >= 16 && v < 42;
    $("#shop").classList.toggle("open", open);
    $("#sign").textContent = open ? t("Open", "Aberto") : t("Closed", "Fechado");
    $("#clock").textContent = t((h % 12 || 12) + ":" + m + (h < 12 ? " AM" : " PM"), h + "h" + (v % 2 ? "30" : ""));
    hour.setAttribute("aria-valuetext", $("#clock").textContent + ", " + $("#sign").textContent);
  }
  hour.addEventListener("input", sign);
  sayers.push(sign);

  /* One Academy: a swinging bag, and a new belt every few hits */
  (function () {
    var belts = [[0, "#f4f4f2", "White", "branca"], [3, "#1f5fd0", "Blue", "azul"], [6, "#6b2fa0", "Purple", "roxa"], [9, "#6f4323", "Brown", "marrom"], [12, "#141518", "Black", "preta"]];
    var swing = $("#swing"), belt = $("#belt"), bag = $("#bag"), a = 0, v = 0, on = false, hits = 0;
    function tick() {
      v += -a * 0.018; v *= 0.975; a += v;
      swing.style.transform = "rotate(" + a.toFixed(2) + "deg)";
      if (Math.abs(a) + Math.abs(v) > 0.02) requestAnimationFrame(tick); else on = false;
    }
    bag.addEventListener("click", function (e) {
      var r = bag.getBoundingClientRect();
      v += e.detail && e.clientX > r.left + r.width / 2 ? -1.1 : 1.1;
      v = Math.max(-1.6, Math.min(1.6, v));
      if (!on && !calm.matches) { on = true; tick(); }
      hits++;
      var i = belts.length - 1;
      while (hits < belts[i][0]) i--;
      var b = belts[i], n = belts[i + 1], left = n ? n[0] - hits : 0;
      belt.style.setProperty("--belt", b[1]);
      belt.classList.toggle("black", !n);
      if (!n) hint("one", "Black belt! In real life it takes years.", "Faixa preta! Na vida real leva anos.");
      else hint("one", b[2] + " belt. " + left + (left === 1 ? " hit" : " hits") + " to " + n[2].toLowerCase() + ".", "Faixa " + b[3] + ". " + (left === 1 ? "Falta 1 golpe" : "Faltam " + left + " golpes") + " para a " + n[3] + ".");
    });
  })();

  /* Young Guardians: six numbered punches, one side of the shield each */
  (function () {
    var names = [["Jab", "Jab"], ["Cross", "Direto"], ["Lead hook", "Cruzado da frente"], ["Rear hook", "Cruzado de trás"], ["Lead uppercut", "Uppercut da frente"], ["Rear uppercut", "Uppercut de trás"]];
    var sides = all("#sides path"), count = $("#count"), n = 0;
    $("#mitt").addEventListener("click", function () {
      if (n === 6) { n = 0; sides.forEach(function (s) { s.classList.remove("on"); }); }
      sides[n].classList.add("on");
      var p = names[n]; n++;
      count.textContent = n; count.setAttribute("class", "num");
      hint("yg", n + ". " + p[0] + (n === 6 ? ". That’s all six!" : ""), n + ". " + p[1] + (n === 6 ? ". São os seis!" : ""));
    });
  })();

  /* Language: English unless the link says ?lang=pt. The address follows the switch, so a shared link opens in the same language */
  function setLang(l) {
    root.lang = l;
    document.title = t("NYRE CODEX: websites for local businesses", "NYRE CODEX: sites para negócios locais");
    all("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    Object.keys(say).forEach(function (k) { hint(k, say[k][0], say[k][1]); });
    sayers.forEach(function (f) { f(); });
    $('meta[name="description"]').content = t("Custom websites for local businesses. See a free demo of yours before you pay.", "Sites personalizados para negócios locais. Veja uma demo grátis do seu antes de pagar.");
    var u = new URL(location.href);
    u.searchParams.set("lang", l === "en" ? "en" : "pt");
    try { history.replaceState(null, "", u); } catch (e) {}
  }
  all("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  var asked = new URLSearchParams(location.search).get("lang") || "en";
  setLang(asked.toLowerCase().indexOf("pt") === 0 ? "pt-BR" : "en");
})();
