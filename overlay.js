/* Cria Overlay - botões emoji casuais, dark red */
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

  var bar = el("div", {
    position: "fixed", top: "10px", right: "10px", zIndex: "99999",
    display: "flex", gap: "6px", flexWrap: "nowrap", alignItems: "center"
  });

  function btn(emoji, title, onClick) {
    var b = el("button", {
      width: "44px", height: "44px", borderRadius: "50%",
      border: "none", background: "rgba(20,12,14,0.85)",
      color: "#fff", cursor: "pointer", fontSize: "22px",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "0", boxShadow: "0 4px 18px rgba(0,0,0,0.45)",
      backdropFilter: "blur(10px)", transition: "transform .12s, box-shadow .12s"
    }, emoji);
    b.title = title;
    b.type = "button";
    b.onmouseenter = function () {
      b.style.transform = "scale(1.08)";
      b.style.boxShadow = "0 0 0 2px #e63946, 0 6px 20px rgba(230,57,70,0.35)";
    };
    b.onmouseleave = function () {
      b.style.transform = "scale(1)";
      b.style.boxShadow = "0 4px 18px rgba(0,0,0,0.45)";
    };
    b.onclick = onClick;
    return b;
  }

  function modal(title, bodyNode) {
    var mask = el("div", {
      position: "fixed", inset: "0", background: "rgba(0,0,0,0.8)", zIndex: "100000",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    });
    var box = el("div", {
      background: "#121216", border: "1px solid #2a2a32", borderRadius: "20px",
      padding: "18px", width: "100%", maxWidth: "380px", maxHeight: "80vh", overflowY: "auto", color: "#f2f2f4",
      boxShadow: "0 16px 48px rgba(0,0,0,0.65)"
    });
    var h = el("p", { margin: "0 0 12px", color: "#e63946", fontWeight: "700", fontSize: "17px" }, title);
    box.appendChild(h);
    box.appendChild(bodyNode);
    mask.appendChild(box);
    mask.onclick = function (e) { if (e.target === mask) mask.remove(); };
    document.body.appendChild(mask);
    return mask;
  }

  bar.appendChild(btn("😎", "Login", function () {
    var body = el("div");
    body.innerHTML =
      '<p style="color:#9a9aa8;font-size:13px;margin:0 0 10px">login local no bagulho. pin se quiser.</p>' +
      '<input id="cria-ov-user" placeholder="teu nick" style="width:100%;margin-bottom:8px;padding:12px;border-radius:12px;border:1px solid #2a2a32;background:#0a0a0c;color:#fff;box-sizing:border-box;font-size:15px"/>' +
      '<input id="cria-ov-pin" type="password" placeholder="pin (opcional)" style="width:100%;margin-bottom:8px;padding:12px;border-radius:12px;border:1px solid #2a2a32;background:#0a0a0c;color:#fff;box-sizing:border-box;font-size:15px"/>' +
      '<p id="cria-ov-err" style="color:#ff6b6b;font-size:12px;min-height:16px"></p>' +
      '<div style="display:flex;gap:8px">' +
      '<button id="cria-ov-enter" style="flex:1;padding:12px;border-radius:12px;border:none;background:linear-gradient(135deg,#e63946,#c1121f);color:#0a0a0c;font-weight:800;cursor:pointer;font-size:15px">entrar 🔥</button>' +
      '<button id="cria-ov-out" style="flex:1;padding:12px;border-radius:12px;border:1px solid #2a2a32;background:transparent;color:#fff;cursor:pointer;font-size:15px">sair</button>' +
      '</div>' +
      '<p style="color:#9a9aa8;font-size:12px;margin-top:12px">agora: <b style="color:#fff">' + uid() + '</b></p>';
    var m = modal("😎 login", body);
    body.querySelector("#cria-ov-enter").onclick = function () {
      var name = (body.querySelector("#cria-ov-user").value || "").trim().toLowerCase().replace(/[^a-z0-9_\-]/g, "").slice(0, 24);
      var pin = body.querySelector("#cria-ov-pin").value || "";
      var err = body.querySelector("#cria-ov-err");
      if (!name) { err.textContent = "escreve um nick aí"; return; }
      try {
        var sk = "cria_pin_" + name;
        var saved = localStorage.getItem(sk);
        if (saved && saved !== pin) { err.textContent = "pin errado"; return; }
        if (!saved && pin) localStorage.setItem(sk, pin);
        setUid(name);
        m.remove();
        alert("entrou como " + name + " ✨");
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
      body.innerHTML = '<p style="color:#9a9aa8;font-size:14px">nenhuma conversa ainda 💤</p>';
    } else {
      list.forEach(function (c) {
        var row = el("div", {
          border: "1px solid #1c1c24", borderRadius: "14px", padding: "12px", marginBottom: "8px", background: "#0a0a0c"
        });
        row.innerHTML = '<div style="color:#f2f2f4;font-size:14px">' + (c.title || "conversa") + '</div>' +
          '<div style="color:#6e6e7a;font-size:11px;margin-top:4px">' + (c.updated ? new Date(c.updated).toLocaleString() : "") + '</div>';
        body.appendChild(row);
      });
    }
    var clear = el("button", {
      marginTop: "12px", width: "100%", padding: "12px", borderRadius: "12px",
      border: "1px solid #2a2a32", background: "#0a0a0c", color: "#ff6b6b", cursor: "pointer", fontSize: "14px"
    }, "🗑️ apagar tudo");
    clear.onclick = function () {
      if (confirm("apagar historico?")) { saveChats([]); body.innerHTML = "<p style='color:#9a9aa8'>vazio 💤</p>"; }
    };
    body.appendChild(clear);
    modal("💬 papos salvos", body);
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
    if (f.size > 12e6) { alert("max 12MB"); return; }
    var reader = new FileReader();
    var isImg = /^image\//.test(f.type);
    var isText = /^text\//.test(f.type) || /\.(txt|md|csv|json|log)$/i.test(f.name);
    reader.onload = function () {
      try {
        if (isImg) {
          var d = String(reader.result || "");
          var m = d.match(/^data:([^;]+);base64,(.+)$/);
          if (!m) { alert("falhou na img"); return; }
          window.__criaPendingFile = { kind: "image", name: f.name, mime: m[1], data: m[2] };
          alert("📎 " + f.name);
        } else if (isText) {
          window.__criaPendingFile = { kind: "text", name: f.name, text: String(reader.result || "").slice(0, 80000) };
          alert("📎 " + f.name);
        } else {
          window.__criaPendingFile = { kind: "meta", name: f.name, mime: f.type || "bin", size: f.size };
          alert("📎 " + f.name);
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
    var old = document.getElementById("cria-overlay-bar");
    if (old && old !== bar) old.remove();
    if (!document.getElementById("cria-overlay-bar")) {
      bar.id = "cria-overlay-bar";
      document.body.appendChild(bar);
    }
  }
  mount();
  document.addEventListener("DOMContentLoaded", mount);
})();
