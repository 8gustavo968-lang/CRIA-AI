window.CRIA_PATCH_JARVIS = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_JARVIS_V[0-9]+\s*\*\//g, '');
    html = html.replace(/const \[mode, setMode\] = useState\([^)]+\)/g, 'const [mode, setMode] = useState("jarvis")');
    if (html.indexOf('CRIA_JARVIS_TAB') < 0 && html.indexOf('setMode("chat")') >= 0) {
      html = html.replace(/<button onClick=\{\(\) => setMode\("chat"\)\}[^>]*>[\s\S]*?<\/button>/,
        '<button onClick={() => setMode("jarvis")} style={{ ...styles.tabBtn, ...(mode === "jarvis" ? styles.tabBtnActive : {}) }}>{/* CRIA_JARVIS_TAB */}Inteligente</button>\n          $&');
    }
    if (html.indexOf('JarvisPanel messages={messages}') < 0) {
      var panel = '\n      {mode === "jarvis" && (<JarvisPanel messages={messages} setMessages={setMessages} askCria={askCria} loading={loading} setLoading={setLoading} />)}\n';
      if (html.indexOf('{showSettings && (') >= 0) html = html.replace('{showSettings && (', panel + '{showSettings && (');
      else if (html.indexOf('{mode === "chat"') >= 0) html = html.replace('{mode === "chat"', panel + '{mode === "chat"');
    }
    if (html.indexOf('function JarvisPanel') >= 0) html = html.replace(/function JarvisPanel[\s\S]*?\n\}\n(?=function )/m, '');
    var lines = [];
    lines.push("/* CRIA_JARVIS_V152 */");
    lines.push("function JarvisPanel({ messages, setMessages, askCria, loading, setLoading }) {");
    lines.push("  const [jInput, setJInput] = useState('');");
    lines.push("  const [caption, setCaption] = useState('');");
    lines.push("  const [speaking, setSpeaking] = useState(false);");
    lines.push("  const [listening, setListening] = useState(false);");
    lines.push("  const [tick, setTick] = useState(0);");
    lines.push("  const recogRef = useRef(null);");
    lines.push("  const busyRef = useRef(false);");
    lines.push("  useEffect(function(){ var i=setInterval(function(){ setTick(function(t){return t+1;}); }, 40); return function(){clearInterval(i);}; }, []);");
    lines.push("  async function jReply(text){");
    lines.push("    if (!text || busyRef.current) return;");
    lines.push("    busyRef.current = true; setLoading(true); setCaption('...');");
    lines.push("    var reply = '';");
    lines.push("    try {");
    lines.push("      var extra = '';");
    lines.push("      try { if (typeof criaWebSearch === 'function' && /pesquisa|busca|anime|filme|link/i.test(text)) { var sr = await criaWebSearch(text); if (sr) extra += '\\n\\n[RESULTADOS DA WEB]:\\n' + sr; } } catch (e) {}");
    lines.push("      try { var f = window.__criaPendingFile; if (f) { if (f.kind === 'text') extra += '\\n\\n[ARQUIVO]:\\n' + String(f.text||'').slice(0,5000); window.__criaPendingFile = null; } } catch (e) {}");
    lines.push("      var hist = messages.concat([{ role: 'user', text: text + extra }]);");
    lines.push("      try { reply = await askCria(hist, { voice: false, image: null }); } catch (e) { reply = 'to on, manda de novo'; }");
    lines.push("      if (!reply) reply = 'pode repetir?';");
    lines.push("      reply = String(reply).split('|||')[0].trim();");
    lines.push("      setMessages(function(prev){ return prev.concat([{ role: 'user', text: text }, { role: 'assistant', text: reply }]); });");
    lines.push("      setCaption(reply.slice(0, 400));");
    lines.push("      try { if (window.CRIA_SPEAK) window.CRIA_SPEAK(reply); else if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(reply.slice(0,500)); u.lang='pt-BR'; window.speechSynthesis.speak(u); } } catch (e) {}");
    lines.push("    } finally { setLoading(false); busyRef.current = false; }");
    lines.push("  }");
    lines.push("  function jSend(e){ if(e&&e.preventDefault)e.preventDefault(); var t=(jInput||'').trim(); if(!t)return; setJInput(''); jReply(t); }");
    lines.push("  function toggleLive(){");
    lines.push("    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;");
    lines.push("    if (!SR) { setCaption('sem microfone'); return; }");
    lines.push("    if (listening && recogRef.current) { try{recogRef.current.stop();}catch(e){} setListening(false); return; }");
    lines.push("    var r = new SR(); r.lang='pt-BR'; r.continuous=true; r.interimResults=true;");
    lines.push("    r.onresult=function(ev){ var f=''; for(var i=ev.resultIndex;i<ev.results.length;i++){ if(ev.results[i].isFinal) f+=ev.results[i][0].transcript; } f=(f||'').trim(); if(f&&!busyRef.current) jReply(f); };");
    lines.push("    r.onerror=function(){ setListening(false); }; r.onend=function(){ if(listening&&recogRef.current===r){ try{r.start();}catch(e){setListening(false);} } else setListening(false); };");
    lines.push("    recogRef.current=r; try{ r.start(); setListening(true);}catch(e){setListening(false);}");
    lines.push("  }");
    lines.push("  var active = speaking || listening;");
    lines.push("  var spin = (tick * 2.2) % 360;");
    lines.push("  var pulse = 0.85 + Math.sin(tick * 0.12) * 0.08 + (active ? 0.12 : 0);");
    lines.push("  return (");
    lines.push("    <main style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#000', color:'#f2f2f4', overflow:'hidden', position:'relative', minHeight:'65vh' }}>");
    lines.push("      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 45%, #1a0508 0%, #000 70%)', pointerEvents:'none' }} />");
    lines.push("      <div style={{ position:'relative', zIndex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:20, padding:24, width:'100%', maxWidth:440 }}>");
    lines.push("        <div onClick={toggleLive} style={{ width:180, height:180, position:'relative', cursor:'pointer' }}>");
    lines.push("          <div style={{ position:'absolute', inset:-6, borderRadius:'50%', background:'conic-gradient(from '+spin+'deg, transparent, #e63946, transparent, #ff4d5e, transparent)', filter:'blur(8px)', opacity:0.55*pulse }} />");
    lines.push("          <div style={{ position:'absolute', inset:16, borderRadius:'50%', border:'3px solid #e63946', boxShadow:'0 0 24px rgba(230,57,70,0.4)', opacity:pulse }} />");
    lines.push("          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>");
    lines.push("            <div style={{ fontSize:10, letterSpacing:3, color:'#e63946', fontWeight:600, textTransform:'uppercase' }}>{listening?'ouvindo':loading?'...':'toque'}</div>");
    lines.push("          </div>");
    lines.push("        </div>");
    lines.push("        <div style={{ color:'#ff6b6b', fontSize:15, textAlign:'center', minHeight:48, maxWidth:'92%', whiteSpace:'pre-wrap', wordBreak:'break-word' }}>{caption || (listening ? 'ouvindo...' : 'toque no anel ou digite')}</div>");
    lines.push("        <form onSubmit={jSend} style={{ display:'flex', gap:8, width:'100%' }}>");
    lines.push("          <input value={jInput} onChange={function(e){ setJInput(e.target.value); }} placeholder='digite aqui...' style={{ flex:1, background:'#0c0c0e', border:'1px solid #222', borderRadius:14, padding:'12px 14px', color:'#f2f2f4', outline:'none' }} />");
    lines.push("          <button type='submit' style={{ background:'#e63946', border:'none', borderRadius:14, padding:'12px 18px', color:'#fff', fontWeight:700 }}>GO</button>");
    lines.push("        </form>");
    lines.push("      </div>");
    lines.push("    </main>");
    lines.push("  );");
    lines.push("}");
    var component = lines.join('\n');
    if (html.indexOf('function ChatView') >= 0) html = html.replace('function ChatView', component + 'function ChatView');
    else if (html.indexOf('function Cria(') >= 0) html = html.replace('function Cria(', component + 'function Cria(');
  } catch (e) { console.warn('CRIA_PATCH_JARVIS', e); }
  return html;
};
