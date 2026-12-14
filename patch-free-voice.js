/*
  CRIA Free Voice V3 – mais estável
*/
window.CRIA_PATCH_FREE_VOICE = function(html) {
  try {
    if (html.indexOf('CRIA_FREE_VOICE_V3') >= 0) return html;

    var inject = `
/* CRIA_FREE_VOICE_V3 */
window.CRIA_SPEAK = window.CRIA_SPEAK || async function(text) {
  if (!text) return;
  var t = String(text).replace(/🔊/g, '').trim();
  if (!t) return;

  var low = t.toLowerCase();
  var rate = 0.94, pitch = 1.1, volume = 0.92;
  if (/[!]|haha|kk+|rs+|que legal|demais|top|amo/.test(low)) { rate = 1.04; pitch = 1.2; }
  else if (/triste|puxa|que pena|sinto muito|desculpa/.test(low)) { rate = 0.84; pitch = 0.96; }
  else if (/calma|tranquilo|respira|relaxa/.test(low)) { rate = 0.88; pitch = 1.05; }

  // 1) API gratuita (opcional)
  var freeUrl = (window.CRIA_FREE_TTS_URL || (localStorage.getItem('cria_free_tts_url') || '')).trim();
  if (freeUrl) {
    try {
      var res = await fetch(freeUrl.replace(/\/$/, '') + '/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: t.slice(0, 1200), language: 'pt' })
      });
      if (res.ok) {
        var blob = await res.blob();
        var url = URL.createObjectURL(blob);
        var audio = window.__criaAudioEl || new Audio();
        window.__criaAudioEl = audio;
        try { audio.pause(); } catch(e){}
        audio.src = url; audio.volume = 0.95;
        await audio.play().catch(function(){});
        await new Promise(function(resolve) {
          audio.onended = function(){ try{URL.revokeObjectURL(url);}catch(e){} resolve(); };
          audio.onerror = function(){ resolve(); };
        });
        return;
      }
    } catch (e) {}
  }

  // 2) ElevenLabs
  try {
    var ek = (localStorage.getItem('cria_eleven_key') || '').trim();
    var vid = (localStorage.getItem('cria_eleven_voice_id') || 'KLKAEnKiSW8hC8KcEv8o').trim();
    if (ek && vid) {
      var res2 = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + vid, {
        method: 'POST',
        headers: { 'Accept': 'audio/mpeg', 'Content-Type': 'application/json', 'xi-api-key': ek },
        body: JSON.stringify({
          text: t.slice(0, 1500),
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.35, similarity_boost: 0.8, style: 0.5, use_speaker_boost: true }
        })
      });
      if (res2.ok) {
        var blob2 = await res2.blob();
        var url2 = URL.createObjectURL(blob2);
        var audio2 = window.__criaAudioEl || new Audio();
        window.__criaAudioEl = audio2;
        try { audio2.pause(); } catch(e){}
        audio2.src = url2; audio2.volume = 0.95;
        await audio2.play().catch(function(){});
        await new Promise(function(resolve) {
          audio2.onended = function(){ try{URL.revokeObjectURL(url2);}catch(e){} resolve(); };
          audio2.onerror = function(){ resolve(); };
        });
        return;
      }
    }
  } catch (e) {}

  // 3) Navegador
  if (!window.speechSynthesis) return;
  try { window.speechSynthesis.cancel(); } catch(e){}
  var voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) {
    await new Promise(function(r){ window.speechSynthesis.onvoiceschanged = r; setTimeout(r, 500); });
    voices = window.speechSynthesis.getVoices() || [];
  }
  var utter = new SpeechSynthesisUtterance(t);
  utter.lang = 'pt-BR';
  utter.rate = rate;
  utter.pitch = pitch;
  utter.volume = volume;
  var pt = voices.filter(function(v){ return v.lang && v.lang.toLowerCase().indexOf('pt') === 0; });
  var prefer = null;
  for (var i=0;i<pt.length;i++){
    var n=(pt[i].name||'').toLowerCase();
    if (/luciana|maria|vitoria|vitória|camila|fernanda|google/.test(n)) { prefer = pt[i]; break; }
  }
  if (!prefer && pt[0]) prefer = pt[0];
  if (prefer) utter.voice = prefer;
  window.speechSynthesis.speak(utter);
};
`;

    // injeta sem quebrar outros patches
    if (html.indexOf('CRIA_FREE_VOICE_V3') < 0) {
      html = html.replace('</script>', inject + '\n</script>');
    }

  } catch (e) {
    console.warn('CRIA_PATCH_FREE_VOICE', e);
  }
  return html;
};
