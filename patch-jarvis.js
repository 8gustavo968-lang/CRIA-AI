window.CRIA_PATCH_JARVIS = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_JARVIS_V1[0-9]+\s*\*\//g, '');
    html = html.replace(/<!-- CRIA_JARVIS_V1[0-9]+ -->/g, '');

    html = html.replace(/const \[mode, setMode\] = useState\([^)]+\)/g, 'const [mode, setMode] = useState("jarvis")');

    if (html.indexOf('CRIA_JARVIS_TAB') < 0) {
      if (html.indexOf('setMode("chat")') >= 0) {
        html = html.replace(
          /<button onClick=\{\(\) => setMode\("chat"\)\}[^>]*>[\s\S]*?<\/button>/,
          '<button onClick={() => setMode("jarvis")} style={{ ...styles.tabBtn, ...(mode === "jarvis" ? styles.tabBtnActive : {}) }}>{/* CRIA_JARVIS_TAB */}Inteligente</button>\n          $&'
        );
      }
      if (html.indexOf('CRIA_JARVIS_TAB') < 0 && html.indexOf('setMode("image")') >= 0) {
        html = html.replace(
          /<button onClick=\{\(\) => setMode\("image"\)\}[^>]*>[\s\S]*?<\/button>/,
          '<button onClick={() => setMode("jarvis")} style={{ ...styles.tabBtn, ...(mode === "jarvis" ? styles.tabBtnActive : {}) }}>{/* CRIA_JARVIS_TAB */}Inteligente</button>\n          $&'
        );
      }
    }

    if (html.indexOf('JarvisPanel messages={messages}') < 0) {
      var panel = '\n      {mode === "jarvis" && (\n        <JarvisPanel messages={messages} setMessages={setMessages} askCria={askCria} loading={loading} setLoading={setLoading} />\n      )}\n';
      if (html.indexOf('{showSettings && (') >= 0) {
        html = html.replace('{showSettings && (', panel + '      {showSettings && (');
      } else if (html.indexOf('{mode === "chat"') >= 0) {
        html = html.replace('{mode === "chat"', panel + '      {mode === "chat"');
      }
    }

    if (html.indexOf('function JarvisPanel') >= 0) {
      html = html.replace(/function JarvisPanel[\s\S]*?\n\}\n(?=function )/m, '');
    }

    var lines = [];
    lines.push('/* CRIA_JARVIS_V151 */');
    lines.push('function JarvisPanel({ messages, setMessages, askCria, loading, setLoading }) {');
    lines.push('  const [jInput, setJInput] = useState("");');
    lines.push('  const [captionHtml, setCaptionHtml] = useState("");');
    lines.push('  const [speaking, setSpeaking] = useState(false);');
    lines.push('  const [listening, setListening] = useState(false);');
    lines.push('  const [tick, setTick] = useState(0);');
    lines.push('  const [pendingLabel, setPendingLabel] = useState("");');
    lines.push('  const recogRef = useRef(null);');
    lines.push('  const busyRef = useRef(false);');
    lines.push('  useEffect(function(){ var i=setInterval(function(){ setTick(function(t){ return t+1; }); }, 30); return function(){ clearInterval(i); }; }, []);');
    lines.push('  useEffect(function(){ return function(){ try{ if(recogRef.current) recogRef.current.stop(); if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){} }; }, []);');
    lines.push('  useEffect(function(){ var t=setInterval(function(){ try{ var f=window.__criaPendingFile; setPendingLabel(f&&f.name?("anexo: "+f.name):""); }catch(e){} }, 800); return function(){ clearInterval(t); }; }, []);');
    lines.push('  function linkify(text){');
    lines.push('    if (typeof criaLinkifyHtml === "function") return criaLinkifyHtml(text);');
    lines.push('    var s = String(text||"");');
    lines.push('    s = s.replace(/&/g,"&").replace(/</g,"<");');
    lines.push('    return s.replace(/(https?:\\/\\/[^\\s<]+)/g, function(u){');
    lines.push('      return "<a href=\\"" + u + "\\" target=\\"_blank\\" rel=\\"noopener\\" style=\\"color:#ff8a95;text-decoration:underline;word-break:break-all\\">" + u + "</a>";');
    lines.push('    });');
    lines.push('  }');
    lines.push('  function expandForSpeech(text){');
    lines.push('    var t = String(text||"");');
    lines.push('    t = t.replace(/\\bvc\\b/gi,"voce").replace(/\\btbm?\\b/gi,"tambem").replace(/\\bpq\\b/gi,"porque");');
    lines.push('    return t;');
    lines.push('  }');
    lines.push('  function jSpeak(text){');
    lines.push('    return new Promise(async function(resolve){');
    lines.push('      try {');
    lines.push('        setSpeaking(true);');
    lines.push('        setCaptionHtml(linkify(String(text).slice(0,600)));');
    lines.push('        var spoken = expandForSpeech(text);');
    lines.push('        try {');
    lines.push('          if (window.CRIA_FISH_SPEAK) { var ok = await window.CRIA_FISH_SPEAK(spoken); if (ok) { setSpeaking(false); resolve(); return; } }');
    lines.push('          if (window.CRIA_SPEAK) { window.CRIA_SPEAK(spoken); setTimeout(function(){ setSpeaking(false); resolve(); }, Math.min(12000, 800 + spoken.length * 45)); return; }');
    lines.push('        } catch (e) {}');
    lines.push('        if (!window.speechSynthesis) { setSpeaking(false); resolve(); return; }');
    lines.push('        window.speechSynthesis.cancel();');
    lines.push('        var u = new SpeechSynthesisUtterance(spoken.slice(0,800));');
    lines.push('        u.lang = "pt-BR"; u.rate = 1.05;');
    lines.push('        u.onend = function(){ setSpeaking(false); resolve(); };');
    lines.push('        u.onerror = function(){ setSpeaking(false); resolve(); };');
    lines.push('        window.speechSynthesis.speak(u);');
    lines.push('      } catch (e) { setSpeaking(false); resolve(); }');
    lines.push('    });');
    lines.push('  }');
    lines.push('  async function jReply(text){');
    lines.push('    if (!text || busyRef.current) return;');
    lines.push('    busyRef.current = true;');
    lines.push('    setLoading(true);');
    lines.push('    setCaptionHtml("...");');
    lines.push('    var reply = "";');
    lines.push('    var imgArg = null;');
    lines.push('    try {');
    lines.push('      var extra = "";');
    lines.push('      try {');
    lines.push('        if (typeof criaWebSearch === "function" && /\\b(pesquisa|busca|anime|filme|link|site)\\b/i.test(text)) {');
    lines.push('          var sr = await criaWebSearch(text);');
    lines.push('          if (sr) extra += "\\n\\n[RESULTADOS DA WEB]:\\n" + sr;');
    lines.push('        } else if (typeof criaIsSearchIntent === "function") {');
    lines.push('          var sq = criaIsSearchIntent(text);');
    lines.push('          if (sq && typeof criaWebSearch === "function") {');
    lines.push('            var sr2 = await criaWebSearch(sq);');
    lines.push('            if (sr2) extra += "\\n\\n[RESULTADOS DA WEB]:\\n" + sr2;');
    lines.push('          }');
    lines.push('        }');
    lines.push('      } catch (we) {}');
    lines.push('      try {');
    lines.push('        var f = window.__criaPendingFile;');
    lines.push('        if (f) {');
    lines.push('          if (f.kind === "text") extra += "\\n\\n[ARQUIVO " + f.name + "]:\\n" + String(f.text||"").slice(0,6000);');
    lines.push('          else if (f.kind === "image") { imgArg = { mime: f.mime, data: f.data }; extra += "\\n\\n[imagem: " + f.name + "]"; }');
    lines.push('          else extra += "\\n\\n[arquivo: " + f.name + "]";');
    lines.push('          window.__criaPendingFile = null; setPendingLabel("");');
    lines.push('        }');
    lines.push('      } catch (fe) {}');
    lines.push('      var hist = messages.concat([{ role: "user", text: text + (extra ? ("\\n" + extra) : "") }]);');
    lines.push('      try { reply = await askCria(hist, { voice: false, image: imgArg }); } catch (err) { reply = "to on. te ouvi. manda o proximo."; }');
    lines.push('      if (!reply) reply = "pode repetir?";');
    lines.push('      reply = String(reply).split("|||")[0].replace(/\\[FOTO:[^\\]]*\\]/gi, "").trim();');
    lines.push('      setMessages(function(prev){ return prev.concat([{ role: "user", text: text }, { role: "assistant", text: reply }]); });');
    lines.push('      await jSpeak(reply);');
    lines.push('    } finally { setLoading(false); busyRef.current = false; }');
    lines.push('  }');
    lines.push('  function jSend(e){ if (e && e.preventDefault) e.preventDefault(); var text = (jInput || "").trim(); if (!text) return; setJInput(""); jReply(text); }');
    lines.push('  function toggleLive(){');
    lines.push('    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;');
    lines.push('    if (!SR) { setCaptionHtml("microfone nao rola"); return; }');
    lines.push('    if (listening && recogRef.current) { try { recogRef.current.stop(); } catch (e) {} setListening(false); return; }');
    lines.push('    var r = new SR();');
    lines.push('    r.lang = "pt-BR"; r.continuous = true; r.interimResults = true;');
    lines.push('    r.onresult = function(ev){ var finalTxt = ""; for (var i = ev.resultIndex; i < ev.results.length; i++) { if (ev.results[i].isFinal) finalTxt += ev.results[i][0].transcript; } finalTxt = (finalTxt || "").trim(); if (finalTxt && !busyRef.current && !speaking) jReply(finalTxt); };');
    lines.push('    r.onerror = function(){ setListening(false); };');
    lines.push('    r.onend = function(){ if (listening && recogRef.current === r) { try { r.start(); } catch (e) { setListening(false); } } else setListening(false); };');
    lines.push('    recogRef.current = r;');
    lines.push('    try { r.start(); setListening(true); } catch (e) { setListening(false); }');
    lines.push('  }');
    lines.push('  var active = speaking || listening;');
    lines.push('  var spin = (tick * 2.2) % 360;');
    lines.push('  var pulse = 0.85 + Math.sin(tick * 0.12) * 0.08 + (active ? 0.12 : 0);');
    lines.push('  var scale = active ? 1.06 : 1;');
    lines.push('  return (');
    lines.push('    <main style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#000", color: "#f2f2f4", overflow: "hidden", position: "relative", minHeight: "65vh" }}>');
    lines.push('      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #1a0508 0%, #050203 45%, #000 75%)", pointerEvents: "none" }} />');
    lines.push('      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, padding: "24px 16px", width: "100%", maxWidth: 440 }}>');
    lines.push('        <div onClick={toggleLive} style={{ width: 200, height: 200, position: "relative", cursor: "pointer", transform: "scale(" + scale + ")", transition: "transform .15s ease" }}>');
    lines.push('          <div style={{ position: "absolute", inset: -6, borderRadius: "50%", background: "conic-gradient(from " + spin + "deg, transparent, #e63946, transparent, #ff4d5e, transparent)", filter: "blur(8px)", opacity: 0.6 * pulse }} />');
    lines.push('          <div style={{ position: "absolute", inset: 18, borderRadius: "50%", border: "3px solid #e63946", boxShadow: "0 0 28px rgba(230,57,70,0.45)", opacity: pulse }} />');
    lines.push('          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>');
    lines.push('            <div style={{ fontSize: 10, letterSpacing: 3, color: "#e63946", fontWeight: 600, textTransform: "uppercase" }}>{speaking ? "falando" : listening ? "ouvindo" : loading ? "..." : "toque"}</div>');
    lines.push('          </div>');
    lines.push('        </div>');
    lines.push('        {captionHtml ? <div style={{ color: "#ff6b6b", fontSize: 15, lineHeight: 1.55, textAlign: "center", maxWidth: "92%", minHeight: 48 }} dangerouslySetInnerHTML={{ __html: captionHtml }} /> : <div style={{ minHeight: 48, opacity: 0.4, fontSize: 13, color: "#888" }}>{listening ? "to te ouvindo..." : "toque no anel pra falar"}</div>}');
    lines.push('        {pendingLabel ? <div style={{ fontSize: 12, color: "#e63946" }}>{pendingLabel}</div> : null}');
    lines.push('        <form onSubmit={jSend} style={{ display: "flex", gap: 8, width: "100%" }}>');
    lines.push('          <input value={jInput} onChange={function(e){ setJInput(e.target.value); }} placeholder="pesquisa, anime, arquivo..." style={{ flex: 1, background: "#0c0c0e", border: "1px solid #222", borderRadius: 14, padding: "12px 14px", color: "#f2f2f4", outline: "none", fontSize: 14 }} />');
    lines.push('          <button type="submit" disabled={loading || !jInput.trim()} style={{ background: "linear-gradient(135deg,#e63946,#c1121f)", border: "none", borderRadius: 14, padding: "12px 18px", color: "#fff", fontWeight: 700, cursor: "pointer", opacity: loading || !jInput.trim() ? 0.4 : 1 }}>GO</button>');
    lines.push('        </form>');
    lines.push('        <div style={{ fontSize: 11, color: "#666", textAlign: "center" }}>Anexo no topo · Conversar = chat normal</div>');
    lines.push('      </div>');
    lines.push('    </main>');
    lines.push('  );');
    lines.push('}');
    lines.push('');
    var component = lines.join('\n');

    if (html.indexOf('function ChatView') >= 0) html = html.replace('function ChatView', component + 'function ChatView');
    else if (html.indexOf('function Cria(') >= 0) html = html.replace('function Cria(', component + 'function Cria(');

    html = html.replace(/\/\*\s*CRIA_JARVIS_PANEL\s*\*\//g, '');
    if (html.indexOf('CRIA_JARVIS_V151') < 0) html = html.replace('<title>Cria</title>', '<title>Cria</title><!-- CRIA_JARVIS_V151 -->');
  } catch (e) { console.warn('CRIA_PATCH_JARVIS error', e); }
  return html;
};
