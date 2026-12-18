window.CRIA_PATCH_UX = function(html) {
  try {
    if (html.indexOf('CRIA_UX_V149') >= 0) return html;

    var helpers =
      "  /* CRIA_UX_V149 */\n" +
      "  function criaEscapeHtml(s){\n" +
      "    return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\\x22/g,'&quot;');\n" +
      "  }\n" +
      "  function criaLinkifyHtml(text){\n" +
      "    var s = criaEscapeHtml(text);\n" +
      "    s = s.replace(/(https?:\\/\\/[^\\s<&]+)/g, function(u){\n" +
      "      var clean = u.replace(/[.,);\\]]+$/, '');\n" +
      "      var trail = u.slice(clean.length);\n" +
      "      return '<a href=\"' + clean + '\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:#ff8a95;text-decoration:underline;word-break:break-all\">' + clean + '</a>' + trail;\n" +
      "    });\n" +
      "    return s;\n" +
      "  }\n" +
      "  function criaCopyText(t){\n" +
      "    t = String(t||'');\n" +
      "    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t); } catch(e){}\n" +
      "    try { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch(e){}\n" +
      "  }\n";

    if (html.indexOf('function ChatView') >= 0) {
      html = html.replace('function ChatView', helpers + 'function ChatView');
    }

    // bubble with existing speak btn
    html = html.replace(
      'styles.bubbleAssistant) }}><span>{m.text}</span>{m.role === "assistant" && (<button type="button" onClick={function(){ speakText(m.text); }} title="Ouvir" style={{marginLeft:"8px",background:"transparent",border:"none",color:"#F2B705",cursor:"pointer",fontSize:"15px",padding:"0 2px",verticalAlign:"middle",opacity:0.9}}>🔊</button>)}</div>',
      'styles.bubbleAssistant) }}><span dangerouslySetInnerHTML={{ __html: (typeof criaLinkifyHtml==="function"?criaLinkifyHtml(m.text):m.text) }} /><span style={{marginLeft:6,whiteSpace:"nowrap"}}>{m.role==="assistant"&&(<button type="button" onClick={function(){ speakText(m.text); }} title="Ouvir" style={{background:"transparent",border:"none",color:"#F2B705",cursor:"pointer",fontSize:14,padding:"0 2px"}}>🔊</button>)}<button type="button" onClick={function(){ if(typeof criaCopyText==="function") criaCopyText(m.text); }} title="Copiar" style={{background:"transparent",border:"none",color:"#9a9aa8",cursor:"pointer",fontSize:13,padding:"0 2px"}}>📋</button></span></div>'
    );

    // generic bubbles: only first few assistant/user text nodes — careful replace once
    if (html.indexOf('criaLinkifyHtml(m.text)') < 0) {
      html = html.replace(
        '{m.text}</div>',
        '<span dangerouslySetInnerHTML={{ __html: (typeof criaLinkifyHtml==="function"?criaLinkifyHtml(m.text):String(m.text||"")) }} /><button type="button" onClick={function(){ if(typeof criaCopyText==="function") criaCopyText(m.text); }} title="Copiar" style={{marginLeft:6,background:"transparent",border:"none",color:"#9a9aa8",cursor:"pointer",fontSize:12,padding:"0 2px",verticalAlign:"middle"}}>📋</button></div>'
      );
    }
  } catch (e) {
    console.warn('CRIA_PATCH_UX error', e);
  }
  return html;
};
