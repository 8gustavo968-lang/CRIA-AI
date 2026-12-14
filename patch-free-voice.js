/*
  CRIA Free Voice V2 – Automático
  Funciona sozinho no celular, sem precisar de PC ou configurar URL.
  Ordem:
  1. API gratuita (se o usuário já tiver colocado uma URL)
  2. ElevenLabs (se tiver chave)
  3. Voz do navegador com emoção e melhor qualidade possível
*/
window.CRIA_PATCH_FREE_VOICE = function(html) {
  try {
    if (html.indexOf('CRIA_FREE_VOICE_V2') >= 0) return html;

    var inject = `
/* CRIA_FREE_VOICE_V2 */
window.CRIA_SPEAK = async function(text) {
  if (!text) return;
  var t = String(text).replace(/🔊/g, '').trim();
  if (!t) return;

  // Detecta emoção simples pro tom da voz
  var low = t.toLowerCase();
  var emotion = 'neutral';
  if (/[!]|haha|kk+|rs+|que legal|demais|top|amo|adorei|porra|caralho/.test(low)) emotion = 'happy';
  else if (/nossa|serio|sério|mentira|uau|wow|\\?\\?/.test(low)) emotion = 'surprise';
  else if (/triste|puxa|que pena|sinto muito|desculpa|fodase|foda-se/.test(low)) emotion = 'sad';
  else if (/calma|tranquilo|respira|tudo bem|relaxa/.test(low)) emotion = 'calm';

  var rate = 0.92, pitch = 1.12, volume = 0.92;
  if (emotion === 'happy')    { rate = 1.05; pitch = 1.22; }
  if (emotion === 'surprise') { rate = 1.08; pitch = 1.25; }
  if (emotion === 'sad')      { rate = 0.82; pitch = 0.95; }
  if (emotion === 'calm')     { rate = 0.88; pitch = 1.05; }

  // 1) API gratuita (só se o usuário já tiver configurado)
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
    } catch (e) {}
  }

  // 2) ElevenLabs (se tiver chave salva)
  try {
    var ek = (localStorage.getItem('cria_eleven_key') || '').trim();
    var vid = (localStorage.getItem('cria_eleven_voice_id') || 'KLKAEnKiSW8hC8KcEv8o').trim();
    if (ek && vid) {
      var style = emotion === 'happy' ? 0.72 : emotion === 'sad' ? 0.3 : 0.55;
      var stability = emotion === 'happy' ? 0.22 : emotion === 'sad' ? 0.45 : 0.32;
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
          voice_settings: { stability: stability, similarity_boost: 0.8, style: style, use_speaker_boost: true }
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

  // 3) Voz do navegador (automático e já funciona no celular)
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();

  // Espera as vozes carregarem (importante no mobile)
  var voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) {
    await new Promise(function(r) {
      window.speechSynthesis.onvoiceschanged = function(){ r(); };
      setTimeout(r, 600);
    });
    voices = window.speechSynthesis.getVoices() || [];
  }

  var utter = new SpeechSynthesisUtterance(t);
  utter.lang = 'pt-BR';
  utter.rate = rate;
  utter.pitch = pitch;
  utter.volume = volume;

  // Tenta achar a melhor voz feminina em português
  var pt = voices.filter(function(v){ return v.lang && (v.lang.indexOf('pt') === 0 || v.lang.indexOf('PT') === 0); });
  var prefer = null;
  var bestNames = ['luciana', 'maria', 'vitória', 'vitoria', 'camila', 'fernanda', 'google português do brasil', 'microsoft maria'];
  for (var i = 0; i < pt.length; i++) {
    var n = (pt[i].name || '').toLowerCase();
    for (var j = 0; j < bestNames.length; j++) {
      if (n.indexOf(bestNames[j]) >= 0) { prefer = pt[i]; break; }
    }
    if (prefer) break;
  }
  if (!prefer) {
    for (var k = 0; k < pt.length; k++) {
      var nn = (pt[k].name || '').toLowerCase();
      if (/female|mulher|feminina/.test(nn)) { prefer = pt[k]; break; }
    }
  }
  if (!prefer && pt[0]) prefer = pt[0];
  if (prefer) utter.voice = prefer;

  window.speechSynthesis.speak(utter);
};
`;

    // Substitui qualquer CRIA_SPEAK antigo
    if (html.indexOf('window.CRIA_SPEAK') >= 0) {
      html = html.replace(/window\.CRIA_SPEAK\s*=\s*(async\s*)?function[\s\S]*?\n\};/, inject);
    } else {
      html = html.replace('</script>', inject + '\n</script>');
    }

    // Garante que o Jarvis chama a versão nova
    html = html.replace(
      /if \(window\.CRIA_SPEAK\) \{[\s\S]*?window\.CRIA_SPEAK\(reply\);[\s\S]*?\} else if \(window\.speechSynthesis\)/,
      'if (window.CRIA_SPEAK) {\n          window.CRIA_SPEAK(reply);\n          setTimeout(function(){ setSpeaking(false); }, Math.min(14000, 900 + reply.length * 42));\n        } else if (window.speechSynthesis)'
    );

  } catch (e) {
    console.warn('CRIA_PATCH_FREE_VOICE error', e);
  }
  return html;
};
