/* CRIA JARVIS VOICE V9
   Kokoro pf_dora + multi-key + lip-sync energy analyser + Google fallback
*/
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (typeof html !== "string" || html.indexOf("function JarvisPanel") < 0) return html;
    if (html.indexOf("CRIA_JARVIS_DORA_V9") < 0) {
      var helper = String.raw`/* CRIA_JARVIS_DORA_V9 */
(function(){
  function safeGet(k, fallback){try{var v=localStorage.getItem(k);return v===null?(fallback||""):v;}catch(e){return fallback||"";}}
  function safeSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  window.CRIA_TTS_KEYS=function(){
    return [1,2,3].map(function(n){return safeGet("cria_tts_key_"+n,"").trim();}).filter(Boolean);
  };
  window.CRIA_TTS_HEADERS=function(){
    var keys=window.CRIA_TTS_KEYS();
    var headers={"Content-Type":"application/json"};
    if(keys.length){
      var index=Number(safeGet("cria_tts_next_key","0"));
      if(!isFinite(index)||index<0)index=0;
      index=index%keys.length;
      headers.Authorization="Bearer "+keys[index];
      safeSet("cria_tts_next_key",String((index+1)%keys.length));
    }
    return headers;
  };
  window.CRIA_JARVIS_GET_VOICE=function(){ safeSet("cria_jarvis_voice_engine","dora"); return "dora"; };
  window.CRIA_JARVIS_SET_VOICE=function(){ safeSet("cria_jarvis_voice_engine","dora"); return "dora"; };
  window.CRIA_TTS_CONFIGURE=function(){
    for(var n=1;n<=3;n++){
      var key="cria_tts_key_"+n;
      var previous=safeGet(key,"");
      var value=prompt("Chave TTS.ai "+n+" (vazio remove; Cancelar mantem as proximas):",previous);
      if(value===null)break;
      value=value.trim();
      if(value)safeSet(key,value);
      else{try{localStorage.removeItem(key);}catch(e){}}
    }
    window.CRIA_JARVIS_SET_VOICE("dora");
    alert("Ate 3 chaves salvas. Quando uma acaba, a proxima entra automaticamente.");
  };

  window.CRIA_JARVIS_NORMALIZE_TEXT=function(value){
    var source=String(value||"");
    if(!source) return "";
    var letterSpaced=/(?:^|[\s.,!?;:])(?:[A-Za-z\u00C0-\u024F]\s+){2,}[A-Za-z\u00C0-\u024F](?:$|[\s.,!?;:])/.test(source);
    if(letterSpaced){
      source=source.replace(/(^|[^A-Za-z\u00C0-\u024F])((?:[A-Za-z\u00C0-\u024F]\s+){1,}[A-Za-z\u00C0-\u024F])(?=$|[^A-Za-z\u00C0-\u024F])/g,function(all,pre,run){
        return pre+run.replace(/\s+/g,"");
      });
    }
    source=source.replace(/([.,!?;:])([A-Za-z\u00C0-\u024F])/g,"$1 $2");
    source=source.replace(/\b(posso)(ajudar)\b/gi,"$1 $2");
    source=source.replace(/\b(to|tô|ta|tá|te)(ouvindo|aqui|bem|pronta|pronto)\b/gi,"$1 $2");
    source=source.replace(/\b(tudo)(bem|certo|ok)\b/gi,"$1 $2");
    source=source.replace(/\b(como)(posso|vai|assim)\b/gi,"$1 $2");
    source=source.replace(/\b(pode|podeis)(falar|repetir|ajudar)\b/gi,"$1 $2");
    source=source.replace(/\b(estou|to|tô)(aqui|pronta|pronto|ouvindo)\b/gi,"$1 $2");
    source=source.replace(/\b(me)(chama|fala|diz)\b/gi,"$1 $2");
    source=source.replace(/\s{2,}/g," ").trim();
    return source;
  };

  function stopCurrent(){
    try{
      var audio=window.__criaJarvisDoraAudio;
      if(audio){audio.onended=null;audio.onerror=null;audio.onpause=null;audio.pause();audio.currentTime=0;audio.removeAttribute("src");audio.load();}
    }catch(e){}
    window.__criaJarvisDoraAudio=null;
    try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}
    window.__criaJarvisEnergy=0;
  }
  window.CRIA_JARVIS_STOP=function(){
    window.__criaJarvisSpeakToken=(Number(window.__criaJarvisSpeakToken)||0)+1;
    stopCurrent();
  };

  function splitText(value,max){
    var rest=String(value||"").trim(),parts=[];
    while(rest.length>max){
      var cut=rest.lastIndexOf(". ",max);
      if(cut<Math.floor(max*0.55))cut=rest.lastIndexOf(" ",max);
      if(cut<1)cut=max;
      parts.push(rest.slice(0,cut+1).trim());
      rest=rest.slice(cut+1).trim();
    }
    if(rest)parts.push(rest);
    return parts;
  }

  function saveDoraTtsStatus(info){
    try{info.checkedAt=new Date().toISOString();window.__criaDoraTtsStatus=info;safeSet("cria_jarvis_tts_status",JSON.stringify(info));}catch(e){}
  }
  function readDoraRateHeaders(response){
    function read(name){try{return response.headers.get(name);}catch(e){return null;}}
    return {rateLimit:read("X-RateLimit-Limit"),rateRemaining:read("X-RateLimit-Remaining"),rateReset:read("X-RateLimit-Reset")};
  }
  window.CRIA_JARVIS_TTS_STATUS=function(){
    try{return JSON.parse(safeGet("cria_jarvis_tts_status","null"))||window.__criaDoraTtsStatus||null;}
    catch(e){return window.__criaDoraTtsStatus||null;}
  };

  async function createDoraAudio(text,token){
    var payload=JSON.stringify({
      model:"kokoro",
      voice:"pf_dora",
      language:"pt",
      text:text,
      format:"mp3",
      speed:1.05,
      instructions:"Voz feminina brasileira jovem, natural e humanizada. Fale rapido o suficiente para conversa, com tom caloroso e pausas curtas. Sem robotismo."
    });
    var response=null;
    var attempts=window.CRIA_TTS_KEYS?window.CRIA_TTS_KEYS().length+1:1;
    for(var attempt=0;attempt<attempts;attempt++){
      var requestHeaders=(attempt<attempts-1&&window.CRIA_TTS_HEADERS)?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"};
      response=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:requestHeaders,body:payload});
      if(response.ok||(response.status!==401&&response.status!==403&&response.status!==429))break;
      if(response.status===429&&attempt<attempts-1)await new Promise(function(resolve){setTimeout(resolve,250);});
    }
    if(!response.ok){
      var message="",errorData=null,errorCode="";
      try{
        errorData=await response.json();
        var bodyError=errorData&&errorData.error;
        errorCode=(bodyError&&typeof bodyError==="object"?(bodyError.code||""):bodyError)||errorData.code||"";
        message=(bodyError&&typeof bodyError==="object"?(bodyError.message||""):"")||errorData.detail||errorData.message||String(bodyError||"")||"";
      }catch(e){try{message=await response.text();}catch(ex){}}
      var category=response.status===402||errorCode==="insufficient_credits"?"character_limit_reached":
        response.status===429||errorCode==="rate_limited"?"request_rate_limit":
        response.status===401||response.status===403?"authentication_or_permission":"api_error";
      saveDoraTtsStatus(Object.assign({state:category,httpStatus:response.status,errorCode:String(errorCode||""),message:String(message||"").slice(0,220)},readDoraRateHeaders(response)));
      throw new Error("Dora TTS HTTP "+response.status+(message?" — "+String(message).slice(0,120):""));
    }
    var type=(response.headers.get("content-type")||"").toLowerCase();
    if(type.indexOf("audio/")>=0||type.indexOf("octet-stream")>=0){
      saveDoraTtsStatus(Object.assign({state:"last_request_succeeded",httpStatus:response.status},readDoraRateHeaders(response)));
      return URL.createObjectURL(await response.blob());
    }
    var job=await response.json();
    saveDoraTtsStatus(Object.assign({state:"last_request_succeeded",httpStatus:response.status,creditsRemaining:job.credits_remaining==null?null:Number(job.credits_remaining)},readDoraRateHeaders(response)));
    if(job.result_url)return job.result_url;
    if(!job.uuid)throw new Error(job.detail||job.error||"TTS sem uuid");
    var result=null;
    for(var i=0;i<50;i++){
      if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
      await new Promise(function(resolve){setTimeout(resolve,500);});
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

  function playDoraUrl(url,token){
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){if(url.indexOf("blob:")===0)URL.revokeObjectURL(url);resolve();return;}
      var audio=window.__criaJarvisAudioEl||new Audio();
      window.__criaJarvisAudioEl=audio;
      try{audio.pause();audio.currentTime=0;audio.setAttribute("playsinline","true");audio.crossOrigin="anonymous";}catch(e){}
      window.__criaJarvisDoraAudio=audio;
      var finished=false;
      var rafEnergy=0;
      function stopEnergy(){ if(rafEnergy) cancelAnimationFrame(rafEnergy); rafEnergy=0; window.__criaJarvisEnergy=0; }
      function tickEnergy(){
        try{
          if(window.__criaJarvisAnalyser){
            var data=new Uint8Array(window.__criaJarvisAnalyser.frequencyBinCount);
            window.__criaJarvisAnalyser.getByteFrequencyData(data);
            var sum=0,n=Math.min(data.length,64);
            for(var i=0;i<n;i++) sum+=data[i];
            window.__criaJarvisEnergy=Math.min(1, (sum/(n*255))*2.2);
          } else {
            window.__criaJarvisEnergy=0.18+0.22*Math.abs(Math.sin(Date.now()/90));
          }
        }catch(e){ window.__criaJarvisEnergy=0.2; }
        rafEnergy=requestAnimationFrame(tickEnergy);
      }
      function finish(error){
        if(finished)return;
        finished=true;
        stopEnergy();
        audio.onended=null;audio.onerror=null;audio.onpause=null;
        if(url.indexOf("blob:")===0){try{URL.revokeObjectURL(url);}catch(e){}}
        if(window.__criaJarvisDoraAudio===audio)window.__criaJarvisDoraAudio=null;
        if(error)reject(error);else resolve();
      }
      audio.preload="auto";
      audio.src=url;
      audio.volume=0.95;
      audio.onended=function(){finish();};
      audio.onerror=function(){finish(new Error("Falha ao tocar audio Dora"));};
      audio.onpause=function(){if(token!==window.__criaJarvisSpeakToken)finish();};
      try{audio.load();}catch(e){}
      try{
        if(!window.__criaJarvisAudioCtx){
          var AC=window.AudioContext||window.webkitAudioContext;
          if(AC) window.__criaJarvisAudioCtx=new AC();
        }
        if(window.__criaJarvisAudioCtx && !window.__criaJarvisMediaSource){
          try{
            window.__criaJarvisMediaSource=window.__criaJarvisAudioCtx.createMediaElementSource(audio);
            window.__criaJarvisAnalyser=window.__criaJarvisAudioCtx.createAnalyser();
            window.__criaJarvisAnalyser.fftSize=256;
            window.__criaJarvisMediaSource.connect(window.__criaJarvisAnalyser);
            window.__criaJarvisAnalyser.connect(window.__criaJarvisAudioCtx.destination);
          }catch(ae){ console.warn('analyser',ae); }
        }
        if(window.__criaJarvisAudioCtx && window.__criaJarvisAudioCtx.state==='suspended') window.__criaJarvisAudioCtx.resume();
      }catch(e){}
      tickEnergy();
      try{
        var started=audio.play();
        if(started&&typeof started.catch==="function")started.catch(function(error){finish(error||new Error("play bloqueado"));});
      }catch(error){finish(error);}
    });
  }

  async function speakDora(text,token){
    var parts=splitText(text,480);
    if(!parts.length)return;
    for(var i=0;i<parts.length;i++){
      if(token!==window.__criaJarvisSpeakToken)return;
      var url=await createDoraAudio(parts[i],token);
      await playDoraUrl(url,token);
    }
  }

  function getAvailableVoices(){
    return new Promise(function(resolve){
      if(!window.speechSynthesis){resolve([]);return;}
      var synth=window.speechSynthesis;
      var existing=synth.getVoices?synth.getVoices():[];
      if(existing&&existing.length){resolve(existing);return;}
      var done=false;
      var timer=setTimeout(finish,900);
      function finish(){if(done)return;done=true;clearTimeout(timer);try{synth.removeEventListener("voiceschanged",onChanged);}catch(e){}resolve(synth.getVoices?synth.getVoices():[]);}
      function onChanged(){finish();}
      try{synth.addEventListener("voiceschanged",onChanged);}catch(e){}
    });
  }

  async function speakGoogle(text,token){
    if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")throw new Error("sem speechSynthesis");
    var voices=await getAvailableVoices();
    if(token!==window.__criaJarvisSpeakToken)return;
    var brazil=voices.filter(function(v){return /^pt[-_]br$/i.test(v.lang||"")||/portugu[eê]s.*brasil/i.test(v.name||"");});
    var selected=brazil.filter(function(v){return /google/i.test(v.name||"");})[0]||brazil[0]||voices.filter(function(v){return /^pt([-_]|$)/i.test(v.lang||"");})[0]||null;
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){resolve();return;}
      var synth=window.speechSynthesis;
      try{synth.cancel();}catch(e){}
      var utterance=new SpeechSynthesisUtterance(text.slice(0,5000));
      utterance.lang="pt-BR";
      utterance.rate=1.05;
      utterance.pitch=1.08;
      utterance.volume=1;
      if(selected)utterance.voice=selected;
      var finished=false;
      function finish(error){
        if(finished)return;finished=true;
        clearTimeout(watchdog);
        window.__criaJarvisEnergy=0;
        if(token!==window.__criaJarvisSpeakToken)resolve();
        else if(error)reject(error);else resolve();
      }
      var watchdog=setTimeout(function(){finish(new Error("timeout voz"));try{synth.cancel();}catch(e){}},25000);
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
    var token=(Number(window.__criaJarvisSpeakToken)||0)+1;
    window.__criaJarvisSpeakToken=token;
    stopCurrent();
    try{
      await speakDora(spoken,token);
      if(token!==window.__criaJarvisSpeakToken)return {engine:"dora",cancelled:true};
      return {engine:"dora"};
    }catch(error){
      if(token!==window.__criaJarvisSpeakToken)return {engine:"dora",cancelled:true};
      window.__criaJarvisVoiceError=error&&error.message?error.message:String(error);
      console.warn("Dora TTS falhou, fallback Google:",window.__criaJarvisVoiceError);
      try{
        await speakGoogle(spoken,token);
        return {engine:"google",fallback:true,error:window.__criaJarvisVoiceError};
      }catch(e2){
        console.warn("Google TTS tambem falhou",e2);
        throw error;
      }
    }
  };
})();`;
      html = html.replace("function JarvisPanel", helper + "\nfunction JarvisPanel");
    }
  } catch(e) {
    console.warn("CRIA_PATCH_JARVIS_VOICE_V9",e);
  }
  return html;
};
