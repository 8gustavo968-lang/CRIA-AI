/* CRIA_JARVIS_VOICE_V2
   TTS.ai Kokoro / Dora is used ONLY by JarvisPanel.
   Normal chat voice remains untouched. Anonymous free API; no key in frontend.
*/
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (html.indexOf("CRIA_JARVIS_DORA_V2") >= 0) return html;

    var helper = [
      "/* CRIA_JARVIS_DORA_V2 */",
      "window.CRIA_JARVIS_STOP = function(){",
      "  try { var a=window.__criaJarvisDoraAudio; if(a){ a.pause(); a.currentTime=0; } } catch(e){}",
      "};",
      "window.CRIA_JARVIS_SPEAK = async function(text){",
      "  var t=String(text||'').trim(); if(!t) return;",
      "  try {",
      "    var res=await fetch('https://api.tts.ai/v1/tts/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'kokoro',voice:'pf_dora',language:'pt',text:t.slice(0,500),format:'mp3',speed:0.96})});",
      "    if(!res.ok) throw new Error('TTS.ai HTTP '+res.status);",
      "    var job=await res.json();",
      "    if(!job.uuid) throw new Error(job.error||'A API não retornou o código do áudio');",
      "    var result=null;",
      "    for(var i=0;i<40;i++){",
      "      await new Promise(function(resolve){setTimeout(resolve,1500);});",
      "      var poll=await fetch('https://api.tts.ai/v1/speech/results/?uuid='+encodeURIComponent(job.uuid));",
      "      if(!poll.ok) throw new Error('Consulta do áudio HTTP '+poll.status);",
      "      result=await poll.json();",
      "      if(result.status==='completed' && result.result_url) break;",
      "      if(result.status==='failed') throw new Error(result.error||'A geração de voz falhou');",
      "    }",
      "    if(!result || !result.result_url) throw new Error('A geração demorou demais');",
      "    var audioRes=await fetch(result.result_url);",
      "    if(!audioRes.ok) throw new Error('Não foi possível baixar o áudio');",
      "    var blob=await audioRes.blob();",
      "    if(!blob.size) throw new Error('A API retornou áudio vazio');",
      "    var old=window.__criaJarvisDoraAudio;",
      "    if(old){try{old.pause();if(old.src&&old.src.indexOf('blob:')===0)URL.revokeObjectURL(old.src);}catch(e){}}",
      "    var url=URL.createObjectURL(blob);",
      "    var audio=new Audio(url); window.__criaJarvisDoraAudio=audio; audio.volume=0.95;",
      "    await audio.play();",
      "    await new Promise(function(resolve,reject){audio.onended=function(){resolve();};audio.onerror=function(){reject(new Error('Falha ao reproduzir a voz Dora'));};});",
      "    try{URL.revokeObjectURL(url);}catch(e){}",
      "    return;",
      "  } catch(err){",
      "    console.warn('Voz Dora indisponível; usando voz alternativa.',err);",
      "    if(typeof window.CRIA_SPEAK==='function') return await window.CRIA_SPEAK(t);",
      "    if(window.speechSynthesis){",
      "      window.speechSynthesis.cancel();",
      "      var u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=0.94;u.pitch=1.16;u.volume=0.95;",
      "      var vs=window.speechSynthesis.getVoices()||[];var pt=vs.filter(function(v){return /^pt/i.test(v.lang||'');});",
      "      var female=pt.find(function(v){return /female|mulher|luciana|maria|camila|fernanda|vitoria|vitória/i.test(v.name||'');});",
      "      if(female)u.voice=female;window.speechSynthesis.speak(u);",
      "    }",
      "  }",
      "};"
    ].join("\\n");

    if (html.indexOf("function JarvisPanel") >= 0) {
      html = html.replace("function JarvisPanel", helper + "\\nfunction JarvisPanel");
    } else {
      console.warn("JarvisPanel não encontrado; voz Dora não foi conectada.");
      return html;
    }

    var oldSpeak = "if (window.CRIA_SPEAK) {\\n          await window.CRIA_SPEAK(reply);\\n          setSpeaking(false);\\n        } else if (window.speechSynthesis) {";
    var newSpeak = "if (window.CRIA_JARVIS_SPEAK) {\\n          await window.CRIA_JARVIS_SPEAK(reply);\\n          setSpeaking(false);\\n        } else if (window.speechSynthesis) {";
    if (html.indexOf(oldSpeak) >= 0) html = html.replace(oldSpeak,newSpeak);
    else console.warn("Ponto de fala do Jarvis não encontrado; revise a integração.");

    html = html.replace(
      "function hardStop(){\\n    try { if (window.CRIA_STOP_SPEAK)",
      "function hardStop(){\\n    try { if (window.CRIA_JARVIS_STOP) window.CRIA_JARVIS_STOP(); } catch(e){}\\n    try { if (window.CRIA_STOP_SPEAK)"
    );

    var stopButton = "<button type='button' onClick={hardStop}";
    var voiceButton = "<button type='button' onClick={function(){if(window.CRIA_JARVIS_SPEAK)window.CRIA_JARVIS_SPEAK('Olá! Eu sou a Dora, a nova voz do Jarvis. Como posso ajudar você hoje?');}} style={{ background:'#252525', border:'1px solid #555', borderRadius:14, padding:'12px 10px', color:'#fff', fontWeight:700 }}>VOZ</button>\\n          " + stopButton;
    if (html.indexOf(stopButton) >= 0) html = html.replace(stopButton,voiceButton);

  } catch(e) { console.warn("CRIA_PATCH_JARVIS_VOICE",e); }
  return html;
};
