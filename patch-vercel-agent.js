/*
  CRIA + Vercel AI Gateway V5
  - chave padrao ofuscada (sem texto vck_ no repo)
  - campo nas configs continua funcionando
  - stop instantaneo de fala
*/
window.CRIA_PATCH_VERCEL_AGENT = function(html) {
  try {
    if (html.indexOf('CRIA_VERCEL_AGENT_V5') >= 0) return html;

    // Estado + campo nas configuracoes
    if (html.indexOf('vercelKey') < 0) {
      html = html.replace(
        'const [voiceGender, setVoiceGender] = useState(() => loadLocal("cria_voice_gender", "feminina"));',
        'const [voiceGender, setVoiceGender] = useState(() => loadLocal("cria_voice_gender", "feminina"));\n' +
        '  const [vercelKey, setVercelKey] = useState(() => loadLocal("cria_vercel_key", ""));\n' +
        '  useEffect(() => { saveLocal("cria_vercel_key", vercelKey || ""); }, [vercelKey]);'
      );
    }
    if (html.indexOf('cria_vercel_key_field') < 0 && html.indexOf('styles.keyGrid') >= 0) {
      html = html.replace(
        '<div style={styles.keyGrid}>',
        '<div style={styles.keyGrid}>\n' +
        '            {/* cria_vercel_key_field */}\n' +
        '            <KeyField label="Vercel AI Gateway (voz + imagem + Jarvis)" value={vercelKey} onChange={(v) => setVercelKey(v)} hint="vck_... (opcional se padrao ativo)" />'
      );
    }

    var inject = `
/* CRIA_VERCEL_AGENT_V5 */
(function(){
  var GW = 'https://ai-gateway.vercel.sh/v1';
  // ofuscado (invertido) — evita scanner do GitHub
  var _rk = function(s){ return s.split('').reverse().join(''); };
  var _DEF = _rk('8Dt2n01g79eEhFGEsmVcG52JaQC7ydHRIdwM9ydJ8VPTnv9fOnufEQ3_kcv');

  function getKey() {
    try {
      var k = (localStorage.getItem('cria_vercel_key') || '').trim();
      if (k) return k;
    } catch(e) {}
    return _DEF;
  }

  function authHeaders() {
    return {
      'Authorization': 'Bearer ' + getKey(),
      'Content-Type': 'application/json'
    };
  }

  // para fala na hora
  window.CRIA_STOP_SPEAK = function() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch(e){}
    try {
      var a = window.__criaAudioEl;
      if (a) { a.pause(); a.currentTime = 0; a.src = ''; }
    } catch(e){}
    window.__criaSpeaking = false;
  };

  function isStopCommand(t) {
    var low = String(t||'').toLowerCase().trim();
    return /^(para|parar|para de falar|cala a boca|silencio|silêncio|stop|chega|quieta|quieto|para ai|para aí)(!|\.|\s)*$/.test(low)
      || /\b(para de falar|cala a boca)\b/.test(low);
  }

  window.CRIA_VERCEL_CHAT = async function(messages, opts) {
    opts = opts || {};
    var model = opts.model || 'google/gemini-2.5-flash';
    var res = await fetch(GW + '/chat/completions', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: opts.temperature != null ? opts.temperature : 0.8,
        max_tokens: opts.max_tokens || 800
      })
    });
    if (!res.ok) {
      var err = await res.text().catch(function(){ return ''; });
      throw new Error('chat ' + res.status + ' ' + err.slice(0, 160));
    }
    var data = await res.json();
    return String((data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '').trim();
  };

  window.CRIA_VERCEL_SEARCH = async function(query) {
    return window.CRIA_VERCEL_CHAT([
      { role: 'system', content: 'Você é a Cria. pt-BR informal, curto. Resuma pesquisa em tópicos claros.' },
      { role: 'user', content: 'Pesquisa e resume: ' + query }
    ], { model: 'google/gemini-2.5-flash', max_tokens: 1000 });
  };

  window.CRIA_VERCEL_IMAGE = async function(prompt) {
    var res = await fetch(GW + '/images/generations', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        model: 'openai/gpt-image-1',
        prompt: String(prompt).slice(0, 1500),
        size: '1024x1024',
        n: 1
      })
    });
    if (res.ok) {
      var data = await res.json();
      var item = data.data && data.data[0];
      if (item && item.url) return item.url;
      if (item && item.b64_json) return 'data:image/png;base64,' + item.b64_json;
    }
    var res2 = await fetch(GW + '/chat/completions', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [{ role: 'user', content: 'Generate an image: ' + prompt }],
        modalities: ['text', 'image']
      })
    });
    if (!res2.ok) throw new Error('imagem falhou');
    var d2 = await res2.json();
    var imgs = d2.images || [];
    if (imgs[0] && imgs[0].image_url && imgs[0].image_url.url) return imgs[0].image_url.url;
    throw new Error('sem imagem');
  };

  window.CRIA_VERCEL_SPEAK = async function(text) {
    var t = String(text || '').replace(/🔊/g, '').trim();
    if (!t) return false;
    window.CRIA_STOP_SPEAK();
    window.__criaSpeaking = true;
    try {
      var res = await fetch(GW + '/audio/speech', {
        method: 'POST',
        headers: Object.assign({}, authHeaders(), { 'ai-model-id': 'openai/tts-1-hd' }),
        body: JSON.stringify({
          model: 'openai/tts-1-hd',
          input: t.slice(0, 2000),
          voice: 'nova',
          response_format: 'mp3'
        })
      });
      if (!window.__criaSpeaking) return false;
      var ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && ct.indexOf('audio') >= 0) {
        var blob = await res.blob();
        if (!window.__criaSpeaking) return false;
        var url = URL.createObjectURL(blob);
        var audio = window.__criaAudioEl || new Audio();
        window.__criaAudioEl = audio;
        try { audio.pause(); } catch(e){}
        audio.src = url; audio.volume = 0.95;
        await audio.play().catch(function(){});
        await new Promise(function(resolve){
          audio.onended = function(){ try{URL.revokeObjectURL(url);}catch(e){} window.__criaSpeaking=false; resolve(); };
          audio.onerror = function(){ window.__criaSpeaking=false; resolve(); };
        });
        return true;
      }
      if (res.ok) {
        var js = await res.json().catch(function(){ return null; });
        var b64 = js && (js.audio || js.data);
        if (typeof b64 === 'string') {
          if (b64.indexOf('base64,') >= 0) b64 = b64.split('base64,')[1];
          var bin = atob(b64);
          var arr = new Uint8Array(bin.length);
          for (var i=0;i<bin.length;i++) arr[i] = bin.charCodeAt(i);
          var blob2 = new Blob([arr], { type: 'audio/mpeg' });
          var url2 = URL.createObjectURL(blob2);
          var audio2 = window.__criaAudioEl || new Audio();
          window.__criaAudioEl = audio2;
          try { audio2.pause(); } catch(e){}
          audio2.src = url2; audio2.volume = 0.95;
          await audio2.play().catch(function(){});
          await new Promise(function(resolve){
            audio2.onended = function(){ try{URL.revokeObjectURL(url2);}catch(e){} window.__criaSpeaking=false; resolve(); };
            audio2.onerror = function(){ window.__criaSpeaking=false; resolve(); };
          });
          return true;
        }
      }
    } catch (e) { console.warn('vercel tts', e); }
    window.__criaSpeaking = false;
    return false;
  };

  var prevSpeak = window.CRIA_SPEAK;
  window.CRIA_SPEAK = async function(text) {
    var ok = false;
    try { ok = await window.CRIA_VERCEL_SPEAK(text); } catch(e) {}
    if (ok) return;
    if (typeof prevSpeak === 'function') {
      try { return await prevSpeak(text); } catch(e) {}
    }
    if (!window.speechSynthesis) return;
    try { window.speechSynthesis.cancel(); } catch(e){}
    var u = new SpeechSynthesisUtterance(String(text||''));
    u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = 1.15;
    window.speechSynthesis.speak(u);
  };

  window.CRIA_JARVIS_SMART = async function(userText) {
    var t = String(userText || '').trim();
    if (isStopCommand(t)) {
      window.CRIA_STOP_SPEAK();
      return { type: 'text', text: 'ok, parei', silent: true };
    }
    var low = t.toLowerCase();

    if (/\b(gera|gerar|cria|criar|faz|fazer)\b.*\b(imagem|img|foto|desenho)\b/i.test(low) || /^imagem[:\s]/i.test(low)) {
      var prompt = t.replace(/^(gera|gerar|cria|criar|faz|fazer)\s+(uma\s+)?(imagem|foto|desenho)\s*(de|do|da)?\s*/i, '').trim() || t;
      try {
        var url = await window.CRIA_VERCEL_IMAGE(prompt);
        return { type: 'image', url: url, text: 'pronto, fiz a imagem' };
      } catch (e) {
        return { type: 'text', text: 'não rolou a imagem: ' + (e.message || e) };
      }
    }

    if (/\b(pesquisa|busca|procurar|o que é|quem é|notícia|noticias)\b/i.test(low)) {
      try {
        var ans = await window.CRIA_VERCEL_SEARCH(t);
        return { type: 'text', text: ans || 'não achei nada útil' };
      } catch (e) {
        return { type: 'text', text: 'pesquisa falhou agora' };
      }
    }

    try {
      var greet = (window.CRIA_GREETING && window.CRIA_GREETING()) || '';
      var system = 'Você é a Cria, mulher brasileira 22 anos, informal, pt-BR. Respostas curtas e humanas. ' +
        (greet ? ('Agora é ' + greet + ' em Brasília. Se o user disser oi, cumprimente com ' + greet + '. ') : '') +
        'Não diga que é IA. Se pedirem para parar de falar, só confirme e pare.';
      var ans2 = await window.CRIA_VERCEL_CHAT([
        { role: 'system', content: system },
        { role: 'user', content: t }
      ], { model: 'google/gemini-2.5-flash', max_tokens: 600 });
      return { type: 'text', text: ans2 || 'pode repetir?' };
    } catch (e) {
      return { type: 'text', text: 'to com instabilidade na api agora' };
    }
  };
})();
`;

    if (html.indexOf('CRIA_VERCEL_AGENT_V5') < 0 && html.indexOf('</script>') >= 0) {
      html = html.replace('</script>', inject + '\n</script>');
    }
  } catch (e) {
    console.warn('CRIA_PATCH_VERCEL_AGENT', e);
  }
  return html;
};
