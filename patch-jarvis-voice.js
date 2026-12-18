/* CRIA_JARVIS_VOICE_V1
   XTTS-v2 is used ONLY by JarvisPanel. Normal chat voice is untouched.
   Configure the backend base URL with the VOZ button in Jarvis.
   Backend contract: POST /synthesize { text, language:"pt" } -> audio bytes.
*/
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (html.indexOf("CRIA_JARVIS_XTTS_V1") >= 0) return html;

    var helper = [
      "/* CRIA_JARVIS_XTTS_V1 */",
      "window.CRIA_JARVIS_STOP = function(){",
      "  try { var a=window.__criaJarvisXttsAudio; if(a){ a.pause(); a.currentTime=0; } } catch(e){}",
      "};",
      "window.CRIA_JARVIS_SPEAK = async function(text){",
      "  var t=String(text||'').trim(); if(!t) return;",
      "  var base=''; try { base=(localStorage.getItem('cria_jarvis_xtts_url')||'').trim(); } catch(e){}",
      "  if(base){",
      "    try {",
      "      var endpoint=base.replace(/\\/$/,'');",
      "      if(!/\\/synthesize$/i.test(endpoint)) endpoint += '/synthesize';",
      "      var res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t.slice(0,1200),language:'pt'})});",
      "      if(!res.ok) throw new Error('XTTS HTTP '+res.status);",
      "      var blob=await res.blob();",
      "      if(!blob.size) throw new Error('XTTS retornou áudio vazio');",
      "      var old=window.__criaJarvisXttsAudio;",
      "      if(old){ try{old.pause(); if(old.src && old.src.indexOf('blob:')===0) URL.revokeObjectURL(old.src);}catch(e){} }",
      "      var url=URL.createObjectURL(blob);",
      "      var audio=new Audio(url); window.__criaJarvisXttsAudio=audio; audio.volume=0.95;",
      "      await audio.play();",
      "      await new Promise(function(resolve,reject){ audio.onended=function(){resolve();}; audio.onerror=function(){reject(new Error('Falha ao reproduzir áudio XTTS'));}; });",
      "      try{URL.revokeObjectURL(url);}catch(e){}",
      "      return;",
      "    } catch(err){ console.warn('Jarvis XTTS indisponível; usando voz alternativa.',err); }",
      "  }",
      "  if(typeof window.CRIA_SPEAK==='function') return await window.CRIA_SPEAK(t);",
      "  if(window.speechSynthesis){",
      "    window.speechSynthesis.cancel();",
      "    var u=new SpeechSynthesisUtterance(t); u.lang='pt-BR'; u.rate=0.94; u.pitch=1.16; u.volume=0.95;",
      "    var vs=window.speechSynthesis.getVoices()||[]; var pt=vs.filter(function(v){return /^pt/i.test(v.lang||'');});",
      "    var female=pt.find(function(v){return /female|mulher|luciana|maria|camila|fernanda|vitoria|vitória/i.test(v.name||'');});",
      "    if(female) u.voice=female;",
      "    window.speechSynthesis.speak(u);",
      "  }",
      "};"
    ].join("\n");

    if (html.indexOf("function JarvisPanel") >= 0) {
      html = html.replace("function JarvisPanel", helper + "\nfunction JarvisPanel");
    } else {
      console.warn("JarvisPanel não encontrado; XTTS não foi conectado.");
      return html;
    }

    var oldSpeak = "if (window.CRIA_SPEAK) {\n          await window.CRIA_SPEAK(reply);\n          setSpeaking(false);\n        } else if (window.speechSynthesis) {";
    var newSpeak = "if (window.CRIA_JARVIS_SPEAK) {\n          await window.CRIA_JARVIS_SPEAK(reply);\n          setSpeaking(false);\n        } else if (window.speechSynthesis) {";
    if (html.indexOf(oldSpeak) >= 0) html = html.replace(oldSpeak,newSpeak);
    else console.warn("Ponto de fala do Jarvis não encontrado; revise a integração.");

    html = html.replace(
      "function hardStop(){\n    try { if (window.CRIA_STOP_SPEAK)",
      "function hardStop(){\n    try { if (window.CRIA_JARVIS_STOP) window.CRIA_JARVIS_STOP(); } catch(e){}\n    try { if (window.CRIA_STOP_SPEAK)"
    );

    var stopButton = "<button type='button' onClick={hardStop}";
    var voiceButton = "<button type='button' onClick={function(){var old=localStorage.getItem('cria_jarvis_xtts_url')||'';var value=window.prompt('Cole a URL base do servidor XTTS-v2. Ex.: https://seu-servidor.com',old);if(value!==null){localStorage.setItem('cria_jarvis_xtts_url',value.trim().replace(/\\/$/,''));window.alert(value.trim()?'Endpoint XTTS salvo neste dispositivo.':'Endpoint XTTS removido.');}}} style={{ background:'#252525', border:'1px solid #555', borderRadius:14, padding:'12px 10px', color:'#fff', fontWeight:700 }}>VOZ</button>\n          " + stopButton;
    if (html.indexOf(stopButton) >= 0) html = html.replace(stopButton,voiceButton);

  } catch(e) { console.warn("CRIA_PATCH_JARVIS_VOICE",e); }
  return html;
};
