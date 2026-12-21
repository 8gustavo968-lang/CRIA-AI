window.CRIA_PATCH_AUTO_VOICE = function(html) {
  try {
    if (html.indexOf('CRIA_SPEAK_V3') >= 0) return html;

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

    html = html.replace(
      /window\.dispatchEvent\(new CustomEvent\("cria-speak", \{ detail: \{ text: (_speakAll|replyText) \} \}\)\);/g,
      'window.CRIA_SPEAK && window.CRIA_SPEAK($1);'
    );

    var newSpeak =
      'async function speakText(text, opts) {\n' +
      '    if (!text) return;\n' +
      '    var t = String(text).replace(/🔊/g, "").trim();\n' +
      '    if (!t) return;\n' +
      '    if (window.CRIA_JARVIS_NORMALIZE_TEXT) { try { t = window.CRIA_JARVIS_NORMALIZE_TEXT(t); } catch(e){} }\n' +
      '    if (window.CRIA_JARVIS_SPEAK) { try { await window.CRIA_JARVIS_SPEAK(t); return; } catch(e) { console.warn("jarvis speak", e); } }\n' +
      '    try {\n' +
      '      var chunks=[];var rest=t;while(rest.length>450){var cut=rest.lastIndexOf(". ",450);if(cut<220)cut=rest.lastIndexOf(" ",450);if(cut<1)cut=450;chunks.push(rest.slice(0,cut+1).trim());rest=rest.slice(cut+1).trim();}if(rest)chunks.push(rest);\n' +
      '      var clean=chunks[0]||t.slice(0,450);\n' +
      '      var tr=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:(window.CRIA_TTS_HEADERS?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"}),body:JSON.stringify({model:"kokoro",voice:"pf_dora",language:"pt-br",text:clean,format:"mp3",speed:0.92,instructions:"Voz feminina brasileira jovem, extremamente natural e humanizada, como uma amiga falando de perto. Tom caloroso, leve sorriso na voz, ritmo conversacional, pausas curtas e naturais, sem robotismo."})});\n' +
      '      if(!tr.ok)throw new Error("Dora TTS HTTP "+tr.status);\n' +
      '      var ct=(tr.headers.get("content-type")||"").toLowerCase(), au="";\n' +
      '      if(ct.indexOf("audio/")>=0||ct.indexOf("octet-stream")>=0){au=URL.createObjectURL(await tr.blob());}\n' +
      '      else{var job=await tr.json();if(!job.uuid)throw new Error("TTS sem uuid");var done=null;for(var pi=0;pi<150;pi++){await new Promise(function(r){setTimeout(r,400);});var pr=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(job.uuid));if(!pr.ok)throw new Error("poll "+pr.status);done=await pr.json();if(done.status==="completed"&&done.result_url)break;if(done.status==="failed")throw new Error("TTS falhou");}if(!done||!done.result_url)throw new Error("TTS demorou");au=done.result_url;}\n' +
      '      var aud=window.__criaAudioEl||new Audio();window.__criaAudioEl=aud;aud.src=au;aud.volume=0.9;await new Promise(async function(resolve){aud.onended=resolve;aud.onerror=resolve;try{await aud.play();}catch(playErr){resolve();}});if(au.indexOf("blob:")===0)URL.revokeObjectURL(au);\n' +
      '      for(var ci=1;ci<chunks.length;ci++){var part=chunks[ci];var prq=await fetch("https://api.tts.ai/v1/tts/",{method:"POST",headers:(window.CRIA_TTS_HEADERS?window.CRIA_TTS_HEADERS():{"Content-Type":"application/json"}),body:JSON.stringify({model:"kokoro",voice:"pf_dora",language:"pt-br",text:part,format:"mp3",speed:0.92,instructions:"Voz feminina brasileira jovem, extremamente natural e humanizada, como uma amiga falando de perto. Tom caloroso, leve sorriso na voz, ritmo conversacional, pausas curtas e naturais, sem robotismo."})});if(!prq.ok)throw new Error("Dora TTS HTTP "+prq.status);var pct=(prq.headers.get("content-type")||"").toLowerCase(),purl="";if(pct.indexOf("audio/")>=0||pct.indexOf("octet-stream")>=0){purl=URL.createObjectURL(await prq.blob());}else{var pj=await prq.json();if(!pj.uuid)throw new Error("TTS sem uuid");var pd=null;for(var pp=0;pp<150;pp++){await new Promise(function(r){setTimeout(r,400);});var px=await fetch("https://api.tts.ai/v1/speech/results/?uuid="+encodeURIComponent(pj.uuid));if(!px.ok)throw new Error("poll "+px.status);pd=await px.json();if(pd.status==="completed"&&pd.result_url)break;if(pd.status==="failed")throw new Error("TTS falhou");}if(!pd||!pd.result_url)throw new Error("TTS demorou");purl=pd.result_url;}aud.src=purl;aud.volume=0.9;await new Promise(async function(resolve){aud.onended=resolve;aud.onerror=resolve;try{await aud.play();}catch(playErr){resolve();}});if(purl.indexOf("blob:")===0)URL.revokeObjectURL(purl);}\n' +
      '      return;\n' +
      '    } catch(ttsErr) { console.warn("Dora Kokoro indisponivel",ttsErr); return; }\n' +
      '  }\n' +
      '  // CRIA_SPEAK_V3\n' +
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
        re = /async function speakText\(text(?:, opts)?\) \{[\s\S]*?speakChunk\(0\);\n  \}/;
        if (re.test(html)) {
          html = html.replace(re, newSpeak);
          replaced = true;
        }
      }
    }

  } catch (e) {
    console.warn('CRIA_PATCH_AUTO_VOICE error', e);
  }
  return html;
};
