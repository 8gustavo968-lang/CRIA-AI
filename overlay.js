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


  // Dora Live em tela cheia, com captura periódica após autorização explícita.
  var liveStream=null,liveVideo=null,livePanel=null,liveTimer=null,liveBusy=false,liveCount=0;
  var orb=el("button",{display:"flex",alignItems:"center",justifyContent:"center",position:"fixed",right:"18px",bottom:"24px",zIndex:"2147483647",width:"66px",height:"66px",borderRadius:"50%",border:"1px solid rgba(255,110,120,.9)",background:"radial-gradient(circle at 35% 30%,#ff9aa2 0%,#e63946 32%,#470810 72%,#09090d 100%)",boxShadow:"0 0 12px #e63946,0 0 32px rgba(230,57,70,.65)",color:"#fff",fontSize:"10px",fontWeight:"800",letterSpacing:"1px",cursor:"pointer",animation:"criaOrbPulse 2s ease-in-out infinite",touchAction:"none"},"DORA");
  var orbStyle=el("style",null,"@keyframes criaOrbPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07);filter:brightness(1.25)}}");document.head.appendChild(orbStyle);
  function liveBtn(label,fn){var b=el("button",{display:"block",width:"100%",maxWidth:"320px",padding:"14px",margin:"8px auto",borderRadius:"14px",border:"1px solid rgba(255,100,115,.45)",background:"#241016",color:"#fff",fontSize:"14px",fontWeight:"800"},label);b.onclick=fn;return b;}
  function liveStatus(t){var s=livePanel&&livePanel.querySelector("#cria-live-state");if(s)s.textContent=t;}
  function captureLiveFrame(){
    if(!liveStream||!liveVideo||liveBusy||!livePanel)return;
    try{
      var track=liveStream.getVideoTracks()[0];if(!track||track.readyState!=="live")return;
      var c=document.createElement("canvas");c.width=640;c.height=360;c.getContext("2d").drawImage(liveVideo,0,0,640,360);
      var frame=c.toDataURL("image/jpeg",.58);
      var fs=document.querySelectorAll("iframe"),w=null;
      for(var i=0;i<fs.length;i++){try{if(fs[i].contentWindow){w=fs[i].contentWindow;break;}}catch(e){}}
      if(!w){liveStatus("Não encontrei a janela da Dora.");return;}
      liveBusy=true;liveCount++;
      w.dispatchEvent(new CustomEvent("cria:live-frame",{detail:{image:frame,text:"MODO LIVE: observe esta captura atual da tela. Diga o que está acontecendo e ajude o usuário no que ele estiver fazendo. Compare com o contexto anterior quando houver."}}));
      liveStatus("Dora está acompanhando sua tela. Captura "+liveCount+".");
      setTimeout(function(){liveBusy=false;},4200);
    }catch(e){liveStatus("Erro ao ler a tela: "+(e.message||e));}
  }
  function stopLive(){
    if(liveTimer){clearInterval(liveTimer);liveTimer=null;}
    if(liveStream){liveStream.getTracks().forEach(function(t){t.stop();});liveStream=null;}
    if(liveVideo){liveVideo.pause();liveVideo.srcObject=null;liveVideo=null;}
    liveBusy=false;liveCount=0;
    if(livePanel)liveStatus("Compartilhamento encerrado.");
  }
  function closeLive(){stopLive();if(livePanel){livePanel.remove();livePanel=null;}try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}}
  async function startLiveShare(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){liveStatus("Este navegador não oferece compartilhamento de tela. Será necessário um app Android nativo compatível.");return;}
    try{
      liveStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:5},audio:false});
      liveVideo=document.createElement("video");liveVideo.muted=true;liveVideo.playsInline=true;liveVideo.srcObject=liveStream;await liveVideo.play();
      liveStream.getVideoTracks()[0].addEventListener("ended",stopLive);
      liveStatus("Compartilhamento ativo. Dora está observando a tela.");
      liveTimer=setInterval(captureLiveFrame,5000);captureLiveFrame();
    }catch(e){liveStatus("Permissão cancelada ou indisponível: "+(e.message||e));}
  }
  function openLive(){
    if(livePanel){closeLive();return;}
    livePanel=el("div",{position:"fixed",inset:"0",width:"100vw",height:"100dvh",minHeight:"100vh",zIndex:"2147483646",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",boxSizing:"border-box",padding:"28px 22px",background:"radial-gradient(ellipse at 50% 42%,#25070d 0%,#09090d 58%,#000 100%)",color:"#fff",fontFamily:"system-ui",textAlign:"center",overflowY:"auto"});
    livePanel.appendChild(el("div",{position:"absolute",top:"max(26px,env(safe-area-inset-top))",left:"0",right:"0",fontSize:"13px",fontWeight:"900",letterSpacing:"5px",color:"#ff737d"},"DORA LIVE"));
    var orbLive=el("div",{width:"min(58vw,240px)",height:"min(58vw,240px)",borderRadius:"50%",border:"2px solid rgba(255,85,105,.8)",boxShadow:"0 0 25px rgba(230,57,70,.8),inset 0 0 35px rgba(230,57,70,.3)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:"28px",animation:"criaOrbPulse 2s ease-in-out infinite"});
    orbLive.appendChild(el("div",{width:"58px",height:"58px",borderRadius:"50%",border:"3px solid #ff8790",boxShadow:"0 0 25px #e63946"}));livePanel.appendChild(orbLive);
    livePanel.appendChild(el("div",{fontSize:"23px",fontWeight:"800",letterSpacing:"2px",color:"#ff8790"},"DORA"));
    livePanel.appendChild(el("div",{fontSize:"14px",lineHeight:"1.6",color:"#c9bfc4",maxWidth:"310px",margin:"12px auto"},"Compartilhe sua tela para Dora acompanhar o que você está fazendo e ajudar durante o uso."));
    livePanel.appendChild(el("div",{id:"cria-live-state",fontSize:"12px",color:"#ffadb3",minHeight:"36px",margin:"12px auto"},"Aguardando você iniciar o compartilhamento."));
    livePanel.appendChild(liveBtn("INICIAR COMPARTILHAMENTO",async function(){
      var sharing=startLiveShare();
      try{if(livePanel.requestFullscreen)livePanel.requestFullscreen().catch(function(){});}catch(e){}
      await sharing;
    }));
    livePanel.appendChild(liveBtn("ENCERRAR COMPARTILHAMENTO",stopLive));
    livePanel.appendChild(liveBtn("FECHAR MODO LIVE",closeLive));
    document.body.appendChild(livePanel);
  }
  orb.onclick=openLive;
  var drag=null;orb.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY,right:18,bottom:24,moved:false};orb.setPointerCapture(e.pointerId);});
  orb.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>8)drag.moved=true;if(drag.moved){orb.style.right=Math.max(4,drag.right-dx)+"px";orb.style.bottom=Math.max(4,drag.bottom-dy)+"px";}});
  orb.addEventListener("pointerup",function(){if(drag&&drag.moved){orb.onclick=null;setTimeout(function(){orb.onclick=openLive;},180);}drag=null;});
  orb.style.display="none";
  bar.appendChild(btn("Live","Abrir assistente Live em tela cheia",openLive));
  bar.appendChild(btn("Acessos","Gerenciar permissões da Dora",function(){openAccessPanel();}));
  function openAccessPanel(){
    var body=el("div",{fontSize:"13px",lineHeight:"1.5",color:"#d8d8df"});
    body.appendChild(el("p",{margin:"0 0 12px",color:"#aaa"},"Autorize cada recurso separadamente. O Android e o Chrome ainda podem pedir confirmação."));
    function action(label,fn){var b=el("button",{display:"block",width:"100%",padding:"12px",margin:"7px 0",borderRadius:"10px",border:"1px solid #34343e",background:"#191920",color:"#fff",fontWeight:"700"},label);b.onclick=fn;body.appendChild(b);}
    action("Permitir microfone",async function(){try{var st=await navigator.mediaDevices.getUserMedia({audio:true});st.getTracks().forEach(function(t){t.stop();});alert("Microfone autorizado para este site.");}catch(e){alert("Microfone não autorizado: "+(e.message||e));}});
    action("Permitir câmera",async function(){try{var st=await navigator.mediaDevices.getUserMedia({video:true});st.getTracks().forEach(function(t){t.stop();});alert("Câmera autorizada para este site.");}catch(e){alert("Câmera não autorizada: "+(e.message||e));}});
    action("Permitir notificações",async function(){if(!("Notification" in window)){alert("Notificações não suportadas.");return;}var p=await Notification.requestPermission();alert("Permissão: "+p);});
    action("Escolher arquivo para Dora",function(){fileInput.click();});
    action("Escolher pasta (se compatível)",async function(){try{if(!window.showDirectoryPicker){alert("Este navegador não oferece acesso a pastas. Use seleção de arquivos.");return;}var h=await window.showDirectoryPicker({mode:"readwrite"});window.__CRIA_DIRECTORY_HANDLE__=h;alert("Pasta selecionada. Acesso disponível nesta sessão, conforme permissões do navegador.");}catch(e){alert("Acesso não concedido: "+(e.message||e));}});
    body.appendChild(el("p",{fontSize:"11px",color:"#8e8e99",marginTop:"12px"},"A Dora não recebe acesso irrestrito ao aparelho. Para editar um arquivo, você precisa selecioná-lo ou conceder acesso à pasta quando o navegador suportar. Exclusões e alterações devem ser confirmadas por você."));
    modal("Acessos da Dora",body);
  }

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
