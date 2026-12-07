window.CRIA_PATCH_WEB = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_WEB_SEARCH_V[0-9]+\s*\*\//g, '/* CRIA_WEB_OLD */');

    var helpers =
      "  /* CRIA_WEB_SEARCH_V149 */\n" +
      "  async function criaWebSearch(query){\n" +
      "    query = String(query || '').trim();\n" +
      "    if (!query) return '';\n" +
      "    var lines = [];\n" +
      "    var qLow = query.toLowerCase();\n" +
      "    try {\n" +
      "      var ddg = await fetch('https://api.duckduckgo.com/?q=' + encodeURIComponent(query) + '&format=json&no_html=1&skip_disambig=1');\n" +
      "      var dj = await ddg.json();\n" +
      "      if (dj.AbstractText) lines.push('- ' + dj.AbstractText + (dj.AbstractURL ? ' ' + dj.AbstractURL : ''));\n" +
      "      if (dj.Heading && dj.AbstractURL) lines.push('- ' + dj.Heading + ': ' + dj.AbstractURL);\n" +
      "      var related = dj.RelatedTopics || [];\n" +
      "      for (var i = 0; i < related.length && lines.length < 8; i++) {\n" +
      "        var rt = related[i];\n" +
      "        if (rt.Text && rt.FirstURL) lines.push('- ' + rt.Text.slice(0, 140) + ' ' + rt.FirstURL);\n" +
      "        if (rt.Topics) {\n" +
      "          for (var j = 0; j < rt.Topics.length && lines.length < 8; j++) {\n" +
      "            var t = rt.Topics[j];\n" +
      "            if (t.Text && t.FirstURL) lines.push('- ' + t.Text.slice(0, 140) + ' ' + t.FirstURL);\n" +
      "          }\n" +
      "        }\n" +
      "      }\n" +
      "    } catch (e) {}\n" +
      "    try {\n" +
      "      var wiki = 'https://pt.wikipedia.org/w/api.php?action=opensearch&search=' + encodeURIComponent(query) + '&limit=5&namespace=0&format=json&origin=*';\n" +
      "      var wr = await fetch(wiki);\n" +
      "      var wj = await wr.json();\n" +
      "      var titles = wj[1] || []; var descs = wj[2] || []; var urls = wj[3] || [];\n" +
      "      for (var k = 0; k < titles.length; k++) lines.push('- ' + titles[k] + (descs[k] ? ': ' + descs[k] : '') + (urls[k] ? ' ' + urls[k] : ''));\n" +
      "    } catch (e) {}\n" +
      "    var qEnc = encodeURIComponent(query);\n" +
      "    if (/anime|temporada|epis[oó]dio|shonen|manga|lan[cç]amento/i.test(qLow)) {\n" +
      "      lines.push('- AniList: https://anilist.co/search/anime?search=' + qEnc);\n" +
      "      lines.push('- MyAnimeList: https://myanimelist.net/anime.php?q=' + qEnc + '&cat=anime');\n" +
      "      lines.push('- Crunchyroll: https://www.crunchyroll.com/search?q=' + qEnc);\n" +
      "      lines.push('- Google anime: https://www.google.com/search?q=' + encodeURIComponent(query + ' anime'));\n" +
      "    }\n" +
      "    if (/filme|s[eé]rie|netflix|cinema/i.test(qLow)) {\n" +
      "      lines.push('- IMDb: https://www.imdb.com/find?q=' + qEnc);\n" +
      "      lines.push('- Letterboxd: https://letterboxd.com/search/' + qEnc);\n" +
      "    }\n" +
      "    if (/m[uú]sica|spotify|letra|album/i.test(qLow)) {\n" +
      "      lines.push('- Spotify: https://open.spotify.com/search/' + qEnc);\n" +
      "      lines.push('- YouTube Music: https://music.youtube.com/search?q=' + qEnc);\n" +
      "    }\n" +
      "    if (!lines.length) {\n" +
      "      lines.push('- Google: https://www.google.com/search?q=' + qEnc);\n" +
      "      lines.push('- DuckDuckGo: https://duckduckgo.com/?q=' + qEnc);\n" +
      "    } else {\n" +
      "      lines.push('- Mais: https://duckduckgo.com/?q=' + qEnc);\n" +
      "    }\n" +
      "    var seen = {}; var out = [];\n" +
      "    for (var x = 0; x < lines.length; x++) { if (!seen[lines[x]]) { seen[lines[x]] = 1; out.push(lines[x]); } }\n" +
      "    return out.slice(0, 10).join('\\n');\n" +
      "  }\n" +
      "  function criaIsSearchIntent(text){\n" +
      "    var t = String(text || '').trim();\n" +
      "    var m = t.match(/^(?:busca\\s+cria|\\/busca|pesquisar?|search)\\s*[:\\-]?\\s*(.+)$/i);\n" +
      "    if (m) return m[1].trim();\n" +
      "    if (/\\b(pesquisa|pesquisar|busca|buscar|procura|procurar|me\\s+acha|link\\s+d[eo]|site\\s+d[eo]|onde\\s+(assisto|vejo)|anime\\s+novo|lan[cç]amento)\\b/i.test(t))\n" +
      "      return t.replace(/^(me\\s+)?(pesquisa|pesquisar|busca|buscar|procura|procurar|acha)\\s+(pra\\s+mim\\s+|sobre\\s+|por\\s+)?/i, '').trim() || t;\n" +
      "    if (/\\b(anime|filme|s[eé]rie|not[ií]cia|pre[cç]o|clima)\\b/i.test(t) && t.length < 160) return t;\n" +
      "    return null;\n" +
      "  }\n" +
      "  function criaIsSexyIntent(text){\n" +
      "    return /xxx|porn|porno|safad|putaria|foder|fode|chupar|buceta|pau|gozar|sexo|boquete|anal|gozada/i.test(String(text||''));\n" +
      "  }\n" +
      "  function criaSexyLinks(text){\n" +
      "    var low = String(text||'').toLowerCase();\n" +
      "    var tag = 'sex';\n" +
      "    if (/funk|twerk|rebol/.test(low)) tag = 'funk+twerk';\n" +
      "    else if (/boquete|chupar|oral/.test(low)) tag = 'blowjob';\n" +
      "    else if (/anal/.test(low)) tag = 'anal';\n" +
      "    else if (/cavalgar|sentar/.test(low)) tag = 'cowgirl';\n" +
      "    else if (/gozar|gozada/.test(low)) tag = 'cumshot';\n" +
      "    return 'https://www.pornhub.com/video/search?search=' + tag + '\\n' +\n" +
      "      'https://www.xvideos.com/?k=' + tag + '\\n' +\n" +
      "      'https://www.xnxx.com/search/' + tag;\n" +
      "  }\n";

    if (html.indexOf('async function sendMessage') >= 0 && html.indexOf('CRIA_WEB_SEARCH_V149') < 0) {
      html = html.replace('async function sendMessage', helpers + 'async function sendMessage');
    }
  } catch (e) {
    console.warn('CRIA_PATCH_WEB error', e);
  }
  return html;
};
