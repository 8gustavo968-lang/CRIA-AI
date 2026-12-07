window.CRIA_PATCH_JARVIS = function(html) {
  try {
    if (html.indexOf('CRIA_JARVIS_V145') >= 0) {
      html = html.replace(/\/\*\s*CRIA_JARVIS_PANEL\s*\*\//g, '');
      return html;
    }
    html = html.replace(/\/\*\s*CRIA_JARVIS_V14[0-4]\s*\*\//g, '');
    html = html.replace(/<!-- CRIA_JARVIS_V14[0-4] -->/g, '');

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
      '/* CRIA_JARVIS_V145 */',
      'function JarvisPanel({ messages, setMessages, askCria, loading, setLoading }) {',
      '  const [jInput, setJInput] = useState("");',
      '  const [caption, setCaption] = useState("");',
      '  const [speaking, setSpeaking] = useState(false);',
      '  const [listening, setListening] = useState(false);',
      '  const [tick, setTick] = useState(0);',
      '  const recogRef = useRef(null);',
      '  const busyRef = useRef(false);',
      '  useEffect(function(){ var i=setInterval(function(){ setTick(function(t){ return t+1; }); }, 30); return function(){ clearInterval(i); }; }, []);',
      '  useEffect(function(){ return function(){ try{ if(recogRef.current) recogRef.current.stop(); window.speechSynthesis && window.speechSynthesis.cancel(); }catch(e){} }; }, []);',
      '  function expandForSpeech(text){',
      '    var t = String(text||"");',
      '    var map = [',
      '      [/(^|\\s)vc(\\s|$|[.,!?])/gi, "$1você$2"],',
      '      [/(^|\\s)vcs(\\s|$|[.,!?])/gi, "$1vocês$2"],',
      '      [/(^|\\s)tb(\\s|$|[.,!?])/gi, "$1também$2"],',
      '      [/(^|\\s)tbm(\\s|$|[.,!?])/gi, "$1também$2"],',
      '      [/(^|\\s)pq(\\s|$|[.,!?])/gi, "$1porque$2"],',
      '      [/(^|\\s)qd(\\s|$|[.,!?])/gi, "$1quando$2"],',
      '      [/(^|\\s)cmg(\\s|$|[.,!?])/gi, "$1comigo$2"],',
      '      [/(^|\\s)ctg(\\s|$|[.,!?])/gi, "$1contigo$2"],',
      '      [/(^|\\s)msg(\\s|$|[.,!?])/gi, "$1mensagem$2"],',
      '      [/(^|\\s)blz(\\s|$|[.,!?])/gi, "$1beleza$2"],',
      '      [/(^|\\s)vlw(\\s|$|[.,!?])/gi, "$1valeu$2"],',
      '      [/(^|\\s)tmj(\\s|$|[.,!?])/gi, "$1tamo junto$2"],',
      '      [/(^|\\s)mto(\\s|$|[.,!?])/gi, "$1muito$2"],',
      '      [/(^|\\s)mt(\\s|$|[.,!?])/gi, "$1muito$2"],',
      '      [/(^|\\s)td(\\s|$|[.,!?])/gi, "$1tudo$2"],',
      '      [/(^|\\s)hj(\\s|$|[.,!?])/gi, "$1hoje$2"],',
      '      [/(^|\\s)dps(\\s|$|[.,!?])/gi, "$1depois$2"],',
      '      [/(^|\\s)agr(\\s|$|[.,!?])/gi, "$1agora$2"],',
      '      [/(^|\\s)pfv(\\s|$|[.,!?])/gi, "$1por favor$2"],',
      '      [/(^|\\s)oq(\\s|$|[.,!?])/gi, "$1o que$2"],',
      '      [/(^|\\s)kd(\\s|$|[.,!?])/gi, "$1cadê$2"],',
      '      [/(^|\\s)to(\\s|$|[.,!?])/gi, "$1tô$2"],',
      '      [/(^|\\s)ta(\\s|$|[.,!?])/gi, "$1tá$2"],',
      '      [/(^|\\s)ne(\\s|$|[.,!?])/gi, "$1né$2"]',
      '    ];',
      '    for (var i=0;i<map.length;i++) t = t.replace(map[i][0], map[i][1]);',
      '    return t.replace(/\\s{2,}/g, " ").trim();',
      '  }',
      '  function detectMood(text){',
      '    var t = String(text||"").toLowerCase();',
      '    if (/kk+|haha|rsrs|zoeira|piada|meme|lol|zuar|brincadeira/.test(t)) return "fun";',
      '    if (/sério|importante|cuidado|atenção|urgente|grave|problema|erro/.test(t)) return "serious";',
      '    if (/\\?|como|por que|explica|me fala|o que/.test(t)) return "curious";',
      '    return "normal";',
      '  }',
      '  function jSpeak(text){',
      '    return new Promise(function(resolve){',
      '      try {',
      '        if (!window.speechSynthesis) { resolve(); return; }',
      '        window.speechSynthesis.cancel();',
      '        var spoken = expandForSpeech(text);',
      '        var mood = detectMood(text);',
      '        var chunks = spoken.split(/(?<=[.!?…])\\s+/).filter(Boolean);',
      '        if (!chunks.length) chunks = [spoken];',
      '        var displayChunks = String(text).split(/(?<=[.!?…])\\s+/).filter(Boolean);',
      '        if (!displayChunks.length) displayChunks = [String(text)];',
      '        var idx = 0;',
      '        setSpeaking(true);',
      '        setCaption(displayChunks[0] || text);',
      '        function speakNext(){',
      '          if (idx >= chunks.length) { setSpeaking(false); setCaption(""); resolve(); return; }',
      '          var chunk = chunks[idx];',
      '          setCaption(displayChunks[idx] || chunk);',
      '          idx++;',
      '          var u = new SpeechSynthesisUtterance(chunk);',
      '          u.lang = "pt-BR";',
      '          if (mood === "fun") { u.rate = 1.18; u.pitch = 1.1; }',
      '          else if (mood === "serious") { u.rate = 0.96; u.pitch = 0.9; }',
      '          else if (mood === "curious") { u.rate = 1.06; u.pitch = 1.05; }',
      '          else { u.rate = 1.05; u.pitch = 1.0; }',
      '          var voices = window.speechSynthesis.getVoices() || [];',
      '          var v = voices.find(function(x){ return /pt(-|_)?BR/i.test(x.lang) && /female|google|luciana|maria|francisca/i.test(x.name); })',
      '            || voices.find(function(x){ return /pt(-|_)?BR/i.test(x.lang); })',
      '            || voices.find(function(x){ return /pt|Portuguese/i.test(x.lang+" "+x.name); });',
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
      '  var active = speaking || listening;',
      '  var spin = (tick * 2.2) % 360;',
      '  var spin2 = (tick * -1.6) % 360;',
      '  var pulse = 0.85 + Math.sin(tick * 0.12) * 0.08 + (active ? 0.12 : 0);',
      '  var scale = active ? 1.06 + Math.sin(tick * 0.15) * 0.04 : 1;',
      '  return (',
      '    <main style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#000", color:"#f2f2f4", overflow:"hidden", position:"relative", minHeight:"65vh" }}>',
      '      <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse at 50% 45%, #1a0508 0%, #050203 45%, #000 75%)", pointerEvents:"none" }} />',
      '      <div style={{ position:"relative", zIndex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:28, padding:"24px 16px", width:"100%", maxWidth:440 }}>',
      '        <div onClick={toggleLive} style={{ width:200, height:200, position:"relative", cursor:"pointer", transform:"scale("+scale+")", transition:"transform .15s ease", WebkitTapHighlightColor:"transparent" }}>',
      '          <div style={{ position:"absolute", inset:-8, borderRadius:"50%", background:"conic-gradient(from "+spin+"deg, transparent 0%, #e63946 12%, transparent 28%, #ff4d5e 42%, transparent 58%, #c1121f 72%, transparent 88%)", filter:"blur(10px)", opacity:0.55*pulse }} />',
      '          <div style={{ position:"absolute", inset:-4, borderRadius:"50%", background:"conic-gradient(from "+spin2+"deg, transparent 5%, #ff6b6b 18%, transparent 35%, #e63946 50%, transparent 65%, #ff8787 80%, transparent 95%)", filter:"blur(6px)", opacity:0.7*pulse }} />',
      '          <div style={{ position:"absolute", inset:18, borderRadius:"50%", border:"3px solid transparent", background:"conic-gradient(from "+spin+"deg, #3a0a10, #e63946, #ff8787, #e63946, #7a1520, #ff4d5e, #e63946, #3a0a10) border-box", WebkitMask:"linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)", WebkitMaskComposite:"xor", maskComposite:"exclude", boxShadow:"0 0 30px rgba(230,57,70,0.5), inset 0 0 20px rgba(230,57,70,0.15)", opacity:pulse }} />',
      '          <div style={{ position:"absolute", inset:32, borderRadius:"50%", border:"1.5px solid rgba(255,100,110,"+(0.25+(active?0.35:0))+")", boxShadow:"0 0 24px rgba(230,57,70,0.25)" }} />',
      '          <div style={{ position:"absolute", inset:50, borderRadius:"50%", background:"radial-gradient(circle, rgba(230,57,70,"+(active?0.22:0.08)+") 0%, transparent 70%)" }} />',
      '          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>',
      '            <div style={{ fontSize:10, letterSpacing:3, color:"#e63946", fontWeight:600, opacity: active ? 0.95 : 0.55, textTransform:"uppercase" }}>{speaking ? "falando" : listening ? "ouvindo" : loading ? "…" : "toque"}</div>',
      '          </div>',
      '        </div>',
      '        {caption ? <div style={{ color:"#ff6b6b", fontSize:16, lineHeight:1.55, textAlign:"center", maxWidth:"90%", minHeight:48, fontWeight:500, textShadow:"0 0 24px rgba(230,57,70,0.4)", padding:"0 8px" }}>{caption}</div> : <div style={{ minHeight:48, opacity:0.4, fontSize:13, color:"#888" }}>{listening ? "tô te ouvindo…" : "toque no anel pra falar"}</div>}',
      '        <form onSubmit={jSend} style={{ display:"flex", gap:8, width:"100%", marginTop:4 }}>',
      '          <input value={jInput} onChange={function(e){ setJInput(e.target.value); }} placeholder="ou digite aqui…" style={{ flex:1, background:"#0c0c0e", border:"1px solid #222", borderRadius:14, padding:"12px 14px", color:"#f2f2f4", outline:"none", fontSize:14 }} />',
      '          <button type="submit" disabled={loading || !jInput.trim()} style={{ background:"linear-gradient(135deg,#e63946,#c1121f)", border:"none", borderRadius:14, padding:"12px 18px", color:"#fff", fontWeight:700, cursor:"pointer", opacity: loading || !jInput.trim() ? 0.4 : 1, letterSpacing:0.5 }}>GO</button>',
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
    if (html.indexOf('CRIA_JARVIS_V145') < 0) {
      html = html.replace('<title>Cria</title>', '<title>Cria</title><!-- CRIA_JARVIS_V145 -->');
    }
  } catch (e) {
    console.warn('CRIA_PATCH_JARVIS error', e);
  }
  return html;
};
