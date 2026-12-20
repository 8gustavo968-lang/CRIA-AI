/* CRIA JARVIS VOICE V7
   Google/Android SpeechSynthesis + Kokoro pf_dora with independent selection.
*/
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (typeof html !== "string" || html.indexOf("function JarvisPanel") < 0) return html;
    if (html.indexOf("CRIA_JARVIS_DORA_V7") < 0) {
      var helper = String.raw`/* CRIA_JARVIS_DORA_V7 */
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
    safeSet("cria_jarvis_voice_engine","dora");
    return "dora";
  };
  window.CRIA_JARVIS_SET_VOICE=function(){
    safeSet("cria_jarvis_voice_engine","dora");
    return "dora";
  };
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
    alert("Configuracao da Dora salva. Pode usar ate 3 chaves: quando uma acaba ou da erro, a proxima entra.");
  };

  window.CRIA_JARVIS_NORMALIZE_TEXT=function(value){
    var source=String(value||"");
    source=source.replace(/(?:^|[\\s.,!?;:])(?:[A-Za-zA-ÿ]\\s+){2,}[A-Za-zA-ÿ](?=$|[\\s.,!?;:])/g,function(run){
      var lead=run.match(/^[\\s.,!?;:]/)||[""];
      var body=run.slice(lead[0].length);
      return lead[0]+body.replace(/\\s+/g,"");
    });
    source=source.replace(/(^|[^A-Za-zA-ÿ])((?:[A-Za-zA-ÿ]\\s){3,}[A-Za-zA-ÿ])(?=$|[^A-Za-zA-ÿ])/g,function(all,pre,run){
      return pre+run.replace(/\\s+/g,"");
    });
    var words=["a","a","e","e","o","eu","tu","voce","voces","voces","ele","ela","eles","elas","me","te","se","nos","nos","lhe","um","uma","uns","umas","de","do","da","dos","das","em","no","na","por","para","pra","pro","com","sem","que","quem","qual","como","quando","onde","porque","porque","mas","mais","menos","sim","nao","nao","talvez","tambem","ja","ainda","agora","entao","assim","muito","muita","bem","bom","boa","legal","certo","claro","pode","posso","quer","quero","queria","precisa","preciso","esta","esta","estou","estamos","estao","ta","ta","tem","tenho","temos","ser","sou","somos","foi","era","vai","vou","vamos","fazer","faz","faca","feito","fala","falou","fale","diga","dizer","diz","ajuda","ajudar","amo","amar","amor","obrigado","obrigada","valeu","ola","ola","oi","tudo","dia","noite","tarde","amanha","hoje","ontem","depois","antes","aqui","ali","la","isso","esse","essa","aquilo","seu","sua","meu","minha","nosso","nossa","outro","outra","todos","todas","cada","algum","alguma","nenhum","nenhuma","mudar","mudanca","manter","continua","continuar","corrigir","corrige","corrija","ajuste","ajustar","atualizar","verificar","testar","teste","funcionando","funcionar","resolvido","resolver","resolve","resolveu","resolva","texto","voz","dora","jarvis","cria","audio","audio","som","botao","botoes","parar","enviar","mensagem","mensagens","resposta","respostas","palavra","palavras","letra","letras","escrita","ortografia","portugues","brasileiro","normal","frase","frases","ponto","virgula","pergunta","problema","erro","microfone","celular","android","aplicativo","site","internet","pesquisa","pesquisar","arquivo","imagem","foto","video","musica","configuracao","configurar","correto","correta","errado","errada","entendi","entender","desculpa","desculpe","calma","tranquilo","tranquila","melhor","pior","pouco","tanto","todo","toda","mesmo","mesma","primeiro","primeira","segundo","segunda","perfeito","perfeita","tente","tenta","consegui","consegue","conseguimos","ver","olhar","ouvir","falar","falando","escutar","escuta","hoje","amanha","depois","logo","sempre","nunca","realmente","exatamente","so","somente","apenas","sobre","entre","contra","desde","apos","durante","sob","pelo","pela","pelos","pelas","ca","dentro","fora","cedo","tchau","opa","ei","ah","oh","poxa","caramba","beleza","pronto","pronta","respira","assistente","inteligente","frase","frases","voce","vou","ajudar","como","sim","nao","ola","tudo","bem"];
    function segment(run){
      if(/\\s{2,}/.test(run)){
        return run.split(/\\s{2,}/).map(function(part){return part.replace(/\\s+/g,"");}).join(" ");
      }
      var joined=run.replace(/\\s+/g,"");
      var lower=joined.toLocaleLowerCase("pt-BR");
      var n=joined.length;
      if(n<2)return joined;
      var dp=new Array(n+1);
      dp[n]={score:0,parts:[]};
      for(var i=n-1;i>=0;i--){
        var best={score:-Infinity,parts:[joined.slice(i)]};
        for(var wi=0;wi<words.length;wi++){
          var word=words[wi],wl=word.length;
          if(!wl||i+wl>n||lower.slice(i,i+wl)!==word)continue;
          var tail=dp[i+wl];
          if(!tail)continue;
          var score=tail.score+(wl===1?35:wl*100-40);
          if(score>best.score)best={score:score,parts:[joined.slice(i,i+wl)].concat(tail.parts)};
        }
        for(var end=i+2;end<=Math.min(n,i+20);end++){
          var unknownTail=dp[end];
          if(!unknownTail)continue;
          var len=end-i;
          var unknownScore=unknownTail.score+len*30-30;
          if(unknownScore>best.score)best={score:unknownScore,parts:[joined.slice(i,end)].concat(unknownTail.parts)};
        }
        dp[i]=best;
      }
      return dp[0].parts.join(" ");
    }
    source=source.replace(/(^|[^A-Za-zA-ÿ])((?:[A-Za-zA-ÿ]\\s+){1,}[A-Za-zA-ÿ])(?=$|[^A-Za-zA-ÿ])/g,function(all,prefix,run){
      return prefix+segment(run);
    });
    return source.replace(/\\s{2,}/g," ").trim();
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
    try{
      info.checkedAt=new Date().toISOString();
      window.__criaDoraTtsStatus=info;
      safeSet("cria_jarvis_tts_status",JSON.stringify(info));
    }catch(e){}
  }
  function readDoraRateHeaders(response){
    function read(name){try{return response.headers.get(name);}catch(e){return null;}}
    return {
      rateLimit:read("X-RateLimit-Limit"),
      rateRemaining:read("X-RateLimit-Remaining"),
      rateReset:read("X-RateLimit-Reset")
    };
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
      speed:0.92,
      instructions:"Voz feminina brasileira jovem, extremamente natural e humanizada, como uma amiga falando de perto. Tom caloroso, leve sorriso na voz, ritmo conversacional, pausas curtas e naturais entre frases, sem robotismo, sem exagero. Diccao clara e proxima."
    });
    var response=null;
    var attempts=window.CRIA_TTS_KEYS?window.CRIA_TTS_KEYS().length+1:1;
    for(var attempt=0;attempt<attempts;attempt++){
      var requestHeaders=(attempt<attempts-1&&window.CRIA_TTS_HEADERS)?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"};
      response=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:requestHeaders,body:payload});
      if(response.ok||(response.status!==401&&response.status!==403&&response.status!==429))break;
      if(response.status===429&&attempt<attempts-1)await new Promise(function(resolve){setTimeout(resolve,350);});
    }
    if(!response.ok){
      var message="",errorData=null,errorCode="";
      try{
        errorData=await response.json();
        var bodyError=errorData&&errorData.error;
        errorCode=(bodyError&&typeof bodyError==="object"?(bodyError.code||""):bodyError)||errorData.code||"";
        message=(bodyError&&typeof bodyError==="object"?(bodyError.message||""):"")||errorData.detail||errorData.message||String(bodyError||"")||JSON.stringify(errorData);
      }catch(e){try{message=await response.text();}catch(ex){}}
      var category=response.status===402||errorCode==="insufficient_credits"?"character_limit_reached":
        response.status===429||errorCode==="rate_limited"?"request_rate_limit":
        response.status===401||response.status===403?"authentication_or_permission":"api_error";
      var errorObject=errorData&&errorData.error&&typeof errorData.error==="object"?errorData.error:errorData;
      saveDoraTtsStatus(Object.assign({state:category,httpStatus:response.status,errorCode:String(errorCode||""),message:String(message||"").slice(0,220),charactersAvailable:errorObject&&errorObject.characters_available!=null?errorObject.characters_available:(errorObject&&errorObject.credits_available!=null?errorObject.credits_available:null),creditsRemaining:errorObject&&errorObject.credits_remaining!=null?errorObject.credits_remaining:null},readDoraRateHeaders(response)));
      var label=category==="character_limit_reached"?"A cota de caracteres da Dora foi atingida.":
        category==="request_rate_limit"?"A Dora atingiu o limite temporario de requisicoes.":
        category==="authentication_or_permission"?"A chave ou a permissao da Dora foi recusada.":"A API da Dora retornou um erro.";
      throw new Error(label+" TTS.ai HTTP "+response.status+(message?" — "+String(message).slice(0,180):""));
    }
    var type=(response.headers.get("content-type")||"").toLowerCase();
    if(type.indexOf("audio/")>=0||type.indexOf("octet-stream")>=0){
      saveDoraTtsStatus(Object.assign({state:"last_request_succeeded",httpStatus:response.status,creditsRemaining:null,creditsKnown:false},readDoraRateHeaders(response)));
      return URL.createObjectURL(await response.blob());
    }
    var job=await response.json();
    saveDoraTtsStatus(Object.assign({
      state:job.credits_remaining===0?"character_limit_reached":"last_request_succeeded",
      httpStatus:response.status,
      creditsRemaining:job.credits_remaining==null?null:Number(job.credits_remaining),
      creditsUsed:job.credits_used==null?null:Number(job.credits_used),
      creditsKnown:job.credits_remaining!=null
    },readDoraRateHeaders(response)));
    if(job.result_url)return job.result_url;
    if(!job.uuid)throw new Error(job.detail||job.error||"A API nao retornou o identificador do audio.");
    var result=null;
    for(var i=0;i<50;i++){
      if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
      await new Promise(function(resolve){setTimeout(resolve,1200);});
      var poll=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(job.uuid));
      if(!poll.ok)throw new Error("Consulta do audio HTTP "+poll.status);
      result=await poll.json();
      if(result.status==="completed"&&result.result_url)break;
      if(result.status==="failed")throw new Error(result.error||"A geracao da voz Dora falhou.");
    }
    if(token!==window.__criaJarvisSpeakToken)throw new Error("Fala cancelada.");
    if(!result||!result.result_url)throw new Error("A Dora demorou mais de um minuto para gerar o audio.");
    return result.result_url;
  }

  function playDoraUrl(url,token){
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){if(url.indexOf("blob:")===0)URL.revokeObjectURL(url);resolve();return;}
      var audio=window.__criaJarvisAudioEl||new Audio();
      window.__criaJarvisAudioEl=audio;
      try{audio.pause();audio.currentTime=0;audio.setAttribute("playsinline","true");}catch(e){}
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
      audio.preload="auto";
      audio.src=url;
      audio.volume=0.95;
      audio.onended=function(){finish();};
      audio.onerror=function(){finish(new Error("O navegador nao conseguiu reproduzir o audio da Dora."));};
      audio.onpause=function(){if(token!==window.__criaJarvisSpeakToken)finish();};
      try{audio.load();}catch(loadError){}
      try{
        var started=audio.play();
        if(started&&typeof started.catch==="function")started.catch(function(error){finish(error||new Error("Reproducao bloqueada pelo navegador."));});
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
      throw new Error("A voz Google/Android nao esta disponivel neste navegador.");
    }
    var voices=await getAvailableVoices();
    if(token!==window.__criaJarvisSpeakToken)return;
    var brazil=voices.filter(function(v){return /^pt[-_]br$/i.test(v.lang||"")||/portugu[ee]s.*brasil/i.test(v.name||"");});
    var selected=brazil.filter(function(v){return /google/i.test(v.name||"");})[0]||brazil[0]||
      voices.filter(function(v){return /^pt([-_]|$)/i.test(v.lang||"");})[0]||null;
    return new Promise(function(resolve,reject){
      if(token!==window.__criaJarvisSpeakToken){resolve();return;}
      var synth=window.speechSynthesis;
      synth.cancel();
      var utterance=new SpeechSynthesisUtterance(text.slice(0,7000));
      window.__criaGoogleJarvisUtterance=utterance;
      utterance.lang="pt-BR";
      utterance.rate=0.94;
      utterance.pitch=1.08;
      utterance.volume=1;
      if(selected)utterance.voice=selected;
      var finished=false;
      function finish(error){
        if(finished)return;
        finished=true;
        clearTimeout(watchdog);
        window.__criaJarvisEnergy=0;
        window.__criaGoogleJarvisUtterance=null;
        if(token!==window.__criaJarvisSpeakToken)resolve();
        else if(error)reject(error);
        else resolve();
      }
      var watchdog=setTimeout(function(){
        finish(new Error("A voz de reserva nao respondeu apos 30 segundos."));
        try{synth.cancel();}catch(e){}
      },30000);
      utterance.onstart=function(){window.__criaJarvisEnergy=0.22;};
      utterance.onboundary=function(){window.__criaJarvisEnergy=0.34;};
      utterance.onend=function(){finish();};
      utterance.onerror=function(event){
        finish(new Error("A voz Google/Android falhou: "+(event&&event.error?event.error:"erro de reproducao")));
      };
      try{synth.resume();synth.speak(utterance);}
      catch(error){finish(error);}
    });
  }

  window.CRIA_JARVIS_SPEAK=async function(text,mood){
    var spoken=window.CRIA_JARVIS_NORMALIZE_TEXT?window.CRIA_JARVIS_NORMALIZE_TEXT(text):String(text||"");
    spoken=spoken
      .replace(/[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}]/gu," ")
      .replace(/(^|\\s)(:D|:-D|:)|;\\)|<3)(?=\\s|$)/gi," ")
      .replace(/\\s{2,}/g," ").trim();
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
      console.warn("Dora indisponivel; usando voz Google/Android como reserva:",window.__criaJarvisVoiceError);
      await speakGoogle(spoken,token);
      return {engine:"google",fallback:true,error:window.__criaJarvisVoiceError};
    }
  };
})();`;
      html = html.replace("function JarvisPanel", helper + "\nfunction JarvisPanel");
    }
  } catch(e) {
    console.warn("CRIA_PATCH_JARVIS_VOICE_V7",e);
  }
  return html;
};
