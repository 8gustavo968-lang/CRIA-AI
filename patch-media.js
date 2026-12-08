window.CRIA_PATCH_MEDIA = function(html) {
  try {
    if (html.indexOf('CRIA_MEDIA_V1') >= 0) return html;

    // Settings fields for optional HF token (never hardcoded)
    if (html.indexOf('cria_hf_token') < 0 && html.indexOf('ElevenLabs (voz personalizada)') >= 0) {
      html = html.replace(
        'ElevenLabs (voz personalizada)',
        'Vozes (ElevenLabs / Hugging Face opcional)'
      );
      html = html.replace(
        /placeholder="sk_\.\.\."[\s\S]*?<p style=\{styles\.keyHint\}>elevenlabs\.io → Profile → API Key<\/p>/,
        function(m) {
          return m +
            '\n            <div style={styles.keyFieldWrap}>\n' +
            '              <label style={styles.keyLabel}>Hugging Face Token (opcional)</label>\n' +
            '              <div style={styles.keyInputRow}>\n' +
            '                <input style={styles.keyInput} type="password" value={hfToken||""} onChange={(e)=>setHfToken(e.target.value)} placeholder="hf_..." />\n' +
            '              </div>\n' +
            '              <p style={styles.keyHint}>huggingface.co → Settings → Access Tokens (fica só no seu aparelho)</p>\n' +
            '            </div>';
        }
      );
    }

    // state for hf token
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

    // Global free media helpers + upgraded CRIA_SPEAK (runs outside React)
    var boot =
      "(function(){\n" +
      "  /* CRIA_MEDIA_V1 */\n" +
      "  function loadK(k,d){ try{ var v=localStorage.getItem(k); return v!=null?v:(d||''); }catch(e){ return d||''; } }\n" +
      "  function chunkText(t, max){\n" +
      "    t=String(t||'').replace(/\\s+/g,' ').trim(); if(!t) return [];\n" +
      "    max=max||160; var parts=[], cur='';\n" +
      "    var bits=t.split(/(?<=[\\.!?…;:])\\s+/);\n" +
      "    for(var i=0;i<bits.length;i++){\n" +
      "      var b=bits[i];\n" +
      "      if((cur+' '+b).trim().length<=max) cur=(cur?cur+' ':'')+b;\n" +
      "      else { if(cur) parts.push(cur); if(b.length>max){ while(b.length>max){ parts.push(b.slice(0,max)); b=b.slice(max);} cur=b; } else cur=b; }\n" +
      "    }\n" +
      "    if(cur) parts.push(cur); return parts;\n" +
      "  }\n" +
      "  function playUrl(url){\n" +
      "    return new Promise(function(resolve){\n" +
      "      try{\n" +
      "        var a=window.__criaAudioEl||new Audio();\n" +
      "        window.__criaAudioEl=a; try{a.pause();}catch(e){}\n" +
      "        a.src=url; a.volume=0.95;\n" +
      "        var done=function(){ try{a.onended=null;a.onerror=null;}catch(e){} resolve(true); };\n" +
      "        a.onended=done; a.onerror=function(){ resolve(false); };\n" +
      "        var p=a.play(); if(p&&p.then) p.then(function(){}).catch(function(){ resolve(false); });\n" +
      "      }catch(e){ resolve(false); }\n" +
      "    });\n" +
      "  }\n" +
      "  function playBlob(blob){\n" +
      "    return new Promise(function(resolve){\n" +
      "      try{\n" +
      "        var url=URL.createObjectURL(blob);\n" +
      "        var a=window.__criaAudioEl||new Audio();\n" +
      "        window.__criaAudioEl=a; try{a.pause();}catch(e){}\n" +
      "        a.src=url; a.volume=0.95;\n" +
      "        a.onended=function(){ try{URL.revokeObjectURL(url);}catch(e){} resolve(true); };\n" +
      "        a.onerror=function(){ try{URL.revokeObjectURL(url);}catch(e){} resolve(false); };\n" +
      "        var p=a.play(); if(p&&p.then) p.then(function(){}).catch(function(){ resolve(false); });\n" +
      "      }catch(e){ resolve(false); }\n" +
      "    });\n" +
      "  }\n" +
      "  async function speakGoogle(text){\n" +
      "    var parts=chunkText(text, 160);\n" +
      "    for(var i=0;i<parts.length;i++){\n" +
      "      var q=encodeURIComponent(parts[i]);\n" +
      "      var url='https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=pt-BR&q='+q;\n" +
      "      var ok=await playUrl(url);\n" +
      "      if(!ok){\n" +
      "        try{\n" +
      "          var res=await fetch(url); if(!res.ok) return false;\n" +
      "          var blob=await res.blob(); if(!(await playBlob(blob))) return false;\n" +
      "        }catch(e){ return false; }\n" +
      "      }\n" +
      "    }\n" +
      "    return true;\n" +
      "  }\n" +
      "  async function speakEleven(text){\n" +
      "    var ek=(loadK('cria_eleven_key')||'').trim();\n" +
      "    var vid=(loadK('cria_eleven_voice_id')||'KLKAEnKiSW8hC8KcEv8o').trim();\n" +
      "    if(!ek||!vid) return false;\n" +
      "    try{\n" +
      "      var res=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+vid,{\n" +
      "        method:'POST',\n" +
      "        headers:{'Accept':'audio/mpeg','Content-Type':'application/json','xi-api-key':ek},\n" +
      "        body:JSON.stringify({text:String(text),model_id:'eleven_multilingual_v2',voice_settings:{stability:0.35,similarity_boost:0.85,style:0.45,use_speaker_boost:true}})\n" +
      "      });\n" +
      "      if(!res.ok) return false;\n" +
      "      return await playBlob(await res.blob());\n" +
      "    }catch(e){ return false; }\n" +
      "  }\n" +
      "  async function speakHF(text){\n" +
      "    var tok=(loadK('cria_hf_token')||'').trim();\n" +
      "    if(!tok) return false;\n" +
      "    var models=['facebook/mms-tts-por','espnet/kan-bayashi_ljspeech_vits','suno/bark-small'];\n" +
      "    for(var i=0;i<models.length;i++){\n" +
      "      try{\n" +
      "        var res=await fetch('https://api-inference.huggingface.co/models/'+models[i],{\n" +
      "          method:'POST',\n" +
      "          headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json','Accept':'audio/flac, audio/wav, audio/mpeg, */*'},\n" +
      "          body:JSON.stringify({inputs:String(text).slice(0,500)})\n" +
      "        });\n" +
      "        if(!res.ok) continue;\n" +
      "        var ct=(res.headers.get('content-type')||'');\n" +
      "        if(ct.indexOf('json')>=0) continue;\n" +
      "        var blob=await res.blob();\n" +
      "        if(blob && blob.size>1000 && await playBlob(blob)) return true;\n" +
      "      }catch(e){}\n" +
      "    }\n" +
      "    return false;\n" +
      "  }\n" +
      "  function speakBrowser(text){\n" +
      "    return new Promise(function(resolve){\n" +
      "      if(!window.speechSynthesis){ resolve(false); return; }\n" +
      "      try{\n" +
      "        window.speechSynthesis.cancel();\n" +
      "        var u=new SpeechSynthesisUtterance(String(text));\n" +
      "        u.lang='pt-BR'; u.rate=0.92; u.pitch=1.12; u.volume=0.95;\n" +
      "        var voices=window.speechSynthesis.getVoices()||[];\n" +
      "        var prefer=null, gender=(loadK('cria_voice_gender','feminina')||'feminina');\n" +
      "        for(var i=0;i<voices.length;i++){\n" +
      "          var v=voices[i], n=(v.name||'').toLowerCase(), l=(v.lang||'').toLowerCase();\n" +
      "          if(l.indexOf('pt')!==0) continue;\n" +
      "          if(gender==='feminina' && /female|mulher|luciana|maria|vit[oó]ria|camila|fernanda|google|microsoft/.test(n)){ prefer=v; break; }\n" +
      "          if(gender!=='feminina' && /male|homem|daniel|felipe|ricardo/.test(n)){ prefer=v; break; }\n" +
      "          if(!prefer) prefer=v;\n" +
      "        }\n" +
      "        if(prefer) u.voice=prefer;\n" +
      "        u.onend=function(){ resolve(true); };\n" +
      "        u.onerror=function(){ resolve(false); };\n" +
      "        window.speechSynthesis.speak(u);\n" +
      "      }catch(e){ resolve(false); }\n" +
      "    });\n" +
      "  }\n" +
      "  window.CRIA_SPEAK = async function(text){\n" +
      "    var t=String(text||'').replace(/🔊/g,'').trim(); if(!t) return;\n" +
      "    if(await speakEleven(t)) return;\n" +
      "    if(await speakHF(t)) return;\n" +
      "    if(await speakGoogle(t)) return;\n" +
      "    await speakBrowser(t);\n" +
      "  };\n" +
      "  window.CRIA_GEN_IMAGE = function(prompt){\n" +
      "    var p=String(prompt||'').trim(); if(!p) return '';\n" +
      "    var clean=p.replace(/^(gera(r)?|cria(r)?|faz(er)?|desenha(r)?|gera\\s+uma?|me\\s+gera)\\s+(uma?\\s+)?(imagem|foto|picture|image)?\\s*(de|do|da|com|:)?\\s*/i,'').trim()||p;\n" +
      "    var url='https://image.pollinations.ai/prompt/'+encodeURIComponent(clean)+'?width=768&height=768&nologo=true&enhance=true&seed='+Math.floor(Math.random()*999999);\n" +
      "    return url;\n" +
      "  };\n" +
      "  try{ if(window.speechSynthesis) window.speechSynthesis.getVoices(); }catch(e){}\n" +
      "})();\n";

    // Inject boot script early in document if possible; else prepend to html string used by loader
    if (html.indexOf('CRIA_MEDIA_V1') < 0) {
      // inject near top of the app source so CRIA_SPEAK exists early
      if (html.indexOf('<script>') >= 0) {
        html = html.replace('<script>', '<script>\n' + boot);
      } else if (html.indexOf('const PROVIDERS') >= 0) {
        html = html.replace('const PROVIDERS', boot + 'const PROVIDERS');
      } else {
        html = boot + html;
      }
    }

    // Intercept image generation intents in sendMessage path if present
    if (html.indexOf('CRIA_MEDIA_IMG') < 0 && html.indexOf('async function sendMessage') >= 0) {
      html = html.replace(
        'async function sendMessage',
        'async function sendMessage'
      );
      // soft hook after user text is known — try common patterns
      html = html.replace(
        /const text = \(input \|\| ""\)\.trim\(\);/,
        'const text = (input || "").trim();\n' +
        '    /* CRIA_MEDIA_IMG */\n' +
        '    try {\n' +
        '      if (text && /\\b(gera(r)?|cria(r)?|faz(er)?|desenha(r)?)\\b.*\\b(imagem|foto|picture|image)\\b|\\b(imagem|foto)\\s+(de|do|da)\\b/i.test(text) && window.CRIA_GEN_IMAGE) {\n' +
        '        var _imgUrl = window.CRIA_GEN_IMAGE(text);\n' +
        '        if (_imgUrl) {\n' +
        '          window.__criaLastImage = _imgUrl;\n' +
        '          var _imgMsg = "Pronto! 🎨\\n\\n" + _imgUrl + "\\n\\n(abre o link pra ver/salvar a imagem)";\n' +
        '          try {\n' +
        '            if (typeof setMessages === "function") {\n' +
        '              var _base = (typeof messages !== "undefined" && messages) ? messages : [];\n' +
        '              setMessages(_base.concat([{role:"user",text:text},{role:"assistant",text:_imgMsg}]));\n' +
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

    // Make 🔊 always use global CRIA_SPEAK
    html = html.replace(
      /onClick=\{function\(\)\{\s*speakText\(m\.text\);\s*\}\}/g,
      'onClick={function(){ try{ window.CRIA_SPEAK && window.CRIA_SPEAK(m.text); }catch(e){ try{speakText(m.text);}catch(_e){} } }}'
    );

  } catch (e) {
    console.warn('CRIA_PATCH_MEDIA error', e);
  }
  return html;
};
