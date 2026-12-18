/* CRIA JARVIS VOICE V5
   Google/Android SpeechSynthesis + Kokoro pf_dora with independent selection.
*/
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (typeof html !== "string" || html.indexOf("function JarvisPanel") < 0) return html;
    if (html.indexOf("CRIA_JARVIS_DORA_V5") < 0) {
      var helper = String.raw`/* CRIA_JARVIS_DORA_V5 */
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
  window.CRIA_JARVIS_GET_VOICE=function(){
    var mode=safeGet("cria_jarvis_voice_engine","dora").toLowerCase();
    return mode==="google"?"google":"dora";
  };
  window.CRIA_JARVIS_SET_VOICE=function(mode){
    mode=String(mode||"").toLowerCase()==="google"?"google":"dora";
    safeSet("cria_jarvis_voice_engine",mode);
    return mode;
  };
  window.CRIA_TTS_CONFIGURE=function(){
    for(var n=1;n<=3;n++){
      var key="cria_tts_key_"+n;
      var previous=safeGet(key,"");
      var value=prompt("Chave TTS.ai "+n+" (vazio remove; Cancelar mantém as próximas):",previous);
      if(value===null)break;
      value=value.trim();
      if(value)safeSet(key,value);
      else{try{localStorage.removeItem(key);}catch(e){}}
    }
    window.CRIA_JARVIS_SET_VOICE("dora");
    alert("Configuração da Dora salva neste aparelho. Também é possível usar a Dora sem chave, dentro do limite gratuito do TTS.ai.");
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

  async function createDoraAudio(text,token){
    var response=await fetch("https://api.tts.ai/v1/tts/",{
      method:"POST",
      headers:window.CRIA_TTS_HEADERS(),
      body:JSON.stringify({
        model:"kokoro",
        voice:"pf_dora",
        language:"pt",
        text:text,
        format:"mp3",
        speed:0.94,
        instructions:"Voz feminina brasileira natural, leve, calorosa e expressiva. Fale com pausas naturais e dicção clara."
      })
    });
    if(!response.ok){
      var message="";
      try{var errorData=await response.json();message=errorData.detail||errorData.error||errorData.message||JSON.stringify(errorData);}
      catch(e){try{message=await response.text();}catch(ex){}}
      throw new Error("TTS.ai HTTP "+response.status+(message?" — "+message.slice(0,180):""));
    }
    var type=(response.headers.get("content-type")||"").toLowerCase();
    if(type.indexOf("audio/")>=0||type.indexOf("octet-stream")>=0){
      return URL.createObjectURL(await response.blob());
    }
    var job=await response.json();
    if(job.result_url)return job.result_url;
    if(!job.uuid)throw new Error(job.detail||job.error||"A API não retornou o identificador do áudio.");
    var result=null;
    for(var i=0;i<50;i++){
      if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
      await new Promise(function(resolve){setTimeout(resolve,1200);});
      var poll=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(job.uuid));
      if(!poll.ok)throw new Error("Consulta do áudio HTTP "+poll.status);
      result=await poll.json();
      if(result.status==="completed"&&result.result_url)break;
      if(result.status==="failed")throw new Error(result.error||"A geração da voz Dora falhou.");
    }
    if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
    if(!result||!result.result_url)throw new Error("A Dora demorou mais de um minuto para gerar o áudio.");
    return result.result_url;
  }

  function playDoraUrl(url,token){
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){if(url.indexOf("blob:")===0)URL.revokeObjectURL(url);resolve();return;}
      var audio=new Audio();
      window.__criaJarvisDoraAudio=audio;
      var finished=false;
      function finish(error){
        if(finished)return;
        finished=true;
        audio.onended=null;audio.onerror=null;audio.onpause=null;
        if(url.indexOf("blob:")===0){try{URL.revokeObjectURL(url);}catch(e){}}
        if(window.__criaJarvisDoraAudio===audio)window.__criaJarvisDoraAudio=null;
        window.__criaJarvisEnergy=0;
        if(error)reject(error);else resolve();
      }
      audio.src=url;
      audio.volume=0.9;
      audio.onended=function(){finish();};
      audio.onerror=function(){finish(new Error("O navegador não conseguiu reproduzir o áudio da Dora."));};
      audio.onpause=function(){if(token!==window.__criaJarvisSpeakToken)finish();};
      try{
        var started=audio.play();
        if(started&&typeof started.catch==="function")started.catch(function(error){finish(error||new Error("Reprodução bloqueada pelo navegador."));});
      }catch(error){finish(error);}
    });
  }

  async function speakDora(text,token){
    var parts=splitText(text,460);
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
      var completed=false;
      var timer=setTimeout(finish,1100);
      function finish(){
        if(completed)return;
        completed=true;
        clearTimeout(timer);
        try{synth.removeEventListener("voiceschanged",onChanged);}catch(e){}
        resolve(synth.getVoices?synth.getVoices():[]);
      }
      function onChanged(){finish();}
      try{synth.addEventListener("voiceschanged",onChanged);}catch(e){}
    });
  }

  async function speakGoogle(text,token){
    if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined"){
      throw new Error("A voz Google/Android não está disponível neste navegador.");
    }
    var voices=await getAvailableVoices();
    if(token!==window.__criaJarvisSpeakToken)return;
    var brazil=voices.filter(function(v){return /^pt[-_]br$/i.test(v.lang||"")||/portugu[eê]s.*brasil/i.test(v.name||"");});
    var selected=brazil.filter(function(v){return /google/i.test(v.name||"");})[0]||brazil[0]||
      voices.filter(function(v){return /^pt([-_]|$)/i.test(v.lang||"");})[0]||null;
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){resolve();return;}
      window.speechSynthesis.cancel();
      var utterance=new SpeechSynthesisUtterance(text.slice(0,7000));
      window.__criaGoogleJarvisUtterance=utterance;
      utterance.lang="pt-BR";
      utterance.rate=0.94;
      utterance.pitch=1.08;
      utterance.volume=1;
      if(selected)utterance.voice=selected;
      utterance.onstart=function(){window.__criaJarvisEnergy=0.22;};
      utterance.onboundary=function(){window.__criaJarvisEnergy=0.34;};
      utterance.onend=function(){window.__criaJarvisEnergy=0;window.__criaGoogleJarvisUtterance=null;resolve();};
      utterance.onerror=function(event){
        window.__criaJarvisEnergy=0;
        window.__criaGoogleJarvisUtterance=null;
        if(token!==window.__criaJarvisSpeakToken)resolve();
        else reject(new Error("A voz Google/Android falhou: "+(event&&event.error?event.error:"erro de reprodução")));
      };
      try{window.speechSynthesis.resume();window.speechSynthesis.speak(utterance);}
      catch(error){reject(error);}
    });
  }

  window.CRIA_JARVIS_SPEAK=async function(text,mood){
    var spoken=String(text||"")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu," ")
      .replace(/(^|\s)(:D|:-D|:\)|;\)|<3)(?=\s|$)/gi," ")
      .replace(/\b(?:[A-Za-zÀ-ÿ]\s+){2,}[A-Za-zÀ-ÿ]\b/g,function(run){return run.replace(/\s+/g,"");})
      .replace(/\s{2,}/g," ").trim();
    if(!spoken)return {engine:window.CRIA_JARVIS_GET_VOICE()};
    var token=(Number(window.__criaJarvisSpeakToken)||0)+1;
    window.__criaJarvisSpeakToken=token;
    stopCurrent();
    var engine=window.CRIA_JARVIS_GET_VOICE();
    if(engine==="google"){
      await speakGoogle(spoken,token);
      return {engine:"google"};
    }
    try{
      await speakDora(spoken,token);
      if(token!==window.__criaJarvisSpeakToken)return {engine:"dora",cancelled:true};
      return {engine:"dora"};
    }catch(error){
      if(token!==window.__criaJarvisSpeakToken)return {engine:"dora",cancelled:true};
      window.__criaJarvisVoiceError=error&&error.message?error.message:String(error);
      console.warn("Dora indisponível; usando voz Google/Android como reserva:",window.__criaJarvisVoiceError);
      await speakGoogle(spoken,token);
      return {engine:"google",fallback:true,error:window.__criaJarvisVoiceError};
    }
  };
})();`;
      html = html.replace("function JarvisPanel", helper + "\nfunction JarvisPanel");
    }
    var stopButton = "<button type='button' onClick={hardStop}";
    var controls = "<div style={{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'center',alignItems:'center',margin:'8px 0',maxWidth:'100%'}}>\n          {/* CRIA_JARVIS_VOICE_BUTTONS_V5 */}\n          <button type='button' onClick={function(){window.CRIA_JARVIS_SET_VOICE('google');window.CRIA_JARVIS_SPEAK('Olá! Esta é a voz Google do Jarvis.','neutral');}} style={{background:'#252525',border:'1px solid #555',borderRadius:12,padding:'9px 10px',color:'#fff',fontWeight:700,fontSize:11}}>GOOGLE</button>\n          <button type='button' onClick={function(){window.CRIA_JARVIS_SET_VOICE('dora');window.CRIA_JARVIS_SPEAK('Olá! Eu sou a Dora. Estou de volta ao Jarvis!','neutral');}} style={{background:'#4b171d',border:'1px solid #e63946',borderRadius:12,padding:'9px 10px',color:'#fff',fontWeight:700,fontSize:11}}>DORA</button>\n          <button type='button' onClick={function(){window.CRIA_TTS_CONFIGURE();}} style={{background:'#252525',border:'1px solid #555',borderRadius:12,padding:'9px 10px',color:'#fff',fontWeight:700,fontSize:11}}>CONFIGURAR DORA</button>\n          <button type='button' onClick={function(){window.CRIA_JARVIS_SPEAK('Olá! Estou testando a voz selecionada.','neutral').then(function(r){if(r&&r.fallback)alert('A Dora não conectou. Use CONFIGURAR DORA para revisar as chaves. Detalhe: '+r.error);}).catch(function(e){alert(e&&e.message?e.message:String(e));});}} style={{background:'#252525',border:'1px solid #555',borderRadius:12,padding:'9px 10px',color:'#fff',fontWeight:700,fontSize:11}}>TESTAR VOZ</button>\n        </div>\n          ";
    if (html.indexOf("CRIA_JARVIS_VOICE_BUTTONS_V5") < 0 && html.indexOf(stopButton) >= 0) {
      html = html.replace(stopButton, controls + stopButton);
    }
  } catch(e) {
    console.warn("CRIA_PATCH_JARVIS_VOICE_V5",e);
  }
  return html;
};