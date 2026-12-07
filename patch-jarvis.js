window.CRIA_PATCH_JARVIS = function(html) {
  try {
    if (html.indexOf('CRIA_JARVIS_V144') >= 0) {
      html = html.replace(/\/\*\s*CRIA_JARVIS_PANEL\s*\*\//g, '');
      return html;
    }
    html = html.replace(/\/\*\s*CRIA_JARVIS_V14[01]\s*\*\//g, '');
    html = html.replace('<!-- CRIA_JARVIS_V141 -->', '');

    if (html.indexOf('CRIA_JARVIS_TAB') < 0) {
      html = html.replace(
        '<button onClick={() => setMode("image")} style={{ ...styles.tabBtn, ...(mode === "image" ? styles.tabBtnActive : {}) }}>\n            Criar imagem\n          </button>',
        '<button onClick={() => setMode("image")} style={{ ...styles.tabBtn, ...(mode === "image" ? styles.tabBtnActive : {}) }}>\n            Criar imagem\n          </button>\n          <button onClick={() => setMode("jarvis")} style={{ ...styles.tabBtn, ...(mode === "jarvis" ? styles.tabBtnActive : {}) }}>{/* CRIA_JARVIS_TAB */}Inteligente</button>'
      );
    }

    if (html.indexOf('JarvisPanel messages={messages}') < 0) {
      var panel =
        '\n      {mode === "jarvis" && (\n' +
        '        <JarvisPanel messages={messages} setMessages={setMessages} askCria={askCria} loading={loading} setLoading={setLoading} />\n' +
        '      )}\n';
      if (html.indexOf('{showSettings && (') >= 0) {
        html = html.replace('{showSettings && (', panel + '      {showSettings && (');
      }
    }

    var component = [
      '/* CRIA_JARVIS_V144 */',
      'function JarvisPanel({ messages, setMessages, askCria, loading, setLoading }) {',
      '  const [jInput, setJInput] = useState("");',
      '  const [caption, setCaption] = useState("");',
      '  const [speaking, setSpeaking] = useState(false);',
      '  const [listening, setListening] = useState(false);',
      '  const [pulse, setPulse] = useState(0);',
      '  const [level, setLevel] = useState(0);',
      '  const recogRef = useRef(null);',
      '  const busyRef = useRef(false);',
      '  useEffect(function(){ var i=setInterval(function(){ setPulse(function(p){ return (p+3)%360; }); setLevel(function(l){ return listening || speaking ? 0.4+Math.random()*0.6 : 0.15+Math.random()*0.1; }); }, 40); return function(){ clearInterval(i); }; }, [listening, speaking]);',
      '  useEffect(function(){ return function(){ try{ if(recogRef.current) recogRef.current.stop(); window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){} }; }, []);',
      '  function detectMood(text){',
      '    var t = String(text||"").toLowerCase();',
      '    if (/kk+|haha|rsrs|zoeira|piada|meme|lol|kkk|😅|😂|🤣|zuar|brincadeira/.test(t)) return "fun";',
      '    if (/sério|importante|cuidado|atenção|urgente|grave|problema|erro|não pode|jamais/.test(t)) return "serious";',
      '    if (/\\?|como|por que|oque|o que|explica|me fala/.test(t)) return "curious";',
      '    return "normal";',
      '  }',
      '  function jSpeak(text){',
      '    return new Promise(function(resolve){',
      '      try {',
      '        if (!window.speechSynthesis) { resolve(); return; }',
      '        window.speechSynthesis.cancel();',
      '        var mood = detectMood(text);',
      '        var chunks = String(text).slice(0, 900).split(/(?<=[.!?…])\\s+/).filter(Boolean);',
      '        if (!chunks.length) chunks = [String(text).slice(0, 900)];',
      '        var idx = 0;',
      '        setSpeaking(true);',
      '        setCaption(chunks[0] || "");',
      '        function speakNext(){',
      '          if (idx >= chunks.length) { setSpeaking(false); setCaption(""); resolve(); return; }',
      '          var chunk = chunks[idx++];',
      '          setCaption(chunk);',
      '          var u = new SpeechSynthesisUtterance(chunk);',
      '          u.lang = "pt-BR";',
      '          if (mood === "fun") { u.rate = 1.22 + Math.random()*0.08; u.pitch = 1.12 + Math.random()*0.1; }',
      '          else if (mood === "serious") { u.rate = 0.95 + Math.random()*0.05; u.pitch = 0.88 + Math.random()*0.06; }',
      '          else if (mood === "curious") { u.rate = 1.08 + Math.random()*0.06; u.pitch = 1.05 + Math.random()*0.08; }',
      '          else { u.rate = 1.08 + Math.random()*0.08; u.pitch = 0.98 + Math.random()*0.1; }',
      '          var voices = window.speechSynthesis.getVoices() || [];',
      '          var v = voices.find(function(x){ return /pt(-|_)?BR/i.test(x.lang); }) || voices.find(function(x){ return /pt|Portuguese/i.test(x.lang+" "+x.name); });',
      '          if (v) u.voice = v;',
      '          u.onend = function(){ speakNext(); };',
      '          u.onerror = function(){ speakNext(); };',
      '          window.speechSynthesis.speak(u);',
      '        }',
      '        speakNext();',
      '      } catch(e){ setSpeaking(false); setCaption(""); resolve(); }',
      '    });',
      '  }',
      '  async function jReply(text){',
      '    if (!text || busyRef.current) return;',
      '    busyRef.current = true;',
      '    setLoading(true);',
      '    setCaption("…");',
      '    var reply = "";',
      '    try {',
      '      var hist = messages.concat([{ role: "user", text: text }]);',
      '      try { reply = await askCria(hist, { voice: false, image: null }); }',
      '      catch (err) { reply = "tô on. te ouvi. manda o próximo."; }',
      '      if (!reply) reply = "pode repetir?";',
      '      reply = String(reply).split("|||")[0].replace(/\\[FOTO:[^\\]]*\\]/gi, "").trim();',
      '      setMessages(function(prev){ return prev.concat([{ role: "user", text: text }, { role: "assistant", text: reply }]); });',
      '      await jSpeak(reply);',
      '    } finally {',
      '      setLoading(false);',
      '      busyRef.current = false;',
      '    }',
      '  }',
      '  function jSend(e){',
      '    if (e && e.preventDefault) e.preventDefault();',
      '    var text = (jInput || "").trim();',
      '    if (!text) return;',
      '    setJInput("");',
      '    jReply(text);',
      '  }',
      '  function toggleLive(){',
      '    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;',
      '    if (!SR) { setCaption("microfone não rola nesse browser"); return; }',
      '    if (listening && recogRef.current) {',
      '      try { recogRef.current.stop(); } catch(e){}',
      '      setListening(false);',
      '      return;',
      '    }',
      '    var r = new SR();',
      '    r.lang = "pt-BR";',
      '    r.continuous = true;',
      '    r.interimResults = true;',
      '    r.maxAlternatives = 1;',
      '    r.onresult = function(ev){',
      '      var finalTxt = "";',
      '      for (var i = ev.resultIndex; i < ev.results.length; i++) {',
      '        if (ev.results[i].isFinal) finalTxt += ev.results[i][0].transcript;',
      '      }',
      '      finalTxt = (finalTxt || "").trim();',
      '      if (finalTxt && !busyRef.current && !speaking) jReply(finalTxt);',
      '    };',
      '    r.onerror = function(){ setListening(false); };',
      '    r.onend = function(){',
      '      if (listening && recogRef.current === r) {',
      '        try { r.start(); } catch(e){ setListening(false); }',
      '      } else setListening(false);',
      '    };',
      '    recogRef.current = r;',
      '    try { r.start(); setListening(true); } catch(e){ setListening(false); }',
      '  }',
      '  var ringSize = 180 + (listening||speaking ? level*28 : 0);',
      '  var glow = 24 + level * 50;',
      '  var ringColor = speaking ? "#ff4d5e" : listening ? "#e63946" : "#c1121f";',
      '  return (',
      '    <main style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#050506", color:"#f2f2f4", overflow:"hidden", position:"relative", minHeight:"60vh" }}>',
      '      <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse at 50% 42%, #1a080a 0%, #050506 55%, #000 100%)", pointerEvents:"none" }} />',
      '      <div style={{ position:"relative", zIndex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:22, padding:"20px 16px", width:"100%", maxWidth:420 }}>',
      '        <div onClick={toggleLive} style={{ width:ringSize, height:ringSize, borderRadius:"50%", position:"relative", cursor:"pointer", transition:"width .12s, height .12s", filter:"drop-shadow(0 0 "+glow+"px "+ringColor+")" }}>',
      '          <div style={{ position:"absolute", inset:0, borderRadius:"50%", border:(6+level*4)+"px solid transparent", background:"conic-gradient(from "+pulse+"deg, transparent 0%, "+ringColor+" 18%, #ff8787 32%, transparent 48%, "+ringColor+" 62%, #ff4d5e 78%, transparent 100%) border-box", WebkitMask:"linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)", WebkitMaskComposite:"xor", maskComposite:"exclude", opacity:0.95 }} />',
      '          <div style={{ position:"absolute", inset:10, borderRadius:"50%", border:"2px solid rgba(230,57,70,"+(0.25+level*0.4)+")", boxShadow:"inset 0 0 "+(20+level*30)+"px rgba(230,57,70,0.15)" }} />',
      '          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:4 }}>',
      '            <div style={{ fontSize:11, letterSpacing:4, color:ringColor, fontWeight:700, opacity: speaking||listening ? 1 : 0.7 }}>{speaking ? "FALANDO" : listening ? "OUVINDO" : loading ? "…" : "TOQUE"}</div>',
      '          </div>',
      '        </div>',
      '        {caption ? <div style={{ color:"#e63946", fontSize:15, lineHeight:1.5, textAlign:"center", maxWidth:"92%", minHeight:44, fontWeight:500, textShadow:"0 0 20px rgba(230,57,70,0.35)" }}>{caption}</div> : <div style={{ minHeight:44, opacity:0.45, fontSize:13, color:"#6e6e7a" }}>{listening ? "tô te ouvindo…" : "toca no anel pra falar"}</div>}',
      '        <form onSubmit={jSend} style={{ display:"flex", gap:8, width:"100%", marginTop:8 }}>',
      '          <input value={jInput} onChange={function(e){ setJInput(e.target.value); }} placeholder="ou digita aqui…" style={{ flex:1, background:"#0f0f12", border:"1px solid #26262f", borderRadius:14, padding:"12px 14px", color:"#f2f2f4", outline:"none", fontSize:14 }} />',
      '          <button type="submit" disabled={loading || !jInput.trim()} style={{ background:"linear-gradient(135deg,#e63946,#c1121f)", border:"none", borderRadius:14, padding:"12px 16px", color:"#0a0a0c", fontWeight:800, cursor:"pointer", opacity: loading || !jInput.trim() ? 0.45 : 1 }}>GO</button>',
      '        </form>',
      '      </div>',
      '    </main>',
      '  );',
      '}',
      ''
    ].join('\n');

    if (html.indexOf('function JarvisPanel') >= 0) {
      html = html.replace(/\/\*\s*CRIA_JARVIS_V14[0-9]\s*\*\/[\s\S]*?function JarvisPanel[\s\S]*?\n\}\n(?=function )/m, '');
      html = html.replace(/function JarvisPanel[\s\S]*?\n\}\n(?=function )/m, '');
    }

    if (html.indexOf('function ChatView') >= 0) {
      html = html.replace('function ChatView', component + 'function ChatView');
    } else if (html.indexOf('function Cria(') >= 0) {
      html = html.replace('function Cria(', component + 'function Cria(');
    }

    html = html.replace(/\/\*\s*CRIA_JARVIS_PANEL\s*\*\//g, '');
    if (html.indexOf('CRIA_JARVIS_V144') < 0) {
      html = html.replace('<title>Cria</title>', '<title>Cria</title><!-- CRIA_JARVIS_V144 -->');
    }
  } catch (e) {
    console.warn('CRIA_PATCH_JARVIS error', e);
  }
  return html;
};
