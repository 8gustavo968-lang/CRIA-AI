window.CRIA_PATCH_MEDIA = function(html) {
  try {
    if (html.indexOf('CRIA_MEDIA_V1') >= 0) return html;

    if (html.indexOf('cria_hf_token') < 0 && html.indexOf('ElevenLabs (voz personalizada)') >= 0) {
      html = html.replace(
        'ElevenLabs (voz personalizada)',
        'Vozes (ElevenLabs / Hugging Face opcional)'
      );
    }

    if (html.indexOf('cria_hf_token') < 0 && html.indexOf('cria_eleven_key') >= 0) {
      html = html.replace(
        'const [elevenKey, setElevenKey] = useState(() => loadLocal("cria_eleven_key", ""));',
        'const [elevenKey, setElevenKey] = useState(() => loadLocal("cria_eleven_key", ""));\n  const [hfToken, setHfToken] = useState(() => loadLocal("cria_hf_token", ""));'
      );
      html = html.replace(
        'useEffect(() => { saveLocal("cria_eleven_key", elevenKey); }, [elevenKey]);',
        'useEffect(() => { saveLocal("cria_eleven_key", elevenKey); }, [elevenKey]);\n  useEffect(() => { saveLocal("cria_hf_token", hfToken); }, [hfToken]);'
      );
    }

    var boot = [
      '(function(){',
      '  /* CRIA_MEDIA_V1 */',
      "  function loadK(k,d){ try{ var v=localStorage.getItem(k); return v!=null?v:(d||''); }catch(e){ return d||''; } }",
      '  function chunkText(t, max){',
      "    t=String(t||'').replace(/\\s+/g,' ').trim(); if(!t) return [];",
      "    max=max||160; var parts=[], cur='';",
      '    var bits=t.split(/([.!?]+)\\s+/);',
      '    for(var i=0;i<bits.length;i++){',
      '      var b=bits[i];',
      "      if((cur+' '+b).trim().length<=max) cur=(cur?cur+' ':'')+b;",
      '      else { if(cur) parts.push(cur); if(b.length>max){ while(b.length>max){ parts.push(b.slice(0,max)); b=b.slice(max);} cur=b; } else cur=b; }',
      '    }',
      '    if(cur) parts.push(cur); return parts;',
      '  }',
      '  function playUrl(url){',
      '    return new Promise(function(resolve){',
      '      try{',
      '        var a=window.__criaAudioEl||new Audio();',
      '        window.__criaAudioEl=a; try{a.pause();}catch(e){}',
      '        a.src=url; a.volume=0.95;',
      '        a.onended=function(){ resolve(true); };',
      '        a.onerror=function(){ resolve(false); };',
      "        var p=a.play(); if(p&&p.then) p.then(function(){}).catch(function(){ resolve(false); });",
      '      }catch(e){ resolve(false); }',
      '    });',
      '  }',
      '  function playBlob(blob){',
      '    return new Promise(function(resolve){',
      '      try{',
      '        var url=URL.createObjectURL(blob);',
      '        var a=window.__criaAudioEl||new Audio();',
      '        window.__criaAudioEl=a; try{a.pause();}catch(e){}',
      '        a.src=url; a.volume=0.95;',
      '        a.onended=function(){ try{URL.revokeObjectURL(url);}catch(e){} resolve(true); };',
      '        a.onerror=function(){ try{URL.revokeObjectURL(url);}catch(e){} resolve(false); };',
      "        var p=a.play(); if(p&&p.then) p.then(function(){}).catch(function(){ resolve(false); });",
      '      }catch(e){ resolve(false); }',
      '    });',
      '  }',
      '  async function speakGoogle(text){',
      '    var parts=chunkText(text, 160);',
      '    for(var i=0;i<parts.length;i++){',
      "      var q=encodeURIComponent(parts[i]);",
      "      var url='https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=pt-BR&q='+q;",
      '      var ok=await playUrl(url);',
      '      if(!ok){',
      '        try{',
      '          var res=await fetch(url); if(!res.ok) return false;',
      '          var blob=await res.blob(); if(!(await playBlob(blob))) return false;',
      '        }catch(e){ return false; }',
      '      }',
      '    }',
      '    return true;',
      '  }',
      '  async function speakEleven(text){',
      "    var ek=(loadK('cria_eleven_key')||'').trim();",
      "    var vid=(loadK('cria_eleven_voice_id')||'KLKAEnKiSW8hC8KcEv8o').trim();",
      '    if(!ek||!vid) return false;',
      '    try{',
      "      var res=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+vid,{",
      "        method:'POST',",
      "        headers:{'Accept':'audio/mpeg','Content-Type':'application/json','xi-api-key':ek},",
      "        body:JSON.stringify({text:String(text),model_id:'eleven_multilingual_v2',voice_settings:{stability:0.35,similarity_boost:0.85,style:0.45,use_speaker_boost:true}})",
      '      });',
      '      if(!res.ok) return false;',
      '      return await playBlob(await res.blob());',
      '    }catch(e){ return false; }',
      '  }',
      '  async function speakHF(text){',
      "    var tok=(loadK('cria_hf_token')||'').trim();",
      '    if(!tok) return false;',
      "    var models=['facebook/mms-tts-por','espnet/kan-bayashi_ljspeech_vits','suno/bark-small'];",
      '    for(var i=0;i<models.length;i++){',
      '      try{',
      "        var res=await fetch('https://api-inference.huggingface.co/models/'+models[i],{",
      "          method:'POST',",
      "          headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json','Accept':'audio/flac, audio/wav, audio/mpeg, */*'},",
      '          body:JSON.stringify({inputs:String(text).slice(0,500)})',
      '        });',
      '        if(!res.ok) continue;',
      "        var ct=(res.headers.get('content-type')||'');",
      "        if(ct.indexOf('json')>=0) continue;",
      '        var blob=await res.blob();',
      '        if(blob && blob.size>1000 && await playBlob(blob)) return true;',
      '      }catch(e){}',
      '    }',
      '    return false;',
      '  }',
      '  function speakBrowser(text){',
      '    return new Promise(function(resolve){',
      '      if(!window.speechSynthesis){ resolve(false); return; }',
      '      try{',
      '        window.speechSynthesis.cancel();',
      '        var u=new SpeechSynthesisUtterance(String(text));',
      "        u.lang='pt-BR'; u.rate=0.92; u.pitch=1.12; u.volume=0.95;",
      '        var voices=window.speechSynthesis.getVoices()||[];',
      "        var prefer=null, gender=(loadK('cria_voice_gender','feminina')||'feminina');",
      '        for(var i=0;i<voices.length;i++){',
      "          var v=voices[i], n=(v.name||'').toLowerCase(), l=(v.lang||'').toLowerCase();",
      "          if(l.indexOf('pt')!==0) continue;",
      "          if(gender==='feminina' && /female|mulher|luciana|maria|vitoria|camila|fernanda|google|microsoft/.test(n)){ prefer=v; break; }",
      '          if(gender!=="feminina" && /male|homem|daniel|felipe|ricardo/.test(n)){ prefer=v; break; }',
      '          if(!prefer) prefer=v;',
      '        }',
      '        if(prefer) u.voice=prefer;',
      '        u.onend=function(){ resolve(true); };',
      '        u.onerror=function(){ resolve(false); };',
      '        window.speechSynthesis.speak(u);',
      '      }catch(e){ resolve(false); }',
      '    });',
      '  }',
      '  window.CRIA_SPEAK = async function(text){',
      "    var t=String(text||'').trim(); if(!t) return;",
      '    if(await speakEleven(t)) return;',
      '    if(await speakHF(t)) return;',
      '    if(await speakGoogle(t)) return;',
      '    await speakBrowser(t);',
      '  };',
      '  window.CRIA_GEN_IMAGE = function(prompt){',
      "    var p=String(prompt||'').trim(); if(!p) return '';",
      "    var clean=p.replace(/^(gera(r)?|cria(r)?|faz(er)?|desenha(r)?|me\\s+gera)\\s+(uma?\\s+)?(imagem|foto|picture|image)?\\s*(de|do|da|com|:)?\\s*/i,'').trim()||p;",
      "    var url='https://image.pollinations.ai/prompt/'+encodeURIComponent(clean)+'?width=768&height=768&nologo=true&enhance=true&seed='+Math.floor(Math.random()*999999);",
      '    return url;',
      '  };',
      '  try{ if(window.speechSynthesis) window.speechSynthesis.getVoices(); }catch(e){}',
      '  function criaImageTabGenerate(ev){',
      '    var target=ev.target&&ev.target.closest?ev.target.closest("button"):null;',
      '    if(!target || String(target.textContent||"").trim().toLowerCase()!=="gerar") return;',
      '    var inputs=Array.from(document.querySelectorAll("input,textarea"));',
      '    var field=inputs.find(function(x){return String(x.value||"").trim().length>0 && x.type!=="file";});',
      '    if(!field) return;',
      '    var prompt=String(field.value||"").trim(); if(!prompt) return;',
      '    ev.preventDefault(); ev.stopPropagation(); if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();',
      '    var placeholder=Array.from(document.querySelectorAll("p,div,span")).filter(function(x){return (x.textContent||"").trim()==="A imagem que você criar aparece aqui.";}).sort(function(a,b){return a.children.length-b.children.length;})[0];',
      '    var holder=placeholder&&placeholder.parentElement;',
      '    var status=document.createElement("div"); status.textContent="Criando sua imagem…"; status.style.cssText="color:#e9d5ff;text-align:center;padding:14px;font:500 15px system-ui";',
      '    if(holder){placeholder.style.display="none";holder.appendChild(status);holder.style.display="flex";holder.style.flexDirection="column";holder.style.alignItems="center";holder.style.justifyContent="center";}',
      '    var img=document.createElement("img"); img.alt="Imagem gerada"; img.style.cssText="display:block;width:100%;max-width:680px;max-height:70vh;object-fit:contain;border-radius:18px;margin:12px auto;box-shadow:0 0 28px #a855f755";',
      '    var url="https://image.pollinations.ai/prompt/"+encodeURIComponent(prompt)+"?width=768&height=768&nologo=true&enhance=true&seed="+Math.floor(Math.random()*999999);',
      '    img.onload=function(){if(img.naturalWidth<64||img.naturalHeight<64){status.textContent="O serviço não devolveu uma imagem válida. Tente novamente.";return;}status.textContent="Imagem criada!";};',
      '    img.onerror=function(){status.textContent="O gerador gratuito está indisponível ou atingiu o limite temporário. Tente novamente mais tarde.";};',
      '    img.src=url;',
      '    if(holder)holder.appendChild(img); else {status.textContent="Não encontrei a área de visualização. Atualize a página.";var main=document.querySelector("main")||document.body;main.appendChild(status);main.appendChild(img);}',
      '    window.__criaLastImage=url;',
      '  }',
      '  document.addEventListener("click",criaImageTabGenerate,true);',
      '})();'
    ].join('\n');

    if (html.indexOf('CRIA_MEDIA_V1') < 0) {
      if (html.indexOf('const PROVIDERS') >= 0) {
        html = html.replace('const PROVIDERS', boot + '\nconst PROVIDERS');
      } else if (html.indexOf('<script>') >= 0) {
        html = html.replace('<script>', '<script>\n' + boot + '\n');
      } else {
        html = boot + '\n' + html;
      }
    }

    if (html.indexOf('CRIA_MEDIA_IMG') < 0 && html.indexOf('async function sendMessage') >= 0) {
      html = html.replace(
        /const text = \(input \|\| ""\)\.trim\(\);/,
        'const text = (input || "").trim();\n' +
        '    /* CRIA_MEDIA_IMG */\n' +
        '    try {\n' +
        '      if (text && /\\b(gera(r)?|cria(r)?|faz(er)?|desenha(r)?)\\b.*\\b(imagem|foto|picture|image)\\b|\\b(imagem|foto)\\s+(de|do|da)\\b/i.test(text) && window.CRIA_GEN_IMAGE) {\n' +
        '        var _imgUrl = window.CRIA_GEN_IMAGE(text);\n' +
        '        if (_imgUrl) {\n' +
        '          window.__criaLastImage = _imgUrl;\n' +
        '          var _imgMsg = "Pronto!\\n\\n" + _imgUrl + "\\n\\n(abre o link pra ver/salvar a imagem)";\n' +
        '          try {\n' +
        '            if (typeof setMessages === "function") {\n' +
        '              var _base = (typeof messages !== "undefined" && messages) ? messages : [];\n' +
        '              setMessages(_base.concat([{role:"user",text:text},{role:"assistant",text:_imgMsg,images:[_imgUrl]}]));\n' +
        '              if (typeof setInput === "function") setInput("");\n' +
        '              if (typeof setLoading === "function") setLoading(false);\n' +
        '              return;\n' +
        '            }\n' +
        '          } catch(_early) {}\n' +
        '        }\n' +
        '      }\n' +
        '    } catch(_im){}'
      );
    }

    html = html.replace(
      /onClick=\{function\(\)\{\s*speakText\(m\.text\);\s*\}\}/g,
      'onClick={function(){ try{ window.CRIA_SPEAK && window.CRIA_SPEAK(m.text); }catch(e){ try{speakText(m.text);}catch(_e){} } }}'
    );

  } catch (e) {
    console.warn('CRIA_PATCH_MEDIA error', e);
  }
  return html;
};
