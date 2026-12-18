window.CRIA_PATCH_AUTO_VOICE = function(html) {
  try {
    if (html.indexOf('CRIA_SPEAK_V2') >= 0) return html;

    // --- Após resposta (multi partes do patch.js) ---
    if (html.indexOf('_speakAll') < 0) {
      var multiEnd =
        'userTurnCountRef.current += 1;\n' +
        '      if (userTurnCountRef.current % 3 === 0) updateProfile(current);';
      if (html.indexOf(multiEnd) >= 0) {
        html = html.replace(
          multiEnd,
          multiEnd +
          '\n      if (window.__criaFromMic) {\n' +
          '        window.__criaFromMic = false;\n' +
          '        var _speakAll = (parts || []).join(". ");\n' +
          '        setTimeout(function(){ try { window.CRIA_SPEAK && window.CRIA_SPEAK(_speakAll); } catch(e){} }, 200);\n' +
          '      }'
        );
      }
    }

    if (html.indexOf('detail: { text: replyText') < 0 && html.indexOf('_speakAll') < 0) {
      var simpleEnd =
        'userTurnCountRef.current += 1;\n' +
        '      if (userTurnCountRef.current % 3 === 0) updateProfile(finalMessages);';
      if (html.indexOf(simpleEnd) >= 0) {
        html = html.replace(
          simpleEnd,
          simpleEnd +
          '\n      if (window.__criaFromMic) {\n' +
          '        window.__criaFromMic = false;\n' +
          '        setTimeout(function(){ try { window.CRIA_SPEAK && window.CRIA_SPEAK(replyText); } catch(e){} }, 200);\n' +
          '      }'
        );
      }
    }

    // Garante que qualquer caminho antigo também chame CRIA_SPEAK
    html = html.replace(
      /window\.dispatchEvent\(new CustomEvent\("cria-speak", \{ detail: \{ text: (_speakAll|replyText) \} \}\)\);/g,
      'window.CRIA_SPEAK && window.CRIA_SPEAK($1);'
    );

    // --- Substitui speakText por versão que SEMPRE lê as chaves salvas ---
    var newSpeak =
      'async function speakText(text, opts) {\n' +
      '    if (!text) return;\n' +
      '    var t = String(text).replace(/🔊/g, "").trim();\n' +
      '    if (!t) return;\n' +
      '    // Lê as MESMAS chaves do botão 🔊 (state + localStorage)\n' +
      '    function loadK(k, d) { try { var v = localStorage.getItem(k); return v != null ? v : (d || ""); } catch(e) { return d || ""; } }\n' +
      '    var ek = (elevenKey || loadK("cria_eleven_key") || "").trim();\n' +
      '    var vid = (elevenVoiceId || loadK("cria_eleven_voice_id") || "KLKAEnKiSW8hC8KcEv8o").trim();\n' +
      '    var gender = voiceGender || loadK("cria_voice_gender", "feminina");\n' +
      '    var low = t.toLowerCase();\n' +
      '    var emotion = "neutral";\n' +
      '    if (/[!]|haha|kk+|rs+|que legal|demais|top|amo|adorei/.test(low)) emotion = "happy";\n' +
      '    else if (/nossa|serio|sério|mentira|uau|wow|\\?\\?/.test(low)) emotion = "surprise";\n' +
      '    else if (/triste|puxa|que pena|sinto muito|desculpa/.test(low)) emotion = "sad";\n' +
      '    else if (/calma|tranquilo|respira|tudo bem/.test(low)) emotion = "calm";\n' +
      '    var style = 0.55, stability = 0.28, rate = 0.95, pitch = 1.12;\n' +
      '    if (emotion === "happy") { style = 0.72; stability = 0.22; rate = 1.05; pitch = 1.22; }\n' +
      '    if (emotion === "surprise") { style = 0.7; stability = 0.2; rate = 1.08; pitch = 1.25; }\n' +
      '    if (emotion === "sad") { style = 0.35; stability = 0.45; rate = 0.82; pitch = 0.95; }\n' +
      '    if (emotion === "calm") { style = 0.3; stability = 0.5; rate = 0.88; pitch = 1.05; }\n' +
      '    if (gender !== "feminina") pitch = Math.max(0.85, pitch - 0.15);\n' +
      '    // 1) ElevenLabs com a chave que já funciona no 🔊\n' +
      '    if (false && ek && vid) {\n' +
      '      try {\n' +
      '        var res = await fetch("https://api.elevenlabs.io/v1/text-to-speech/" + vid, {\n' +
      '          method: "POST",\n' +
      '          headers: { "Accept": "audio/mpeg", "Content-Type": "application/json", "xi-api-key": ek },\n' +
      '          body: JSON.stringify({\n' +
      '            text: t,\n' +
      '            model_id: "eleven_multilingual_v2",\n' +
      '            voice_settings: { stability: stability, similarity_boost: 0.8, style: style, use_speaker_boost: true }\n' +
      '          })\n' +
      '        });\n' +
      '        if (res.ok) {\n' +
      '          var blob = await res.blob();\n' +
      '          var url = URL.createObjectURL(blob);\n' +
      '          var audio = window.__criaAudioEl || new Audio();\n' +
      '          window.__criaAudioEl = audio;\n' +
      '          try { audio.pause(); } catch(e) {}\n' +
      '          audio.src = url;\n' +
      '          audio.volume = 0.95;\n' +
      '          await audio.play();\n' +
      '          await new Promise(function(resolve) {\n' +
      '            audio.onended = function() { try { URL.revokeObjectURL(url); } catch(e){} resolve(); };\n' +
      '            audio.onerror = function() { resolve(); };\n' +
      '          });\n' +
      '          return;\n' +
      '        } else {\n' +
      '          console.warn("ElevenLabs HTTP", res.status);\n' +
      '        }\n' +
      '      } catch (e) { console.warn("ElevenLabs falhou", e); }\n' +
      '    }\n' +
      '    // 2) Voz Dora Kokoro: nunca usar a voz genérica do Google/navegador\n' +
      '    try {\n' +
      '      var chunks=[];var rest=t;while(rest.length>450){var cut=rest.lastIndexOf(". ",450);if(cut<220)cut=rest.lastIndexOf(" ",450);if(cut<1)cut=450;chunks.push(rest.slice(0,cut+1).trim());rest=rest.slice(cut+1).trim();}if(rest)chunks.push(rest);\n' +
      '      var clean=chunks[0]||t.slice(0,450);\n' +
      '      var tr=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:(window.CRIA_TTS_HEADERS?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"}),body:JSON.stringify({model:"kokoro",voice:"pf_dora",language:"pt",text:clean,format:"mp3",speed:0.96,instructions:"Voz feminina brasileira jovem, natural, leve e calorosa. Use entonação expressiva e pausas naturais."})});\n' +
      '      if(!tr.ok)throw new Error("Dora TTS HTTP "+tr.status);\n' +
      '      var ct=(tr.headers.get("content-type")||"").toLowerCase(), au="";\n' +
      '      if(ct.indexOf("audio/")>=0||ct.indexOf("octet-stream")>=0){au=URL.createObjectURL(await tr.blob());}\n' +
      '      else{var job=await tr.json();if(!job.uuid)throw new Error("TTS sem uuid");var done=null;for(var pi=0;pi<150;pi++){await new Promise(function(r){setTimeout(r,400);});var pr=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(job.uuid));if(!pr.ok)throw new Error("poll "+pr.status);done=await pr.json();if(done.status==="completed"&&done.result_url)break;if(done.status==="failed")throw new Error("TTS falhou");}if(!done||!done.result_url)throw new Error("TTS demorou");au=done.result_url;}\n' +
      '      var aud=window.__criaAudioEl||new Audio();window.__criaAudioEl=aud;aud.src=au;aud.volume=0.88;await new Promise(async function(resolve){aud.onended=resolve;aud.onerror=resolve;try{await aud.play();}catch(playErr){resolve();}});if(au.indexOf("blob:")===0)URL.revokeObjectURL(au);for(var ci=1;ci<chunks.length;ci++){var part=chunks[ci];var prq=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:(window.CRIA_TTS_HEADERS?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"}),body:JSON.stringify({model:"kokoro",voice:"pf_dora",language:"pt",text:part,format:"mp3",speed:0.96,instructions:"Voz feminina brasileira jovem, natural, leve e calorosa. Use entonação expressiva e pausas naturais."})});if(!prq.ok)throw new Error("Dora TTS HTTP "+prq.status);var pct=(prq.headers.get("content-type")||"").toLowerCase(),purl="";if(pct.indexOf("audio/")>=0||pct.indexOf("octet-stream")>=0){purl=URL.createObjectURL(await prq.blob());}else{var pj=await prq.json();if(!pj.uuid)throw new Error("TTS sem uuid");var pd=null;for(var pp=0;pp<150;pp++){await new Promise(function(r){setTimeout(r,400);});var px=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(pj.uuid));if(!px.ok)throw new Error("poll "+px.status);pd=await px.json();if(pd.status==="completed"&&pd.result_url)break;if(pd.status==="failed")throw new Error("TTS falhou");}if(!pd||!pd.result_url)throw new Error("TTS demorou");purl=pd.result_url;}aud.src=purl;aud.volume=0.88;await new Promise(async function(resolve){aud.onended=resolve;aud.onerror=resolve;try{await aud.play();}catch(playErr){resolve();}});if(purl.indexOf("blob:")===0)URL.revokeObjectURL(purl);}return;\n' +
      '    } catch(ttsErr) { console.warn("Dora Kokoro indisponível; voz genérica desativada",ttsErr); return; }\n' +

      '  }\n' +
      '  // CRIA_SPEAK_V2\n' +
      '  window.CRIA_SPEAK = function(tx) { try { return speakText(tx, { auto: true }); } catch(e) { console.warn(e); return Promise.reject(e); } };\n' +
      '  useEffect(function() {\n' +
      '    window.CRIA_SPEAK = function(tx) { try { return speakText(tx, { auto: true }); } catch(e) { return Promise.reject(e); } };\n' +
      '    function onCriaSpeak(ev) {\n' +
      '      var tx = ev && ev.detail && ev.detail.text;\n' +
      '      if (tx) speakText(tx, { auto: true });\n' +
      '    }\n' +
      '    window.addEventListener("cria-speak", onCriaSpeak);\n' +
      '    return function() { window.removeEventListener("cria-speak", onCriaSpeak); };\n' +
      '  }, [elevenKey, elevenVoiceId, voiceGender]);';

    var replaced = false;
    var noBrowserRe = /async function speakText\(text\) \{[\s\S]*?Generic browser speech disabled; only Dora's configured TTS may speak\.\n    return;\n  \}/;
    if (noBrowserRe.test(html)) {
      html = html.replace(noBrowserRe, newSpeak);
      replaced = true;
    }
    if (/async function speakText\(text(?:, opts)?\) \{/.test(html)) {
      var re = /async function speakText\(text(?:, opts)?\) \{[\s\S]*?window\.speechSynthesis\.speak\(utter\);\n  \}/;
      if (re.test(html)) {
        html = html.replace(re, newSpeak);
        replaced = true;
      } else {
        // tenta até speakChunk
        re = /async function speakText\(text(?:, opts)?\) \{[\s\S]*?speakChunk\(0\);\n  \}/;
        if (re.test(html)) {
          html = html.replace(re, newSpeak);
          replaced = true;
        }
      }
    }

    if (!replaced && html.indexOf('window.CRIA_SPEAK') < 0) {
      // anexa no fim do ChatView speak se existir botão 🔊
      html = html.replace(
        'title="Ouvir"',
        'title="Ouvir"'
      );
    }

  } catch (e) {
    console.warn('CRIA_PATCH_AUTO_VOICE error', e);
  }
  return html;
};
