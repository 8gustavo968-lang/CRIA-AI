window.CRIA_PATCH_JARVIS = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_JARVIS_V14[0-9]\s*\*\//g, '');
    html = html.replace(/<!-- CRIA_JARVIS_V14[0-9] -->/g, '');

    // modo padrao = jarvis
    html = html.replace(/useState\(["']chat["']\)/g, 'useState("jarvis")');
    html = html.replace(/useState\(["']image["']\)/g, 'useState("jarvis")');
    html = html.replace(/const \[mode, setMode\] = useState\([^)]+\)/g, 'const [mode, setMode] = useState("jarvis")');

    // aba Inteligente PRIMEIRO (antes de Conversar)
    if (html.indexOf('CRIA_JARVIS_TAB') < 0) {
      // tenta inserir antes do botao Conversar/chat
      if (html.indexOf('setMode("chat")') >= 0) {
        html = html.replace(
          /<button onClick=\{\(\) => setMode\("chat"\)\}[^>]*>[\s\S]*?<\/button>/,
          '<button onClick={() => setMode("jarvis")} style={{ ...styles.tabBtn, ...(mode === "jarvis" ? styles.tabBtnActive : {}) }}>{/* CRIA_JARVIS_TAB */}Inteligente</button>\n          $&'
        );
      }
      // fallback: depois de Criar imagem
      if (html.indexOf('CRIA_JARVIS_TAB') < 0) {
        html = html.replace(
          '<button onClick={() => setMode("image")} style={{ ...styles.tabBtn, ...(mode === "image" ? styles.tabBtnActive : {}) }}>\n            Criar imagem\n          </button>',
          '<button onClick={() => setMode("jarvis")} style={{ ...styles.tabBtn, ...(mode === "jarvis" ? styles.tabBtnActive : {}) }}>{/* CRIA_JARVIS_TAB */}Inteligente</button>\n          <button onClick={() => setMode("image")} style={{ ...styles.tabBtn, ...(mode === "image" ? styles.tabBtnActive : {}) }}>\n            Criar imagem\n          </button>'
        );
      }
    }

    // injeta painel
    if (html.indexOf('JarvisPanel messages={messages}') < 0) {
      var panel = '\n      {mode === "jarvis" && (\n        <JarvisPanel messages={messages} setMessages={setMessages} askCria={askCria} loading={loading} setLoading={setLoading} />\n      )}\n';
      if (html.indexOf('{showSettings && (') >= 0) {
        html = html.replace('{showSettings && (', panel + '      {showSettings && (');
      } else if (html.indexOf('{mode === "chat"') >= 0) {
        html = html.replace('{mode === "chat"', panel + '      {mode === "chat"');
      }
    }

    // remove JarvisPanel antigo
    if (html.indexOf('function JarvisPanel') >= 0) {
      html = html.replace(/function JarvisPanel[\s\S]*?\n\}\n(?=function )/m, '');
    }

    var component = [
      '/* CRIA_JARVIS_V150 */',
      'function JarvisPanel({ messages, setMessages, askCria, loading, setLoading }) {',
      '  const [jInput, setJInput] = useState("");',
      '  const [captionHtml, setCaptionHtml] = useState("");',
      '  const [speaking, setSpeaking] = useState(false);',
      '  const [listening, setListening] = useState(false);',
      '  const [tick, setTick] = useState(0);',
      '  const [pendingLabel, setPendingLabel] = useState("");',
      '  const recogRef = useRef(null);',
      '  const busyRef = useRef(false);',
      '  useEffect(function(){ var i=setInterval(function(){ setTick(function(t){ return t+1; }); }, 30); return function(){ clearInterval(i); }; }, []);',
      '  useEffect(function(){ return function(){ try{ if(recogRef.current) recogRef.current.stop(); window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){} }; }, []);',
      '  useEffect(function(){ var t=setInterval(function(){ try{ var f=window.__criaPendingFile; setPendingLabel(f&&f.name?("anexo: "+f.name):""); }catch(e){} }, 800); return function(){ clearInterval(t); }; }, []);',
      '  function linkify(text){ if (typeof criaLinkifyHtml==="function") return criaLinkifyHtml(text); var s=String(text||"").replace(/&/g,"&").replace(/</g,"<"); return s.replace(/(https?:\\/\\/[^\\s<]+)/g, function(u){ return "<a href=\""+u+"\" target=\"_blank\" rel=\"noopener\" style=\"color:#ff8a95;text-decoration:underline;word-break:break-all\">"+u+"</a>"; }); }',
      '  function expandForSpeech(text){ var t=String(text||""); [[/\\bvc\\b/gi,"você"],[/\\btbm?\\b/gi,"também"],[/\\bpq\\b/gi,"porque"],[/\\bblz\\b/gi,"beleza"],[/\\bmto\\b/gi,"muito"]].forEach(function(p){ t=t.replace(p[0],p[1]); }); return t; }',
      '  function jSpeak(text){ return new Promise(async function(resolve){ try{ setSpeaking(true); setCaptionHtml(linkify(String(text).slice(0,600))); var spoken=expandForSpeech(text); try{ if(window.CRIA_FISH_SPEAK){ var ok=await window.CRIA_FISH_SPEAK(spoken); if(ok){ setSpeaking(false); resolve(); return; } } if(window.CRIA_SPEAK){ window.CRIA_SPEAK(spoken); setTimeout(function(){ setSpeaking(false); resolve(); }, Math.min(12000, 800+spoken.length*45)); return; } }catch(e){} if(!window.speechSynthesis){ setSpeaking(false); resolve(); return; } window.speechSynthesis.cancel(); var u=new SpeechSynthesisUtterance(spoken.slice(0,800)); u.lang="pt-BR"; u.rate=1.05; u.onend=function(){ setSpeaking(false); resolve(); }; u.onerror=function(){ setSpeaking(false); resolve(); }; window.speechSynthesis.speak(u); }catch(e){ setSpeaking(false); resolve(); } }); }',
      '  async function jReply(text){ if(!text||busyRef.current) return; busyRef.current=true; setLoading(true); setCaptionHtml("…"); var reply=""; var imgArg=null; try{ var extra=""; try{ if(typeof criaWebSearch==="function" && /\\b(pesquisa|busca|anime|filme|link|site|lan[cç]amento|not[ií]cia)\\b/i.test(text)){ var sr=await criaWebSearch(text); if(sr) extra+="\\n\\n[RESULTADOS DA WEB — cite links reais]:\\n"+sr; } else if(typeof criaIsSearchIntent==="function"){ var sq=criaIsSearchIntent(text); if(sq&&typeof criaWebSearch==="function"){ var sr2=await criaWebSearch(sq); if(sr2) extra+="\\n\\n[RESULTADOS DA WEB]:\\n"+sr2; } } }catch(we){} try{ var f=window.__criaPendingFile; if(f){ if(f.kind==="text") extra+="\\n\\n[ARQUIVO "+f.name+"]:\\n"+String(f.text||"").slice(0,6000); else if(f.kind==="image"){ imgArg={mime:f.mime,data:f.data}; extra+="\\n\\n[imagem: "+f.name+"]"; } else extra+="\\n\\n[arquivo: "+f.name+"]"; window.__criaPendingFile=null; setPendingLabel(""); } }catch(fe){} var hist=messages.concat([{role:"user",text:text+(extra?("\\n"+extra):"")}]); try{ reply=await askCria(hist,{voice:false,image:imgArg}); }catch(err){ reply="tô on. te ouvi. manda o próximo."; } if(!reply) reply="pode repetir?"; reply=String(reply).split("|||")[0].replace(/\\[FOTO:[^\\]]*\\]/gi,"").trim(); setMessages(function(prev){ return prev.concat([{role:"user",text:text},{role:"assistant",text:reply}]); }); await jSpeak(reply); } finally{ setLoading(false); busyRef.current=false; } }',
      '  function jSend(e){ if(e&&e.preventDefault) e.preventDefault(); var text=(jInput||"").trim(); if(!text) return; setJInput(""); jReply(text); }',
      '  function toggleLive(){ var SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR){ setCaptionHtml("microfone nao rola"); return; } if(listening&&recogRef.current){ try{recogRef.current.stop();}catch(e){} setListening(false); return; } var r=new SR(); r.lang="pt-BR"; r.continuous=true; r.interimResults=true; r.onresult=function(ev){ var finalTxt=""; for(var i=ev.resultIndex;i<ev.results.length;i++){ if(ev.results[i].isFinal) finalTxt+=ev.results[i][0].transcript; } finalTxt=(finalTxt||"").trim(); if(finalTxt&&!busyRef.current&&!speaking) jReply(finalTxt); }; r.onerror=function(){ setListening(false); }; r.onend=function(){ if(listening&&recogRef.current===r){ try{r.start();}catch(e){setListening(false);} } else setListening(false); }; recogRef.current=r; try{ r.start(); setListening(true); }catch(e){ setListening(false); } }',
      '  var active=speaking||listening; var spin=(tick*2.2)%360; var pulse=0.85+Math.sin(tick*0.12)*0.08+(active?0.12:0); var scale=active?1.06:1;',
      '  return (<main style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#000", color:"#f2f2f4", overflow:"hidden", position:"relative", minHeight:"65vh" }}>',
      '      <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse at 50% 45%, #1a0508 0%, #050203 45%, #000 75%)", pointerEvents:"none" }} />',
      '      <div style={{ position:"relative", zIndex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:22, padding:"24px 16px", width:"100%", maxWidth:440 }}>',
      '        <div onClick={toggleLive} style={{ width:200, height:200, position:"relative", cursor:"pointer", transform:"scale("+scale+")", transition:"transform .15s ease" }}>',
      '          <div style={{ position:"absolute", inset:-6, borderRadius:"50%", background:"conic-gradient(from "+spin+"deg, transparent, #e63946, transparent, #ff4d5e, transparent)", filter:"blur(8px)", opacity:0.6*pulse }} />',
      '          <div style={{ position:"absolute", inset:18, borderRadius:"50%", border:"3px solid #e63946", boxShadow:"0 0 28px rgba(230,57,70,0.45)", opacity:pulse }} />',
      '          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>',
      '            <div style={{ fontSize:10, letterSpacing:3, color:"#e63946", fontWeight:600, textTransform:"uppercase" }}>{speaking?"falando":listening?"ouvindo":loading?"…":"toque"}</div>',
      '          </div>',
      '        </div>',
      '        {captionHtml ? <div style={{ color:"#ff6b6b", fontSize:15, lineHeight:1.55, textAlign:"center", maxWidth:"92%", minHeight:48 }} dangerouslySetInnerHTML={{ __html: captionHtml }} /> : <div style={{ minHeight:48, opacity:0.4, fontSize:13, color:"#888" }}>{listening?"tô te ouvindo…":"toque no anel pra falar"}</div>}',
      '        {pendingLabel ? <div style={{ fontSize:12, color:"#e63946" }}>{pendingLabel}</div> : null}',
      '        <form onSubmit={jSend} style={{ display:"flex", gap:8, width:"100%" }}>',
      '          <input value={jInput} onChange={function(e){ setJInput(e.target.value); }} placeholder="pesquisa, anime, arquivo…" style={{ flex:1, background:"#0c0c0e", border:"1px solid #222", borderRadius:14, padding:"12px 14px", color:"#f2f2f4", outline:"none", fontSize:14 }} />',
      '          <button type="submit" disabled={loading || !jInput.trim()} style={{ background:"linear-gradient(135deg,#e63946,#c1121f)", border:"none", borderRadius:14, padding:"12px 18px", color:"#fff", fontWeight:700, cursor:"pointer", opacity: loading || !jInput.trim() ? 0.4 : 1 }}>GO</button>',
      '        </form>',
      '        <div style={{ fontSize:11, color:"#666", textAlign:"center" }}>Anexo no topo · chat normal na aba Conversar</div>',
      '      </div>',
      '    </main>);',
      '}',
      ''
    ].join('\n');

    if (html.indexOf('function ChatView') >= 0) html = html.replace('function ChatView', component + 'function ChatView');
    else if (html.indexOf('function Cria(') >= 0) html = html.replace('function Cria(', component + 'function Cria(');

    html = html.replace(/\/\*\s*CRIA_JARVIS_PANEL\s*\*\//g, '');
    if (html.indexOf('CRIA_JARVIS_V150') < 0) html = html.replace('<title>Cria</title>', '<title>Cria</title><!-- CRIA_JARVIS_V150 -->');
  } catch (e) { console.warn('CRIA_PATCH_JARVIS error', e); }
  return html;
};
