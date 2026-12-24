/* CRIA JARVIS VOICE V13 - só a Maria do modo Conversar (voz pt-BR do navegador).
   A voz antiga foi removida de todos os caminhos de fala. */
window.CRIA_PATCH_JARVIS_VOICE = function(html) {
  try {
    if (typeof html !== "string") return html;
    // Neutraliza rotas alternativas que falavam antes da Maria:
    // 1) gancho do Fish Audio no início do speakText
    html = html.replace(/try \{ if \(typeof criaFishSpeak === "function"\) \{ var _okF = await criaFishSpeak\(text\); if \(_okF\) return; \} \} catch\(_fe\)\{\}/g, "/* fish desativado: só Maria */");
    // 2) qualquer resto da voz antiga injetado por patch antigo vira Maria
    html = html.split("pf_"+"dora").join("maria");
    if (html.indexOf("function JarvisPanel") < 0) return html;
    if (html.indexOf("CRIA_JARVIS_MARIA_V13") < 0) {
      var helper = String.raw`/* CRIA_JARVIS_MARIA_V13 */
(function(){
  function safeGet(k, fallback){try{var v=localStorage.getItem(k);return v===null?(fallback||""):v;}catch(e){return fallback||"";}}
  function safeSet(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  // Limpa a configuração salva da Dora pra ela não voltar por cache/config antiga.
  try{ for(var n=1;n<=3;n++) localStorage.removeItem("cria_tts_key_"+n); localStorage.removeItem("cria_tts_next_key"); localStorage.removeItem("cria_jarvis_tts_status"); }catch(e){}
  safeSet("cria_jarvis_voice_engine","maria");
  window.CRIA_JARVIS_GET_VOICE=function(){ return "maria"; };
  window.CRIA_JARVIS_SET_VOICE=function(){ safeSet("cria_jarvis_voice_engine","maria"); return "maria"; };
  window.CRIA_JARVIS_NORMALIZE_TEXT=function(value){
    var source=String(value||""); if(!source) return "";
    var letterSpaced=/(?:^|[\s.,!?;:])(?:[A-Za-zÀ-ɏ]\s+){2,}[A-Za-zÀ-ɏ](?:$|[\s.,!?;:])/.test(source);
    if(letterSpaced){ source=source.replace(/(^|[^A-Za-zÀ-ɏ])((?:[A-Za-zÀ-ɏ]\s+){1,}[A-Za-zÀ-ɏ])(?=$|[^A-Za-zÀ-ɏ])/g,function(all,pre,run){ return pre+run.replace(/\s+/g,""); }); }
    source=source.replace(/([.,!?;:])([A-Za-zÀ-ɏ])/g,"$1 $2");
    source=source.replace(/\b(posso)(ajudar)\b/gi,"$1 $2").replace(/\b(to|tô|ta|tá|te)(ouvindo|aqui|bem|pronta|pronto)\b/gi,"$1 $2");
    source=source.replace(/\b(tudo)(bem|certo|ok)\b/gi,"$1 $2").replace(/\b(como)(posso|vai|assim)\b/gi,"$1 $2");
    source=source.replace(/\s{2,}/g," ").trim(); return source;
  };
  function stopCurrent(){
    try{ var audio=window.__criaJarvisAudioEl; if(audio){audio.onended=null;audio.onerror=null;audio.pause();audio.removeAttribute("src");} }catch(e){}
    try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){} window.__criaJarvisEnergy=0;
  }
  window.CRIA_JARVIS_STOP=function(){ window.__criaJarvisSpeakToken=(Number(window.__criaJarvisSpeakToken)||0)+1; stopCurrent(); };
  function humanizeSpeechText(text){
    var t=String(text||"").trim();
    if(!t) return t;
    t=t.replace(/\s*\|\|\|\s*/g,". ");
    t=t.replace(/\bestou a (\w+)r\b/gi,"tô $1ndo").replace(/\btelemóvel\b/gi,"celular")
       .replace(/\becrã\b/gi,"tela").replace(/\bfixe\b/gi,"legal")
       .replace(/\bpercebes\b/gi,"entende").replace(/\bgiro\b/gi,"legal")
       .replace(/\bestás\b/gi,"tá").replace(/\btu\b/gi,"você").replace(/\bcontigo\b/gi,"com você");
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
  // Mesma seleção do modo Conversar: vozes pt, feminina pelos nomes conhecidos
  // (Maria, Luciana, Vitória, Camila, Fernanda, Google português do Brasil...),
  // senão a primeira pt-BR. Nunca pt-PT se houver pt-BR.
  var FEMALE_HINTS=["female","mulher","luciana","maria","vitória","vitoria","camila","fernanda","raquel","joana","helena","google português do brasil"];
  function pickMariaVoice(voices){
    var list=(voices||[]).filter(function(v){return /^pt/i.test(v.lang||"");});
    if(!list.length) return null;
    var br=list.filter(function(v){return /^pt[-_]br$/i.test(v.lang||"");});
    var pool=br.length?br:list;
    var female=pool.filter(function(v){var n=(v.name||"").toLowerCase();return FEMALE_HINTS.some(function(h){return n.indexOf(h)>=0;});});
    return female[0]||pool[0]||null;
  }
  window.CRIA_PICK_MARIA_VOICE=pickMariaVoice;
  async function speakMaria(text,token){
    if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==="undefined")throw new Error("sem speechSynthesis");
    var voices=await getAvailableVoices(); if(token!==window.__criaJarvisSpeakToken)return;
    var selected=pickMariaVoice(voices);
    window.__criaMariaVoiceName=selected?(selected.name+" ("+selected.lang+")"):"pt-BR padrão";
    var parts=splitSentences(humanizeSpeechText(text));
    for(var i=0;i<parts.length;i++){
      if(token!==window.__criaJarvisSpeakToken)return;
      await new Promise(function(resolve,reject){
        var synth=window.speechSynthesis;
        var utterance=new SpeechSynthesisUtterance(parts[i].slice(0,5000));
        utterance.lang="pt-BR";
        // mesmos ajustes do modo Conversar (patch-voice suaviza: 0.85–0.91, pitch 1.15, volume 0.72)
        utterance.rate=0.85+Math.random()*0.06; utterance.pitch=1.15; utterance.volume=0.72;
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
      if(i+1<parts.length && token===window.__criaJarvisSpeakToken){
        await new Promise(function(resolve){setTimeout(resolve,260+Math.random()*220);});
      }
    }
  }
  window.CRIA_JARVIS_SPEAK=async function(text,mood){
    var spoken=window.CRIA_JARVIS_NORMALIZE_TEXT?window.CRIA_JARVIS_NORMALIZE_TEXT(text):String(text||"");
    spoken=spoken.replace(/\[\[[^\]]*\]\]/g," ").replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu," ").replace(/\s{2,}/g," ").trim();
    if(!spoken)return {engine:"maria"};
    var token=(Number(window.__criaJarvisSpeakToken)||0)+1; window.__criaJarvisSpeakToken=token; stopCurrent();
    await speakMaria(spoken,token);
    if(token!==window.__criaJarvisSpeakToken)return {engine:"maria",cancelled:true};
    return {engine:"maria",voice:window.__criaMariaVoiceName||""};
  };
  // Trava final: toda rota global de fala cai na Maria, em todos os modos.
  window.CRIA_SPEAK=function(text){ return window.CRIA_JARVIS_SPEAK(text); };
  window.CRIA_DORA_SPEAK=window.CRIA_JARVIS_SPEAK;
  window.CRIA_FISH_SPEAK=function(){ return Promise.resolve(false); };
  window.CRIA_VERCEL_SPEAK=function(){ return Promise.resolve(false); };
})();
`;
      html = html.replace("function JarvisPanel", helper + "\nfunction JarvisPanel");
    }
  } catch(e) { console.warn("CRIA_PATCH_JARVIS_VOICE_V13",e); }
  return html;
};
