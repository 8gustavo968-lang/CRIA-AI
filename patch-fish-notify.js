window.CRIA_PATCH_FISH_NOTIFY = function(html) {
  try {
    if (html.indexOf('CRIA_FISH_SPEAK_V149') < 0) {
      var fishHelper =
        "  /* CRIA_FISH_SPEAK_V149 */\n" +
        "  async function criaFishSpeak(text){\n" +
        "    text = String(text||'').replace(/[🔊📋]/g,'').trim();\n" +
        "    if (!text) return false;\n" +
        "    function lk(k,d){ try{ var v=localStorage.getItem(k); return v!=null?v:(d||''); }catch(e){ return d||''; } }\n" +
        "    var fk = lk('cria_fish_key','').trim();\n" +
        "    var fvid = lk('cria_fish_voice','').trim();\n" +
        "    var fmodel = lk('cria_fish_model','s1') || 's1';\n" +
        "    if (!fk) return false;\n" +
        "    try {\n" +
        "      var body = { text: text.slice(0, 1800), format: 'mp3', mp3_bitrate: 128 };\n" +
        "      if (fvid) body.reference_id = fvid;\n" +
        "      var headers = { 'Authorization': 'Bearer ' + fk, 'Content-Type': 'application/json', 'model': fmodel };\n" +
        "      var fres = await fetch('https://api.fish.audio/v1/tts', { method:'POST', headers: headers, body: JSON.stringify(body) });\n" +
        "      if (!fres.ok) {\n" +
        "        body.model = fmodel;\n" +
        "        fres = await fetch('https://api.fish.audio/v1/tts', { method:'POST', headers: { 'Authorization':'Bearer '+fk, 'Content-Type':'application/json' }, body: JSON.stringify(body) });\n" +
        "      }\n" +
        "      if (!fres.ok) { console.warn('fish http', fres.status); return false; }\n" +
        "      var fblob = await fres.blob();\n" +
        "      var furl = URL.createObjectURL(fblob);\n" +
        "      await new Promise(function(resolve){\n" +
        "        var audio = window.__criaAudioEl || new Audio();\n" +
        "        window.__criaAudioEl = audio;\n" +
        "        try { audio.pause(); } catch(e){}\n" +
        "        audio.src = furl; audio.volume = 0.95;\n" +
        "        audio.onended = function(){ try{URL.revokeObjectURL(furl);}catch(e){} resolve(); };\n" +
        "        audio.onerror = function(){ resolve(); };\n" +
        "        audio.play().catch(function(){ resolve(); });\n" +
        "      });\n" +
        "      return true;\n" +
        "    } catch(fe) { console.warn('fish tts', fe); return false; }\n" +
        "  }\n" +
        "  window.CRIA_FISH_SPEAK = criaFishSpeak;\n";
      if (html.indexOf('async function speakText') >= 0) {
        html = html.replace('async function speakText', fishHelper + 'async function speakText');
      } else if (html.indexOf('function ChatView') >= 0) {
        html = html.replace('function ChatView', fishHelper + 'function ChatView');
      }
      html = html.replace(
        /async function speakText\(text(?:, opts)?\) \{\n    if \(!text\) return;/
        ,
        'async function speakText(text, opts) {\n    if (!text) return;\n    try { if (typeof criaFishSpeak === "function") { var _okF = await criaFishSpeak(text); if (_okF) return; } } catch(_fe){}'
      );
    }

    if (html.indexOf('setFishKey') < 0) {
      html = html.replace(
        'const [elevenKey, setElevenKey] = useState(() => loadLocal("cria_eleven_key", ""));',
        'const [elevenKey, setElevenKey] = useState(() => loadLocal("cria_eleven_key", ""));\n' +
        '  const [fishKey, setFishKey] = useState(function(){ return loadLocal("cria_fish_key", ""); });\n' +
        '  const [fishVoiceId, setFishVoiceId] = useState(function(){ return loadLocal("cria_fish_voice", ""); });\n' +
        '  const [fishModel, setFishModel] = useState(function(){ return loadLocal("cria_fish_model", "s1"); });\n' +
        '  useEffect(function(){ saveLocal("cria_fish_key", fishKey); }, [fishKey]);\n' +
        '  useEffect(function(){ saveLocal("cria_fish_voice", fishVoiceId); }, [fishVoiceId]);\n' +
        '  useEffect(function(){ saveLocal("cria_fish_model", fishModel); }, [fishModel]);'
      );
    }

    if (html.indexOf('cria_fish_key_input') < 0 && html.indexOf('elevenlabs.io') >= 0) {
      html = html.replace(
        '<p style={styles.keyHint}>elevenlabs.io',
        '<p style={styles.keyHint}>elevenlabs.io → API Key</p>\n' +
        '            <label style={styles.keyLabel}>Fish Audio API Key<input id="cria_fish_key_input" style={styles.keyInput} type="password" value={fishKey} onChange={function(e){ setFishKey(e.target.value); }} placeholder="API key" /></label>\n' +
        '            <label style={styles.keyLabel}>Fish Voice ID<input style={styles.keyInput} value={fishVoiceId} onChange={function(e){ setFishVoiceId(e.target.value); }} placeholder="reference_id" /></label>\n' +
        '            <label style={styles.keyLabel}>Fish Model<input style={styles.keyInput} value={fishModel} onChange={function(e){ setFishModel(e.target.value); }} placeholder="s1" /></label>\n' +
        '            <p style={styles.keyHint}>Se Fish falhar (CORS), usa ElevenLabs ou voz do navegador. elevenlabs.io'
      );
    }
  } catch (e) {
    console.warn('CRIA_PATCH_FISH_NOTIFY error', e);
  }
  return html;
};
