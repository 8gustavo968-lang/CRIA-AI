window.CRIA_PATCH_WEB = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_WEB_SEARCH_V[0-9]+\s*\*\//g, '/* CRIA_WEB_OLD */');
    var helpers = `
  /* CRIA_WEB_SEARCH_V150 */
  async function criaWebSearch(query){
    query=String(query||'').trim(); if(!query)return '';
    var low=query.toLowerCase(), lines=[], enc=encodeURIComponent(query);
    var anime=/anime|temporada|epis[oó]dio|mang[aá]|shonen|lan[cç]amento|novo/i.test(low);
    var explicitYear=(query.match(/\b(20\d{2})\b/)||[])[1];
    if(anime){
      var title=query.replace(/\b(pesquisa|pesquisar|busca|buscar|anime|novo|lançamento|lan[cç]amento|atual|recente|mais recente|temporada|de|do|da|sobre|pra mim)\b/gi,' ').replace(/\b20\d{2}\b/g,' ').replace(/\s+/g,' ').trim();
      var url=title.length>2
        ? 'https://api.jikan.moe/v4/anime?q='+encodeURIComponent(title)+'&limit=12&order_by=start_date&sort=desc'
        : 'https://api.jikan.moe/v4/seasons/now?limit=20';
      try{
        var r=await fetch(url); if(!r.ok)throw new Error('Jikan '+r.status);
        var j=await r.json(), data=j.data||[];
        if(title.length>2 && !explicitYear) data=data.filter(function(x){return !!(x.aired&&x.aired.from&&x.aired.from.slice(0,4)>='2025');});
        if(explicitYear) data=data.filter(function(x){return x.aired&&x.aired.from&&x.aired.from.slice(0,4)===explicitYear;});
        data=data.slice(0,8);
        for(var k=0;k<data.length;k++){
          var x=data[k], date=(x.aired&&x.aired.from?x.aired.from.slice(0,10):'data não informada');
          lines.push('- '+(x.title||x.title_english||'Anime')+' | estreia: '+date+' | '+(x.type||'')+' | '+(x.url||''));
        }
        if(!lines.length) lines.push('Não encontrei resultados recentes para esse título. Vou evitar misturar obras antigas sem avisar.');
        lines.unshift('Catálogo consultado: AniList/Jikan via MyAnimeList. Prioridade: lançamentos de 2025–2026; ano solicitado: '+(explicitYear||'mais recentes disponíveis')+'.');
      }catch(e){lines.push('A busca de anime atual falhou temporariamente ('+String(e.message||e)+'). Não vou inventar datas.');}
      lines.push('Calendário atualizado: https://anilist.co/search/anime?search='+enc);
      lines.push('MyAnimeList: https://myanimelist.net/anime.php?q='+enc+'&cat=anime');
      return lines.join('\n');
    }
    try{
      var ddg=await fetch('https://api.duckduckgo.com/?q='+enc+'&format=json&no_html=1&skip_disambig=1');
      var dj=await ddg.json();
      if(dj.AbstractText)lines.push('- '+dj.AbstractText+(dj.AbstractURL?' '+dj.AbstractURL:''));
      var rel=dj.RelatedTopics||[];
      for(var n=0;n<rel.length&&lines.length<7;n++){var z=rel[n];if(z.Text&&z.FirstURL)lines.push('- '+z.Text.slice(0,180)+' '+z.FirstURL);}
    }catch(e){}
    try{
      var wiki=await fetch('https://pt.wikipedia.org/w/api.php?action=opensearch&search='+enc+'&limit=5&namespace=0&format=json&origin=*');
      var wj=await wiki.json(), titles=wj[1]||[], desc=wj[2]||[], urls=wj[3]||[];
      for(var q=0;q<titles.length;q++)lines.push('- '+titles[q]+(desc[q]?': '+desc[q]:'')+(urls[q]?' '+urls[q]:''));
    }catch(e){}
    if(!lines.length)lines.push('Não consegui obter resultados verificáveis agora. Pesquisa direta: https://www.google.com/search?q='+enc);
    return lines.slice(0,10).join('\n');
  }
  function criaIsSearchIntent(text){
    var t=String(text||'').trim(); if(!t)return null;
    var m=t.match(/^(?:busca\s+cria|\/busca|pesquis(?:a|ar)|procura(?:r)?|busca(?:r)?|consulta(?:r)?|investiga(?:r)?|search)\s*[:,-]?\s*(.*)$/i);
    if(m){var q=m[1].trim();return q||null;}
    if(/\b(pesquisa pra mim|pesquisa isso|pesquisa sobre|dá uma pesquisada|da uma pesquisada|faz uma pesquisa|quero saber mais|descobre pra mim|confere pra mim)\b/i.test(t))
      return t.replace(/\b(pesquisa pra mim|pesquisa isso|pesquisa sobre|dá uma pesquisada|da uma pesquisada|faz uma pesquisa|quero saber mais|descobre pra mim|confere pra mim)\b/ig,' ').trim()||t;
    if(/\b(anime|filme|s[eé]rie|not[ií]cia|pre[cç]o|clima|lançamento|lan[cç]amento|hoje|agora|atualmente|mais recente|últimas notícias|ultimas noticias)\b/i.test(t)&&t.length<220)return t;
    return null;
  }
  function criaIsSexyIntent(text){return /xxx|porn|porno|safad|putaria|foder|fode|chupar|buceta|pau|gozar|sexo|boquete|anal|gozada/i.test(String(text||''));}
  function criaSexyLinks(text){var tag='sex',low=String(text||'').toLowerCase();if(/funk|twerk|rebol/.test(low))tag='funk+twerk';else if(/boquete|chupar|oral/.test(low))tag='blowjob';else if(/anal/.test(low))tag='anal';else if(/cavalgar|sentar/.test(low))tag='cowgirl';else if(/gozar|gozada/.test(low))tag='cumshot';return 'https://www.pornhub.com/video/search?search='+tag+'\nhttps://www.xvideos.com/?k='+tag+'\nhttps://www.xnxx.com/search/'+tag;}
`;
    if(html.indexOf('async function sendMessage')>=0&&html.indexOf('CRIA_WEB_SEARCH_V151')<0)html=html.replace('async function sendMessage',helpers+'async function sendMessage');
  }catch(e){console.warn('CRIA_PATCH_WEB error',e);}
  return html;
};