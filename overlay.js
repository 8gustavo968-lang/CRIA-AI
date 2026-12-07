/* Cria Overlay UI - dark red minimalista, sem conectores */
(function () {
  if (window.__CRIA_OVERLAY__) return;
  window.__CRIA_OVERLAY__ = true;

  function el(tag, style, html) {
    var n = document.createElement(tag);
    if (style) Object.assign(n.style, style);
    if (html != null) n.innerHTML = html;
    return n;
  }

  function uid() {
    try { return localStorage.getItem("cria_user_id") || "eu"; } catch (e) { return "eu"; }
  }
  function setUid(v) {
    try { localStorage.setItem("cria_user_id", v); } catch (e) {}
  }
  function chatsKey() { return "cria_chats_v1_" + uid(); }
  function loadChats() {
    try { var a = JSON.parse(localStorage.getItem(chatsKey()) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveChats(list) {
    try { localStorage.setItem(chatsKey(), JSON.stringify(list || [])); } catch (e) {}
  }

  // Barra fixa canto superior direito — limpa, sem sobrepor header
  var bar = el("div", {
    position: "fixed", top: "12px", right: "12px", zIndex: "99999",
    display: "flex", gap: "8px", flexWrap: "nowrap", alignItems: "center",
    padding: "6px", borderRadius: "16px",
    background: "rgba(10,10,12,0.75)", border: "1px solid #26262f",
    backdropFilter: "blur(12px)", boxShadow: "0 8px 28px rgba(0,0,0,0.45)"
  });

  function btn(label, title, onClick) {
    var b = el("button", {
      width: "40px", height: "40px", borderRadius: "12px",
      border: "1px solid #2a2a32", background: "linear-gradient(180deg,#16161c,#0f0f14)",
      color: "#e63946", cursor: "pointer", fontSize: "17px",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "0", transition: "transform .15s, border-color .15s, box-shadow .15s",
      boxShadow: "0 2px 10px rgba(0,0,0,0.35)"
    }, label);
    b.title = title;
    b.type = "button";
    b.onmouseenter = function () {
      b.style.transform = "translateY(-1px)";
      b.style.borderColor = "#e63946";
      b.style.boxShadow = "0 4px 16px rgba(230,57,70,0.25)";
    };
    b.onmouseleave = function () {
      b.style.transform = "none";
      b.style.borderColor = "#2a2a32";
      b.style.boxShadow = "0 2px 10px rgba(0,0,0,0.35)";
    };
    b.onclick = onClick;
    return b;
  }

  function modal(title, bodyNode) {
    var mask = el("div", {
      position: "fixed", inset: "0", background: "rgba(0,0,0,0.78)", zIndex: "100000",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    });
    var box = el("div", {
      background: "#121216", border: "1px solid #2a2a32", borderRadius: "18px",
      padding: "18px", width: "100%", maxWidth: "400px", maxHeight: "80vh", overflowY: "auto", color: "#f2f2f4",
      boxShadow: "0 16px 48px rgba(0,0,0,0.6)"
    });
    var h = el("p", { margin: "0 0 12px", color: "#e63946", fontWeight: "700", fontSize: "16px" }, title);
    box.appendChild(h);
    box.appendChild(bodyNode);
    mask.appendChild(box);
    mask.onclick = function (e) { if (e.target === mask) mask.remove(); };
    document.body.appendChild(mask);
    return mask;
  }

  bar.appendChild(btn("👤", "Login", function () {
    var body = el("div");
    body.innerHTML =
      '<p style="color:#9a9aa8;font-size:12px;margin:0 0 10px">Login local neste aparelho. PIN opcional.</p>' +
      '<input id="cria-ov-user" placeholder="usuario" style="width:100%;margin-bottom:8px;padding:10px;border-radius:10px;border:1px solid #2a2a32;background:#0a0a0c;color:#fff;box-sizing:border-box"/>' +
      '<input id="cria-ov-pin" type="password" placeholder="PIN opcional" style="width:100%;margin-bottom:8px;padding:10px;border-radius:10px;border:1px solid #2a2a32;background:#0a0a0c;color:#fff;box-sizing:border-box"/>' +
      '<p id="cria-ov-err" style="color:#ff6b6b;font-size:12px;min-height:16px"></p>' +
      '<div style="display:flex;gap:8px">' +
      '<button id="cria-ov-enter" style="flex:1;padding:10px;border-radius:10px;border:none;background:linear-gradient(135deg,#e63946,#c1121f);color:#0a0a0c;font-weight:700;cursor:pointer">Entrar</button>' +
      '<button id="cria-ov-out" style="flex:1;padding:10px;border-radius:10px;border:1px solid #2a2a32;background:transparent;color:#fff;cursor:pointer">Sair</button>' +
      '</div>' +
      '<p style="color:#9a9aa8;font-size:11px;margin-top:10px">Atual: <b style="color:#fff">' + uid() + '</b></p>';
    var m = modal("Login", body);
    body.querySelector("#cria-ov-enter").onclick = function () {
      var name = (body.querySelector("#cria-ov-user").value || "").trim().toLowerCase().replace(/[^a-z0-9_\-]/g, "").slice(0, 24);
      var pin = body.querySelector("#cria-ov-pin").value || "";
      var err = body.querySelector("#cria-ov-err");
      if (!name) { err.textContent = "Digite um usuario"; return; }
      try {
        var sk = "cria_pin_" + name;
        var saved = localStorage.getItem(sk);
        if (saved && saved !== pin) { err.textContent = "PIN incorreto"; return; }
        if (!saved && pin) localStorage.setItem(sk, pin);
        setUid(name);
        m.remove();
        alert("Logado como " + name);
      } catch (e) { err.textContent = String(e.message || e); }
    };
    body.querySelector("#cria-ov-out").onclick = function () {
      setUid("eu");
      m.remove();
    };
  }));

  bar.appendChild(btn("💬", "Historico", function () {
    var body = el("div");
    var list = loadChats();
    if (!list.length) {
      body.innerHTML = '<p style="color:#9a9aa8;font-size:13px">Nenhuma conversa salva ainda.</p>';
    } else {
      list.forEach(function (c) {
        var row = el("div", {
          border: "1px solid #1c1c24", borderRadius: "12px", padding: "10px", marginBottom: "8px", background: "#0a0a0c"
        });
        row.innerHTML = '<div style="color:#f2f2f4;font-size:13px">' + (c.title || "Conversa") + '</div>' +
          '<div style="color:#6e6e7a;font-size:11px;margin-top:4px">' + (c.updated ? new Date(c.updated).toLocaleString() : "") + '</div>';
        body.appendChild(row);
      });
    }
    var clear = el("button", {
      marginTop: "12px", width: "100%", padding: "10px", borderRadius: "10px",
      border: "1px solid #2a2a32", background: "#0a0a0c", color: "#ff6b6b", cursor: "pointer"
    }, "Apagar lista de historico");
    clear.onclick = function () {
      if (confirm("Apagar historico salvo?")) { saveChats([]); body.innerHTML = "<p style='color:#9a9aa8'>Vazio.</p>"; }
    };
    body.appendChild(clear);
    modal("Historico", body);
  }));

  var fileInput = el("input");
  fileInput.type = "file";
  fileInput.accept = "image/*,.txt,.md,.csv,.json,.log,text/*";
  fileInput.style.display = "none";
  fileInput.id = "cria-overlay-file";
  document.documentElement.appendChild(fileInput);
  fileInput.onchange = function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    if (f.size > 12e6) { alert("Max 12MB"); return; }
    var reader = new FileReader();
    var isImg = /^image\//.test(f.type);
    var isText = /^text\//.test(f.type) || /\.(txt|md|csv|json|log)$/i.test(f.name);
    reader.onload = function () {
      try {
        if (isImg) {
          var d = String(reader.result || "");
          var m = d.match(/^data:([^;]+);base64,(.+)$/);
          if (!m) { alert("Falha na imagem"); return; }
          window.__criaPendingFile = { kind: "image", name: f.name, mime: m[1], data: m[2] };
          alert("Imagem anexada: " + f.name);
        } else if (isText) {
          window.__criaPendingFile = { kind: "text", name: f.name, text: String(reader.result || "").slice(0, 80000) };
          alert("Arquivo anexado: " + f.name);
        } else {
          window.__criaPendingFile = { kind: "meta", name: f.name, mime: f.type || "bin", size: f.size };
          alert("Arquivo anexado: " + f.name);
        }
      } catch (e) { alert(e.message); }
    };
    if (isImg) reader.readAsDataURL(f);
    else if (isText) reader.readAsText(f);
    else reader.readAsDataURL(f);
  };
  bar.appendChild(btn("📎", "Arquivo", function () { fileInput.click(); }));

  function mount() {
    if (!document.body) return setTimeout(mount, 50);
    // remove barras antigas se existirem (evita botão duplicado por trás)
    var old = document.getElementById("cria-overlay-bar");
    if (old && old !== bar) old.remove();
    document.querySelectorAll("[id^='cria-overlay']").forEach(function (n) {
      if (n !== bar && n !== fileInput && n.id !== "cria-overlay-file") {
        try { if (n.tagName === "DIV" && n.querySelectorAll("button").length) n.remove(); } catch (e) {}
      }
    });
    if (!document.getElementById("cria-overlay-bar")) {
      bar.id = "cria-overlay-bar";
      document.body.appendChild(bar);
    }
  }
  mount();
  document.addEventListener("DOMContentLoaded", mount);
  // limpa texto residual do jarvis se vazou no DOM
  setTimeout(function () {
    try {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && /CRIA_JARVIS_PANEL/.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(/\s*\/\*\s*CRIA_JARVIS_PANEL\s*\*\/\s*/g, "");
        }
      }
    } catch (e) {}
  }, 1500);
})();
