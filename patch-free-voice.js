/*
  CRIA Free Voice – Voz realista e expressiva pro Jarvis
  Usa a API gratuita (Coqui XTTS) que criamos.
  Prioridade: Free API → ElevenLabs → voz do navegador
*/
window.CRIA_PATCH_FREE_VOICE = function(html) {
  try {
    if (html.indexOf('CRIA_FREE_VOICE_V1') >= 0) return html;

    // Injeta a função global de voz realista
    var inject = `
/* CRIA_FREE_VOICE_V1 */
window.CRIA_FREE_TTS_URL = window.CRIA_FREE_TTS_URL || localStorage.getItem('cria_free_tts_url') || '';

window.CRIA_SPEAK = async function(text) {
  if (!text) return;
  var t = String(text).replace(/🔊/g, '').trim();
  if (!t) return;

  // 1) API gratuita realista (Coqui / XTTS)
  var freeUrl = (window.CRIA_FREE_TTS_URL || localStorage.getItem('cria_free_tts_url') || '').trim();
  if (freeUrl) {
    try {
      var res = await fetch(freeUrl.replace(/\/$/, '') + '/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: t, language: 'pt' })
      });
      if (res.ok) {
        var blob = await res.blob();
        var url = URL.createObjectURL(blob);
        var audio = window.__criaAudioEl || new Audio();
        window.__criaAudioEl = audio;
        try { audio.pause(); } catch(e){}
        audio.src = url;
        audio.volume = 0.95;
        await audio.play();
        await new Promise(function(resolve) {
          audio.onended = function(){ try{ URL.revokeObjectURL(url); }catch(e){} resolve(); };
          audio.onerror = function(){ resolve(); };
        });
        return;
      }
    } catch (e) {
      console.warn('Free TTS falhou, tentando fallback', e);
    }
  }

  // 2) ElevenLabs (se tiver chave)
  try {
    var ek = (localStorage.getItem('cria_eleven_key') || '').trim();
    var vid = (localStorage.getItem('cria_eleven_voice_id') || 'KLKAEnKiSW8hC8KcEv8o').trim();
    if (ek && vid) {
      var res2 = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + vid, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': ek
        },
        body: JSON.stringify({
          text: t,
          model_id: 'eleven_multilingual_v2',
          voice_settings: { stability: 0.35, similarity_boost: 0.8, style: 0.55, use_speaker_boost: true }
        })
      });
      if (res2.ok) {
        var blob2 = await res2.blob();
        var url2 = URL.createObjectURL(blob2);
        var audio2 = window.__criaAudioEl || new Audio();
        window.__criaAudioEl = audio2;
        try { audio2.pause(); } catch(e){}
        audio2.src = url2;
        audio2.volume = 0.95;
        await audio2.play();
        await new Promise(function(resolve) {
          audio2.onended = function(){ try{ URL.revokeObjectURL(url2); }catch(e){} resolve(); };
          audio2.onerror = function(){ resolve(); };
        });
        return;
      }
    }
  } catch (e) {}

  // 3) Fallback navegador
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  var utter = new SpeechSynthesisUtterance(t);
  utter.lang = 'pt-BR';
  utter.rate = 0.92;
  utter.pitch = 1.12;
  utter.volume = 0.9;
  try {
    var voices = window.speechSynthesis.getVoices() || [];
    var pt = voices.filter(function(v){ return v.lang && v.lang.indexOf('pt') === 0; });
    var prefer = null;
    for (var i = 0; i < pt.length; i++) {
      var n = (pt[i].name || '').toLowerCase();
      if (/female|mulher|luciana|maria|vitoria|camila|fernanda|google/.test(n)) { prefer = pt[i]; break; }
    }
    if (!prefer && pt[0]) prefer = pt[0];
    if (prefer) utter.voice = prefer;
  } catch(e){}
  window.speechSynthesis.speak(utter);
};
`;

    // Coloca a função o mais cedo possível
    if (html.indexOf('window.CRIA_SPEAK') >= 0) {
      html = html.replace(/window\.CRIA_SPEAK\s*=\s*function[\s\S]*?\};/, inject + '\n');
    } else {
      // injeta antes do fechamento do script principal se possível
      html = html.replace('</script>', inject + '\n</script>');
    }

    // Garante que o Jarvis use CRIA_SPEAK
    html = html.replace(
      /if \(window\.CRIA_SPEAK\) \{[\s\S]*?window\.CRIA_SPEAK\(reply\);[\s\S]*?\} else if \(window\.speechSynthesis\)/,
      'if (window.CRIA_SPEAK) {\n          window.CRIA_SPEAK(reply);\n          setTimeout(function(){ setSpeaking(false); }, Math.min(14000, 900 + reply.length * 42));\n        } else if (window.speechSynthesis)'
    );

  } catch (e) {
    console.warn('CRIA_PATCH_FREE_VOICE error', e);
  }
  return html;
};
