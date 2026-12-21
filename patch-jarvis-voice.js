/* CRIA JARVIS VOICE V12 - expressiva + tom mais fino */
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (typeof html !== "string" || html.indexOf("function JarvisPanel") < 0) return html;
    if (html.indexOf("CRIA_JARVIS_DORA_V12") < 0) {
      var helper = String.raw`/* CRIA_JARVIS_DORA_V12 */
(function(){
  function safeGet(k, fallback){try{var v=localStorage.getItem(k);return v===null?(fallback||""):v;}catch(e){return fallback||"";}}
  function safeSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  window.CRIA_TTS_KEYS=function(){return [1,2,3].map(function(n){return safeGet("cria_tts_key_"+n,"").trim();}).filter(Boolean);};
  window.CRIA_TTS_HEADERS=function(){
    var keys=window.CRIA_TTS_KEYS(); var headers={"Content-Type":"application/json"};
    if(keys.length){ var index=Number(safeGet("cria_tts_next_key","0")); if(!isFinite(index)||index<0)index=0; index=index%keys.length; headers.Authorization="Bearer "+keys[index]; safeSet("cria_tts_next_key",String((index+1)%keys.length)); }
    return headers;
  };
  window.CRIA_JARVIS_GET_VOICE=function(){ safeSet("cria_jarvis_voice_engine","dora"); return "dora"; };
  window.CRIA_JARVIS_SET_VOICE=function(){ safeSet("cria_jarvis_voice_engine","dora"); return "dora"; };
  window.CRIA_ELEVEN_CONFIGURE=function(){
    var key=prompt("Chave da ElevenLabs (vazio remove; Cancelar mantem):",safeGet("cria_eleven_key",""));
    if(key===null)return; key=key.trim();
    if(key)safeSet("cria_eleven_key",key); else{try{localStorage.removeItem("cria_eleven_key");}catch(e){}}
    var voice=prompt("ID da voz brasileira na ElevenLabs (ex.: o codigo da voz que voce escolheu):",safeGet("cria_eleven_voice",""));
    if(voice===null)return; voice=voice.trim();
    if(voice)safeSet("cria_eleven_voice",voice); else{try{localStorage.removeItem("cria_eleven_voice");}catch(e){}}
    alert(key&&voice?"Voz premium ligada! Ela vai usar a ElevenLabs.":"Voz premium desligada. Ela usa a voz expressiva padrao.");
  };
  window.CRIA_TTS_CONFIGURE=function(){
    for(var n=1;n<=3;n++){ var key="cria_tts_key_"+n; var previous=safeGet(key,""); var value=prompt("Chave TTS.ai "+n+" (vazio remove; Cancelar mantem):",previous); if(value===null)break; value=value.trim(); if(value)safeSet(key,value); else{try{localStorage.removeItem(key);}catch(e){}} }
    window.CRIA_JARVIS_SET_VOICE("dora"); alert("Ate 3 chaves salvas.");
  };
  window.CRIA_JARVIS_NORMALIZE_TEXT=function(value){
    var source=String(value||""); if(!source) return "";
    var letterSpaced=/(?:^|[\s.,!?;:])(?:[A-Za-z\u00C0-\u024F]\s+){2,}[A-Za-z\u00C0-\u024F](?:$|[\s.,!?;:])/.test(source);
    if(letterSpaced){ source=source.replace(/(^|[^A-Za-z\u00C0-\u024F])((?:[A-Za-z\u00C0-\u024F]\s+){1,}[A-Za-z\u00C0-\u024F])(?=$|[^A-Za-z\u00C0-\u024F])/g,function(all,pre,run){ return pre+run.replace(/\s+/g,""); }); }
    source=source.replace(/([.,!?;:])([A-Za-z\u00C0-\u024F])/g,"$1 $2");
    source=source.replace(/\b(posso)(ajudar)\b/gi,"$1 $2").replace(/\b(to|tô|ta|tá|te)(ouvindo|aqui|bem|pronta|pronto)\b/gi,"$1 $2");
    source=source.replace(/\b(tudo)(bem|certo|ok)\b/gi,"$1 $2").replace(/\b(como)(posso|vai|assim)\b/gi,"$1 $2");
    source=source.replace(/\s{2,}/g," ").trim(); return source;
  };
  function stopCurrent(){
    try{ var audio=window.__criaJarvisDoraAudio; if(audio){audio.onended=null;audio.onerror=null;audio.onpause=null;audio.pause();audio.currentTime=0;audio.removeAttribute("src");audio.load();} }catch(e){}
    window.__criaJarvisDoraAudio=null; try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){} window.__criaJarvisEnergy=0;
  }
  window.CRIA_JARVIS_STOP=function(){ window.__criaJarvisSpeakToken=(Number(window.__criaJarvisSpeakToken)||0)+1; stopCurrent(); };
  function splitText(value,max){
    var rest=String(value||"").trim(),parts=[];
    while(rest.length>max){ var cut=rest.lastIndexOf(". ",max); if(cut<Math.floor(max*0.55))cut=rest.lastIndexOf(" ",max); if(cut<1)cut=max; parts.push(rest.slice(0,cut+1).trim()); rest=rest.slice(cut+1).trim(); }
    if(rest)parts.push(rest); return parts;
  }
  function saveDoraTtsStatus(info){ try{info.checkedAt=new Date().toISOString();window.__criaDoraTtsStatus=info;safeSet("cria_jarvis_tts_status",JSON.stringify(info));}catch(e){} }
  function readDoraRateHeaders(response){ function read(name){try{return response.headers.get(name);}catch(e){return null;}} return {rateLimit:read("X-RateLimit-Limit"),rateRemaining:read("X-RateLimit-Remaining"),rateReset:read("X-RateLimit-Reset")}; }
  window.CRIA_JARVIS_TTS_STATUS=function(){ try{return JSON.parse(safeGet("cria_jarvis_tts_status","null"))||window.__criaDoraTtsStatus||null;}catch(e){return window.__criaDoraTtsStatus||null;} };
  function doraStyleForMood(mood){
    var m=String(mood||"neutral").toLowerCase();
    var base="Voz feminina brasileira jovem, sotaque do Brasil, nunca português de Portugal, tom levemente agudo e doce, bem humana. Nunca soe monotona nem robotica. Varie ritmo e entonacao: enfatize palavras importantes, use micro-pausas naturais, respire entre frases. Consoantes suaves, sorriso na voz, como conversa real no WhatsApp.";
    var by={
      happy: base+" Humor alegre e animado, energia leve, sorriso perceptivel.",
      playful: base+" Tom brincalhao, provocacao leve, risada contida na voz.",
      affectionate: base+" Tom carinhoso e proximo, como fala com alguem querido.",
      calm: base+" Tom sereno e acolhedor, ritmo um pouco mais lento e suave.",
      curious: base+" Tom interessado e vivo, leve inclinacao interrogativa.",
      surprised: base+" Tom de surpresa positiva, leve elevacao no inicio.",
      confident: base+" Tom seguro e firme, ainda caloroso.",
      sad: base+" Tom mais baixo e cuidadoso, empatico, sem drama excessivo.",
      neutral: base+" Tom natural de conversa cotidiana, calorosa e espontanea."
    };
    return by[m]||by.neutral;
  }
  function humanizeSpeechText(text){
    var t=String(text||"").trim();
    if(!t) return t;
    t=t.replace(/\s*\|\|\|\s*/g,". ");
    // português de Portugal -> brasileiro, pra não misturar o sotaque
    t=t.replace(/\bestou a (\w+)r\b/gi,"tô $1ndo").replace(/\btelemóvel\b/gi,"celular")
       .replace(/\becrã\b/gi,"tela").replace(/\bfixe\b/gi,"legal")
       .replace(/\bpercebes\b/gi,"entende").replace(/\bgiro\b/gi,"legal")
       .replace(/\bestás\b/gi,"tá").replace(/\btu\b/gi,"você").replace(/\bcontigo\b/gi,"com você");
    // risada escrita vira risada falável; reticências viram pausa de respiração
    t=t.replace(/\bk{2,}\b/gi,"haha").replace(/\brsrs+\b/gi,"haha");
    t=t.replace(/\.\.\./g,"…");
    t=t.replace(/([^.!?…])\s*$/,"$1.");
    t=t.replace(/\s{2,}/g," ").trim();
    return t;
  }
  function splitSentences(text){
    var raw=String(text||"").trim(); if(!raw) return [];
    var parts=raw.match(/[^.!?…]+[.!?…]+["')\]]*|[^.!?…]+$/g)||[raw];
    return parts.map(function(x){return x.trim();}).filter(Boolean);
  }
  function speedForMood(mood){
    var m=String(mood||"neutral").toLowerCase();
    if(m==="calm"||m==="sad"||m==="affectionate") return 0.93;
    if(m==="happy"||m==="playful"||m==="surprised") return 1.0;
    return 0.96;
  }
  async function createTtsAiAudio(text,token,mood,model,voice,language){
    var styled=humanizeSpeechText(text);
    var payload=JSON.stringify({
      model:model,
      voice:voice,
      language:language,
      text:styled,
      format:"mp3",
      speed:speedForMood(mood),
      instructions:doraStyleForMood(mood)
    });
    var response=null; var attempts=window.CRIA_TTS_KEYS?window.CRIA_TTS_KEYS().length+1:1;
    for(var attempt=0;attempt<attempts;attempt++){
      var requestHeaders=(attempt<attempts-1&&window.CRIA_TTS_HEADERS)?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"};
      response=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:requestHeaders,body:payload});
      if(response.ok||(response.status!==401&&response.status!==403&&response.status!==429))break;
      if(response.status===429&&attempt<attempts-1)await new Promise(function(resolve){setTimeout(resolve,240);});
    }
    if(!response.ok){
      var message=""; try{ var errorData=await response.json(); var bodyError=errorData&&errorData.error; message=(bodyError&&typeof bodyError==="object"?(bodyError.message||""):"")||errorData.detail||errorData.message||""; }catch(e){try{message=await response.text();}catch(ex){}}
      throw new Error("Dora TTS HTTP "+response.status+(message?" — "+String(message).slice(0,100):""));
    }
    var type=(response.headers.get("content-type")||"").toLowerCase();
    if(type.indexOf("audio/")>=0||type.indexOf("octet-stream")>=0){ return URL.createObjectURL(await response.blob()); }
    var job=await response.json();
    if(job.result_url)return job.result_url;
    if(!job.uuid)throw new Error(job.detail||job.error||"TTS sem uuid");
    var result=null;
    for(var i=0;i<80;i++){
      if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
      if(i>0)await new Promise(function(resolve){setTimeout(resolve,80);});
      var poll=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(job.uuid));
      if(!poll.ok)throw new Error("poll HTTP "+poll.status);
      result=await poll.json();
      if(result.status==="completed"&&result.result_url)break;
      if(result.status==="failed")throw new Error(result.error||"TTS falhou");
    }
    if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
    if(!result||!result.result_url)throw new Error("TTS demorou demais");
    return result.result_url;
  }
  async function createElevenAudio(text,token,mood){
    var key=safeGet("cria_eleven_key","").trim(), voice=safeGet("cria_eleven_voice","").trim();
    if(!key||!voice)throw new Error("ElevenLabs nao configurada");
    var tagByMood={happy:"[happily] ",playful:"[playfully] ",affectionate:"[warmly] ",calm:"[calmly] ",curious:"[curiously] ",surprised:"[surprised] ",sad:"[sadly] ",confident:"[confidently] ",neutral:""};
    var spoken=humanizeSpeechText(text)
      .replace(/\bhaha(ha)*\b/gi,"[laughs]")
      .replace(/…/g,"...");
    spoken=(tagByMood[String(mood||"neutral").toLowerCase()]||"")+spoken;
    var response=await fetch("https://api.elevenlabs.io/v1/text-to-speech/"+encodeURIComponent(voice)+"?output_format=mp3_44100_128",{
      method:"POST",
      headers:{"Content-Type":"application/json","xi-api-key":key},
      body:JSON.stringify({
        text:spoken,
        model_id:"eleven_v3",
        language_code:"pt",
        voice_settings:{stability:0.35,similarity_boost:0.8,style:0.6,use_speaker_boost:true,speed:speedForMood(mood)}
      })
    });
    if(!response.ok)throw new Error("ElevenLabs HTTP "+response.status);
    return URL.createObjectURL(await response.blob());
  }
  async function createDoraAudio(text,token,mood){
    // 1) voz premium ElevenLabs, se ele configurou chave+voz
    try{ return await createElevenAudio(text,token,mood); }
    catch(e){ if(token!==window.__criaJarvisSpeakToken)throw e; }
    // 2) Qwen3-TTS expressiva em portugues (mesma conta tts.ai)
    try{ return await createTtsAiAudio(text,token,mood,"qwen3-tts","serena_pt","pt"); }
    catch(e){ if(token!==window.__criaJarvisSpeakToken)throw e; }
    // 3) reserva: Kokoro Dora
    return createTtsAiAudio(text,token,mood,"kokoro","pf_dora","pt-br");
  }
  function playDoraUrl(url,token){
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){if(url.indexOf("blob:")===0)URL.revokeObjectURL(url);resolve();return;}
      var audio=window.__criaJarvisAudioEl||new Audio();
      window.__criaJarvisAudioEl=audio;
      try{audio.pause();audio.currentTime=0;audio.setAttribute("playsinline","true");}catch(e){}
      window.__criaJarvisDoraAudio=audio;
      var finished=false; var rafEnergy=0;
      function stopEnergy(){ if(rafEnergy) cancelAnimationFrame(rafEnergy); rafEnergy=0; window.__criaJarvisEnergy=0; }
      function tickEnergy(){ window.__criaJarvisEnergy=0.18+0.28*Math.abs(Math.sin(Date.now()/90)); rafEnergy=requestAnimationFrame(tickEnergy); }
      function finish(error){
        if(finished)return; finished=true; stopEnergy();
        audio.onended=null;audio.onerror=null;audio.onpause=null;
        if(url.indexOf("blob:")===0){try{URL.revokeObjectURL(url);}catch(e){}}
        if(window.__criaJarvisDoraAudio===audio)window.__criaJarvisDoraAudio=null;
        if(error)reject(error);else resolve();
      }
      audio.preload="auto"; audio.src=url; audio.volume=0.95;
      audio.onended=function(){finish();};
      audio.onerror=function(){finish(new Error("Falha ao tocar audio"));};
      audio.onpause=function(){if(token!==window.__criaJarvisSpeakToken)finish();};
      try{audio.load();}catch(e){}
      tickEnergy();
      try{ var started=audio.play(); if(started&&typeof started.catch==="function")started.catch(function(error){finish(error||new Error("play bloqueado"));}); }catch(error){finish(error);}
    });
  }
  async function speakDora(text,token,mood){
    var parts=splitSentences(text); if(!parts.length)return;
    var nextUrl=createDoraAudio(parts[0],token,mood);
    for(var i=0;i<parts.length;i++){
      if(token!==window.__criaJarvisSpeakToken)return;
      var url=await nextUrl;
      if(i+1<parts.length) nextUrl=createDoraAudio(parts[i+1],token,mood);
      await playDoraUrl(url,token);
      // pausa curta pra respirar entre frases, como gente falando
      if(i+1<parts.length && token===window.__criaJarvisSpeakToken){
        await new Promise(function(resolve){setTimeout(resolve,260+Math.random()*220);});
      }
    }
  }
  function getAvailableVoices(){
    return new Promise(function(resolve){
      if(!window.speechSynthesis){resolve([]);return;}
      var synth=window.speechSynthesis; var existing=synth.getVoices?synth.getVoices():[];
      if(existing&&existing.length){resolve(existing);return;}
      var done=false; var timer=setTimeout(finish,600);
      function finish(){if(done)return;done=true;clearTimeout(timer);try{synth.removeEventListener("voiceschanged",onChanged);}catch(e){}resolve(synth.getVoices?synth.getVoices():[]);}
      function onChanged(){finish();} try{synth.addEventListener("voiceschanged",onChanged);}catch(e){}
    });
  }
  async function speakGoogle(text,token){
    if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")throw new Error("sem speechSynthesis");
    var voices=await getAvailableVoices(); if(token!==window.__criaJarvisSpeakToken)return;
    var brazil=voices.filter(function(v){return /^pt[-_]br$/i.test(v.lang||"")||/portugu[eê]s.*brasil/i.test(v.name||"");});
    var selected=brazil.filter(function(v){return /google/i.test(v.name||"");})[0]||brazil[0]||voices.filter(function(v){return /^pt([-_]|$)/i.test(v.lang||"");})[0]||null;
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){resolve();return;}
      var synth=window.speechSynthesis; try{synth.cancel();}catch(e){}
      var utterance=new SpeechSynthesisUtterance(text.slice(0,5000));
      utterance.lang="pt-BR"; utterance.rate=0.98; utterance.pitch=1.05; utterance.volume=1;
      if(selected)utterance.voice=selected;
      var finished=false;
      function finish(error){ if(finished)return; finished=true; clearTimeout(watchdog); window.__criaJarvisEnergy=0; if(token!==window.__criaJarvisSpeakToken)resolve(); else if(error)reject(error); else resolve(); }
      var watchdog=setTimeout(function(){finish(new Error("timeout voz"));try{synth.cancel();}catch(e){}},20000);
      utterance.onstart=function(){window.__criaJarvisEnergy=0.25;};
      utterance.onboundary=function(){window.__criaJarvisEnergy=0.2+Math.random()*0.45;};
      utterance.onend=function(){finish();};
      utterance.onerror=function(ev){finish(new Error(ev&&ev.error?ev.error:"erro voz"));};
      try{synth.resume();synth.speak(utterance);}catch(error){finish(error);}
    });
  }
  window.CRIA_JARVIS_SPEAK=async function(text,mood){
    var spoken=window.CRIA_JARVIS_NORMALIZE_TEXT?window.CRIA_JARVIS_NORMALIZE_TEXT(text):String(text||"");
    spoken=spoken.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu," ").replace(/\s{2,}/g," ").trim();
    if(!spoken)return {engine:window.CRIA_JARVIS_GET_VOICE()};
    var token=(Number(window.__criaJarvisSpeakToken)||0)+1; window.__criaJarvisSpeakToken=token; stopCurrent();
    try{
      await speakDora(spoken,token,mood);
      if(token!==window.__criaJarvisSpeakToken)return {engine:"dora",cancelled:true};
      return {engine:"dora"};
    }catch(error){
      if(token!==window.__criaJarvisSpeakToken)return {engine:"dora",cancelled:true};
      window.__criaJarvisVoiceError=error&&error.message?error.message:String(error);
      try{ await speakGoogle(spoken,token); return {engine:"google",fallback:true,error:window.__criaJarvisVoiceError}; }
      catch(e2){ throw error; }
    }
  };
})();`;
      html = html.replace("function JarvisPanel", helper + "\nfunction JarvisPanel");
    }
  } catch(e) { console.warn("CRIA_PATCH_JARVIS_VOICE_V12",e); }
  return html;
};
