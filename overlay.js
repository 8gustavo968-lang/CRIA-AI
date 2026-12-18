/* Cria Overlay - botoes limpos sem emoji */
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
    position: "fixed", top: "12px", right: "12px", zIndex: "99999",
    display: "flex", gap: "8px", flexWrap: "nowrap", alignItems: "center",
    padding: "5px", borderRadius: "14px",
    background: "rgba(8,8,10,0.72)", border: "1px solid rgba(255,255,255,0.06)",
    backdropFilter: "blur(14px)", boxShadow: "0 8px 28px rgba(0,0,0,0.5)"
  });

  function btn(label, title, onClick) {
    var b = el("button", {
      minWidth: "42px", height: "36px", borderRadius: "10px",
      border: "1px solid rgba(255,255,255,0.08)",
      background: "rgba(255,255,255,0.04)",
      color: "#e8e8ec", cursor: "pointer", fontSize: "12px", fontWeight: "600",
      letterSpacing: "0.3px", padding: "0 12px",
      display: "flex", alignItems: "center", justifyContent: "center",
      transition: "background .15s, border-color .15s, color .15s"
    }, label);
    b.title = title;
    b.type = "button";
    b.onmouseenter = function () {
      b.style.background = "rgba(230,57,70,0.15)";
      b.style.borderColor = "rgba(230,57,70,0.45)";
      b.style.color = "#ff6b6b";
    };
    b.onmouseleave = function () {
      b.style.background = "rgba(255,255,255,0.04)";
      b.style.borderColor = "rgba(255,255,255,0.08)";
      b.style.color = "#e8e8ec";
    };
    b.onclick = onClick;
    return b;
  }

  function modal(title, bodyNode) {
    var mask = el("div", {
      position: "fixed", inset: "0", background: "rgba(0,0,0,0.82)", zIndex: "100000",
      display: "flex", alignItems: "center", justifyContent: "center", padding: "16px"
    });
    var box = el("div", {
      background: "#0e0e12", border: "1px solid #252530", borderRadius: "18px",
      padding: "20px", width: "100%", maxWidth: "380px", maxHeight: "80vh", overflowY: "auto", color: "#f0f0f4",
      boxShadow: "0 20px 50px rgba(0,0,0,0.7)"
    });
    var h = el("p", { margin: "0 0 14px", color: "#e63946", fontWeight: "700", fontSize: "16px", letterSpacing: "0.2px" }, title);
    box.appendChild(h);
    box.appendChild(bodyNode);
    mask.appendChild(box);
    mask.onclick = function (e) { if (e.target === mask) mask.remove(); };
    document.body.appendChild(mask);
    return mask;
  }

  bar.appendChild(btn("Conta", "Login", function () {
    var body = el("div");
    body.innerHTML =
      '<p style="color:#8a8a96;font-size:13px;margin:0 0 12px">Login local neste aparelho. PIN opcional.</p>' +
      '<input id="cria-ov-user" placeholder="usuario" style="width:100%;margin-bottom:8px;padding:11px 12px;border-radius:10px;border:1px solid #2a2a34;background:#08080c;color:#fff;box-sizing:border-box;font-size:14px"/>' +
      '<input id="cria-ov-pin" type="password" placeholder="PIN opcional" style="width:100%;margin-bottom:8px;padding:11px 12px;border-radius:10px;border:1px solid #2a2a34;background:#08080c;color:#fff;box-sizing:border-box;font-size:14px"/>' +
      '<p id="cria-ov-err" style="color:#ff6b6b;font-size:12px;min-height:16px"></p>' +
      '<div style="display:flex;gap:8px">' +
      '<button id="cria-ov-enter" style="flex:1;padding:11px;border-radius:10px;border:none;background:linear-gradient(135deg,#e63946,#c1121f);color:#fff;font-weight:700;cursor:pointer;font-size:14px">Entrar</button>' +
      '<button id="cria-ov-out" style="flex:1;padding:11px;border-radius:10px;border:1px solid #2a2a34;background:transparent;color:#ccc;cursor:pointer;font-size:14px">Sair</button>' +
      '</div>' +
      '<p style="color:#8a8a96;font-size:12px;margin-top:12px">Atual: <b style="color:#fff">' + uid() + '</b></p>';
    var m = modal("Conta", body);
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

  bar.appendChild(btn("Chats", "Historico", function () {
    var body = el("div");
    var list = loadChats();
    if (!list.length) {
      body.innerHTML = '<p style="color:#8a8a96;font-size:14px">Nenhuma conversa salva.</p>';
    } else {
      list.forEach(function (c) {
        var row = el("div", {
          border: "1px solid #1e1e26", borderRadius: "12px", padding: "11px", marginBottom: "8px", background: "#08080c"
        });
        row.innerHTML = '<div style="color:#f0f0f4;font-size:13px">' + (c.title || "Conversa") + '</div>' +
          '<div style="color:#6a6a74;font-size:11px;margin-top:4px">' + (c.updated ? new Date(c.updated).toLocaleString() : "") + '</div>';
        body.appendChild(row);
      });
    }
    var clear = el("button", {
      marginTop: "12px", width: "100%", padding: "11px", borderRadius: "10px",
      border: "1px solid #2a2a34", background: "#08080c", color: "#ff6b6b", cursor: "pointer", fontSize: "13px"
    }, "Apagar historico");
    clear.onclick = function () {
      if (confirm("Apagar historico?")) { saveChats([]); body.innerHTML = "<p style='color:#8a8a96'>Vazio.</p>"; }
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
          alert("Anexo: " + f.name);
        } else if (isText) {
          window.__criaPendingFile = { kind: "text", name: f.name, text: String(reader.result || "").slice(0, 80000) };
          alert("Anexo: " + f.name);
        } else {
          window.__criaPendingFile = { kind: "meta", name: f.name, mime: f.type || "bin", size: f.size };
          alert("Anexo: " + f.name);
        }
      } catch (e) { alert(e.message); }
    };
    if (isImg) reader.readAsDataURL(f);
    else if (isText) reader.readAsText(f);
    else reader.readAsDataURL(f);
  };
  bar.appendChild(btn("Anexo", "Arquivo", function () { fileInput.click(); }));


  // Dora Live: bolha circular + compartilhamento de tela.
  var liveStream=null,liveVideo=null,livePanel=null;
  var orb=el("button",{display:"flex",alignItems:"center",justifyContent:"center",position:"fixed",right:"18px",bottom:"24px",zIndex:"2147483647",width:"66px",height:"66px",borderRadius:"50%",border:"1px solid rgba(255,110,120,.9)",background:"radial-gradient(circle at 35% 30%,#ff9aa2 0%,#e63946 32%,#470810 72%,#09090d 100%)",boxShadow:"0 0 12px #e63946,0 0 32px rgba(230,57,70,.65)",color:"#fff",fontSize:"10px",fontWeight:"800",letterSpacing:"1px",cursor:"pointer",animation:"criaOrbPulse 2s ease-in-out infinite",touchAction:"none"},"DORA");
  var orbStyle=el("style",null,"@keyframes criaOrbPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07);filter:brightness(1.25)}}");document.head.appendChild(orbStyle);
  function liveBtn(label,fn){var b=el("button",{display:"block",width:"100%",padding:"11px",marginTop:"8px",borderRadius:"11px",border:"1px solid #38303a",background:"#191218",color:"#fff",fontSize:"13px",fontWeight:"700"},label);b.onclick=fn;return b;}
  function stopLive(){if(liveStream){liveStream.getTracks().forEach(function(t){t.stop();});liveStream=null;}if(liveVideo){liveVideo.srcObject=null;liveVideo=null;}if(livePanel){var s=livePanel.querySelector("#cria-live-state");if(s)s.textContent="Compartilhamento encerrado.";}}
  function analyzeLive(){if(!liveStream||!liveVideo){alert("Primeiro toque em Compartilhar tela.");return;}try{var c=document.createElement("canvas");c.width=640;c.height=360;c.getContext("2d").drawImage(liveVideo,0,0,640,360);var frame=c.toDataURL("image/jpeg",.72);var fs=document.querySelectorAll("iframe"),w=null;for(var i=0;i<fs.length;i++){try{if(fs[i].contentWindow){w=fs[i].contentWindow;break;}}catch(e){}}if(!w){alert("Conversa da Dora não encontrada.");return;}w.dispatchEvent(new CustomEvent("cria:live-frame",{detail:{image:frame,text:"Analise esta captura da minha tela e me ajude com o que estou fazendo. Descreva apenas o que conseguir identificar."}}));var s=livePanel.querySelector("#cria-live-state");s.textContent="Captura enviada para Dora analisar.";}catch(e){alert("Falha ao capturar: "+(e.message||e));}}
  function openLive(){if(livePanel){livePanel.remove();livePanel=null;return;}livePanel=el("div",{position:"fixed",right:"14px",bottom:"100px",zIndex:"2147483001",width:"min(290px,calc(100vw - 36px))",padding:"14px",borderRadius:"18px",background:"rgba(12,10,15,.97)",border:"1px solid rgba(230,57,70,.55)",boxShadow:"0 12px 40px #000",color:"#fff",fontFamily:"system-ui"});livePanel.appendChild(el("div",{fontSize:"14px",fontWeight:"800",color:"#ff737d"},"DORA LIVE"));livePanel.appendChild(el("div",{fontSize:"12px",lineHeight:"1.5",color:"#c6bdc5",marginTop:"6px"},"Compartilhe sua tela e peça uma análise quando precisar."));livePanel.appendChild(el("div",{id:"cria-live-state",fontSize:"11px",color:"#a9a0aa",marginTop:"9px"},"Aguardando compartilhamento."));livePanel.appendChild(liveBtn("COMPARTILHAR TELA",async function(){if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){livePanel.querySelector("#cria-live-state").textContent="Captura de tela não disponível neste navegador. Para sobrepor outros apps, será necessário um app Android nativo.";return;}try{liveStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:8},audio:false});liveVideo=document.createElement("video");liveVideo.muted=true;liveVideo.playsInline=true;liveVideo.srcObject=liveStream;await liveVideo.play();livePanel.querySelector("#cria-live-state").textContent="Tela compartilhada. Toque em Analisar agora.";liveStream.getVideoTracks()[0].addEventListener("ended",stopLive);}catch(e){livePanel.querySelector("#cria-live-state").textContent="Compartilhamento cancelado/bloqueado: "+(e.message||e);}}));livePanel.appendChild(liveBtn("ANALISAR AGORA",analyzeLive));livePanel.appendChild(liveBtn("ENCERRAR COMPARTILHAMENTO",stopLive));livePanel.appendChild(liveBtn("FECHAR",function(){livePanel.remove();livePanel=null;}));document.body.appendChild(livePanel);}
  orb.onclick=openLive;var drag=null;orb.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY,right:18,bottom:24,moved:false};orb.setPointerCapture(e.pointerId);});orb.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>8)drag.moved=true;if(drag.moved){orb.style.right=Math.max(4,drag.right-dx)+"px";orb.style.bottom=Math.max(4,drag.bottom-dy)+"px";}});orb.addEventListener("pointerup",function(){if(drag&&drag.moved){orb.onclick=null;setTimeout(function(){orb.onclick=openLive;},180);}drag=null;});document.body.appendChild(orb);
  function ensureOrbTop(){if(orb.parentNode!==document.body)document.body.appendChild(orb);orb.style.zIndex="2147483647";orb.style.display="flex";}
  ensureOrbTop();
  window.addEventListener("load",ensureOrbTop);
  setTimeout(ensureOrbTop,1200);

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
