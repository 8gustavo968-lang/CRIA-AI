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
      '    // Só a Maria do modo Conversar; sem voz antiga em nenhum fallback.\n' +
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
