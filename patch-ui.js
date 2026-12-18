window.CRIA_PATCH_UI = function(html) {
  try {
    // always strip leaked comment (even on re-entry)
    html = html.replace(/\/\*\s*CRIA_JARVIS_PANEL\s*\*\//g, '');
    html = html.replace(/\/conectar[^\n]*/gi, '');

    html = html.replace(/<style id="cria-text-spacing-fix">[\s\S]*?<\/style>/g, "");
    html = html.replace("</head>", '<style id="cria-text-spacing-fix">html,body,body *{letter-spacing:0!important;word-spacing:0!important;font-kerning:normal!important;font-variant-ligatures:normal!important;text-rendering:auto!important}input,textarea,button{letter-spacing:0!important;word-spacing:0!important}</style></head>');
    if (html.indexOf('CRIA_UI_RED_V3') >= 0) return html;

    html = html.replace('<title>Cria</title>', '<title>Cria</title><!-- CRIA_UI_RED_V3 -->');
    html = html.replace('<!-- CRIA_UI_DARK_V1 -->', '');
    html = html.replace('<!-- CRIA_UI_RED_V2 -->', '');

    var map = [
      ['#0F1320', '#0a0a0c'],
      ['#0f1320', '#0a0a0c'],
      ['#14161F', '#0d0d10'],
      ['#171C2C', '#121216'],
      ['#1A1F2E', '#16161c'],
      ['#1a1f2e', '#16161c'],
      ['#232A3D', '#1c1c24'],
      ['#2A3149', '#26262f'],
      ['#2A3148', '#26262f'],
      ['#3A4566', '#33333f'],
      ['#EDEFF5', '#f2f2f4'],
      ['#9AA3B8', '#9a9aa8'],
      ['#6E7690', '#6e6e7a'],
      ['#F2B705', '#e63946'],
      ['#f0c014', '#e63946'],
      ['#e8a800', '#c1121f'],
      ['#8C7CF0', '#ff6b6b'],
      ['#9b8cff', '#ff6b6b'],
      ['#4FD1C5', '#ff8787'],
      ['#5ee0d4', '#ff8787']
    ];
    for (var i = 0; i < map.length; i++) {
      html = html.split(map[i][0]).join(map[i][1]);
    }

    html = html.replace(
      'bubble: { maxWidth: "78%", padding: "12px 16px", borderRadius: "18px", fontSize: "15px", lineHeight: 1.5, wordBreak: "break-word" },',
      'bubble: { maxWidth: "82%", padding: "12px 16px", borderRadius: "18px", fontSize: "15px", lineHeight: 1.55, wordBreak: "break-word", boxShadow: "0 4px 24px rgba(0,0,0,0.45)" },'
    );
    html = html.replace(
      /bubbleUser:\s*\{\s*background:\s*"[^"]+",\s*color:\s*"[^"]+",\s*borderBottomRightRadius:\s*"4px"[^}]*\}/,
      'bubbleUser: { background: "linear-gradient(135deg,#e63946,#c1121f)", color: "#0a0a0c", borderBottomRightRadius: "4px", fontWeight: 500 }'
    );
    html = html.replace(
      /bubbleAssistant:\s*\{\s*background:\s*"[^"]+",\s*color:\s*"[^"]+",\s*borderBottomLeftRadius:\s*"4px"[^}]*\}/,
      'bubbleAssistant: { background: "#141418", color: "#f2f2f4", borderBottomLeftRadius: "4px", border: "1px solid #26262f" }'
    );

    html = html.replace(
      /page:\s*\{\s*minHeight:\s*"100vh",\s*width:\s*"100%",\s*background:\s*"[^"]+",\s*color:\s*"[^"]+",\s*fontFamily:\s*"[^"]+",\s*display:\s*"flex",\s*flexDirection:\s*"column"\s*\}/,
      'page: { minHeight: "100vh", width: "100%", background: "radial-gradient(ellipse at top,#1a0a0c 0%,#0a0a0c 55%)", color: "#f2f2f4", fontFamily: "\'Inter\', system-ui, sans-serif", display: "flex", flexDirection: "column" }'
    );

    html = html.replace(
      /header:\s*\{\s*display:\s*"flex",\s*alignItems:\s*"center",\s*justifyContent:\s*"space-between",\s*padding:\s*"[^"]+",\s*borderBottom:\s*"[^"]+",\s*flexWrap:\s*"wrap",\s*gap:\s*"[^"]+"[^}]*\}/,
      'header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid #1c1c24", flexWrap: "wrap", gap: "10px", background: "rgba(10,10,12,0.9)", backdropFilter: "blur(14px)", position: "sticky", top: 0, zIndex: 20 }'
    );

    html = html.replace(
      /sendBtn:\s*\{\s*background:\s*"[^"]+",\s*color:\s*"[^"]+",\s*border:\s*"none",\s*borderRadius:\s*"[^"]+",\s*padding:\s*"[^"]+",\s*fontSize:\s*"[^"]+",\s*fontWeight:\s*[^,]+,\s*cursor:\s*"pointer"[^}]*\}/,
      'sendBtn: { background: "linear-gradient(135deg,#e63946,#c1121f)", color: "#0a0a0c", border: "none", borderRadius: "14px", padding: "0 20px", fontSize: "15px", fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 20px rgba(230,57,70,0.3)" }'
    );

    html = html.replace(
      /input:\s*\{\s*flex:\s*1,\s*background:\s*"[^"]+",\s*border:\s*"1px solid [^"]+",\s*borderRadius:\s*"[^"]+",\s*padding:\s*"[^"]+",\s*color:\s*"[^"]+",\s*fontSize:\s*"[^"]+",\s*fontFamily:\s*"[^"]+",\s*outline:\s*"none"\s*\}/,
      'input: { flex: 1, background: "#121216", border: "1px solid #26262f", borderRadius: "14px", padding: "12px 14px", color: "#f2f2f4", fontSize: "15px", fontFamily: "\'Inter\', system-ui, sans-serif", outline: "none" }'
    );
  } catch (e) {
    console.warn('CRIA_PATCH_UI error', e);
  }
  return html;
};
