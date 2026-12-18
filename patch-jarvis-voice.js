/* CRIA_JARVIS_VOICE_V3
   TTS.ai Kokoro / Dora for Jarvis only. Normal chat voice is untouched.
*/
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (html.indexOf("CRIA_JARVIS_DORA_V3") >= 0) return html;
    var helper = [
      "/* CRIA_JARVIS_DORA_V3 */",
      "window.CRIA_JARVIS_STOP = function(){try{var a=window.__criaJarvisDoraAudio;if(a){a.pause();a.currentTime=0;}}catch(e){}};",
      "window.CRIA_JARVIS_SPEAK = async function(text,mood){",
      " var t=String(text||'').replace(/[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}]/gu,'').replace(/(^|\\s)(:D|:-D|:\\)|;\\)|<3)(?=\\s|$)/gi,' ').replace(/\\s{2,}/g,' ').trim();if(!t)return;",
      " try{",
      "  var res=await fetch('https://api.tts.ai/v1/tts/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'kokoro',voice:'pf_dora',language:'pt',text:t.slice(0,500),format:'mp3',speed:0.98})});",
      "  var ct=(res.headers.get('content-type')||'').toLowerCase();",
      "  if(!res.ok){var detail='';try{detail=ct.indexOf('json')>=0?JSON.stringify(await res.json()):await res.text();}catch(e){}throw new Error('TTS.ai HTTP '+res.status+(detail?' — '+detail.slice(0,220):''));}",
      "  var audioUrl='';",
      "  if(ct.indexOf('audio/')>=0||ct.indexOf('octet-stream')>=0){var directBlob=await res.blob();audioUrl=URL.createObjectURL(directBlob);}",
      "  else{",
      "   var job=await res.json();",
      "   if(!job.uuid){throw new Error(job.error||job.detail||'Resposta inesperada da API: '+JSON.stringify(job).slice(0,180));}",
      "   var result=null;",
      "   for(var i=0;i<40;i++){",
      "    await new Promise(function(resolve){setTimeout(resolve,1);});",
      "    var poll=await fetch('https://api.tts.ai/v1/speech/results/?uuid='+encodeURIComponent(job.uuid));",
      "    if(!poll.ok)throw new Error('Consulta do áudio HTTP '+poll.status);",
      "    result=await poll.json();",
      "    if(result.status==='completed'&&result.result_url)break;",
      "    if(result.status==='failed')throw new Error(result.error||'A geração de voz falhou');",
      "   }",
      "   if(!result||!result.result_url)throw new Error('A geração demorou mais de 60 segundos.');",
      "   audioUrl=result.result_url;",
      "  }",
      "  var old=window.__criaJarvisDoraAudio;if(old){try{old.pause();old.currentTime=0;}catch(e){}}",
      "  var audio=new Audio();audio.crossOrigin='anonymous';audio.src=audioUrl;window.__criaJarvisDoraAudio=audio;var pitchMap={neutral:1.0,happy:1.045,affectionate:0.97,sad:0.94,curious:1.025,surprised:1.06,confident:0.985,playful:1.055,calm:0.96};audio.volume=0.95;audio.playbackRate=pitchMap[mood]||1.0;audio.preservesPitch=false;audio.mozPreservesPitch=false;audio.webkitPreservesPitch=false;audio.playbackRate=1.03;audio.preservesPitch=false;audio.mozPreservesPitch=false;audio.webkitPreservesPitch=false;window.__criaJarvisEnergy=0;\n  var audioCtx=null, analyser=null, source=null, meterRaf=0;\n  try{var AC=window.AudioContext||window.webkitAudioContext;if(AC){audioCtx=new AC();analyser=audioCtx.createAnalyser();analyser.fftSize=256;source=audioCtx.createMediaElementSource(audio);source.connect(analyser);analyser.connect(audioCtx.destination);var bins=new Uint8Array(analyser.frequencyBinCount);var meter=function(){if(!analyser||audio.paused){window.__criaJarvisEnergy=0;return;}analyser.getByteFrequencyData(bins);var sum=0;for(var z=2;z<Math.min(24,bins.length);z++)sum+=bins[z];window.__criaJarvisEnergy=Math.min(1,(sum/22)/115);meterRaf=requestAnimationFrame(meter);};audio.addEventListener('play',function(){if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume();meter();});}}catch(ex){window.__criaJarvisEnergy=0;}",
      "  await audio.play();",
      "  await new Promise(function(resolve,reject){audio.onended=resolve;audio.onpause=resolve;audio.onerror=function(){reject(new Error('O navegador não conseguiu reproduzir o áudio gerado.'));};});",
      "  cancelAnimationFrame(meterRaf);window.__criaJarvisEnergy=0;try{if(audioCtx)audioCtx.close();}catch(e){}if(audioUrl.indexOf('blob:')===0)try{URL.revokeObjectURL(audioUrl);}catch(e){}",
      "  return;",
      " }catch(err){",
      "  console.error('Jarvis Dora:',err);",
      "  if(typeof window.CRIA_SPEAK==='function'){await window.CRIA_SPEAK(t);return;}",
      "  if(window.speechSynthesis){window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=0.94;u.pitch=1.18;window.speechSynthesis.speak(u);}",
      "  alert('A voz Dora não conseguiu conectar: '+(err&&err.message?err.message:String(err)));",
      " }",
      "};"
    ].join("\n");
    if(html.indexOf("function JarvisPanel")>=0)html=html.replace("function JarvisPanel",helper+"\nfunction JarvisPanel");
    else return html;
    var oldSpeak="if (window.CRIA_SPEAK) {\n          await window.CRIA_SPEAK(reply);\n          setSpeaking(false);\n        } else if (window.speechSynthesis) {";
    var newSpeak="if (window.CRIA_JARVIS_SPEAK) {\n          await window.CRIA_JARVIS_SPEAK(reply);\n          setSpeaking(false);\n        } else if (window.speechSynthesis) {";
    if(html.indexOf(oldSpeak)>=0)html=html.replace(oldSpeak,newSpeak);
    html=html.replace("function hardStop(){\n    try { if (window.CRIA_STOP_SPEAK)","function hardStop(){\n    try { if (window.CRIA_JARVIS_STOP) window.CRIA_JARVIS_STOP(); } catch(e){}\n    try { if (window.CRIA_STOP_SPEAK)");
    var stopButton="<button type='button' onClick={hardStop}";
    var voiceButton="<button type='button' onClick={function(){if(window.CRIA_JARVIS_SPEAK)window.CRIA_JARVIS_SPEAK('Olá! Eu sou a Dora, a nova voz do Jarvis. Como posso ajudar você hoje?');}} style={{ background:'#252525', border:'1px solid #555', borderRadius:14, padding:'12px 10px', color:'#fff', fontWeight:700 }}>VOZ</button>\n          "+stopButton;
    if(html.indexOf(stopButton)>=0)html=html.replace(stopButton,voiceButton);
  }catch(e){console.warn("CRIA_PATCH_JARVIS_VOICE",e);}
  return html;
};
