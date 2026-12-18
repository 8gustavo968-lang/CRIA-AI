window.CRIA_PATCH_WEB = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_WEB_SEARCH_V[0-9]+\s*\*\//g, '/* CRIA_WEB_OLD */');
    var helpers = `
  /* CRIA_WEB_SEARCH_V152 */
  async function criaWebSearch(query){
    query=String(query||'').trim(); if(!query)return '';
    var low=query.toLowerCase(), lines=[], enc=encodeURIComponent(query);
    var anime=/anime|temporada|epis[oó]dio|mang[aá]|shonen|lan[cç]amento/i.test(low);
    var explicitYear=(query.match(/\\b(20\\d{2})\\b/)||[])[1];
    if(anime){
      var generic=/\\b(lan[cç]amento(s)?|temporada(s)?|estreia(s)?|novidade(s)?|recente(s)?|novo(s)?|nova(s)?|atual(is)?|que saiu|que estreou|deste ano|do ano|mais novo(s)?|mais recente(s)?)\\b/i.test(low);
      var cleaned=query
        .replace(/^\\s*(?:pesquisa(?:r)?|busca(?:r)?|procura(?:r)?|consulta(?:r)?|me fala sobre|quero saber sobre)\\s*/i,'')
        .replace(/\\b(?:quais? são os?|me mostra|me mostre|lista de|lista|os|as|um|uma|de|do|da|dos|das|que|saiu|saíram|estreou|estrearam|está|estao|estão|em lançamento|lançamento|lançamentos|anime|animes|novo|novos|nova|novas|recente|recentes|atual|atuais|mais recente|mais novos|mais novo|temporada|temporadas|episódio|episódios|pra mim|para mim|agora|atualmente|hoje|mais|saindo|dessa temporada)\\b/gi,' ')
        .replace(/\\b20\\d{2}\\b/g,' ')
        .replace(/[?!.,:;]+/g,' ')
        .replace(/\\s+/g,' ').trim();
      var title=(generic||cleaned.length<2)?'':cleaned;
      var data=[], seen={};
      async function getList(path){
        try{
          var rr=await fetch('https://api.jikan.moe/v4/'+path);
          if(!rr.ok)throw new Error('Jikan HTTP '+rr.status);
          var jj=await rr.json();return jj.data||[];
        }catch(ex){return [];}
      }
      function addItems(items){
        for(var i=0;i<items.length;i++){
          var a=items[i], id=String(a.mal_id||a.url||a.title||'');
          if(!id||seen[id])continue;seen[id]=1;data.push(a);
        }
      }
      if(title.length>1){
        data=await getList('anime?q='+encodeURIComponent(title)+'&limit=25&order_by=start_date&sort=desc');
        if(explicitYear)data=data.filter(function(a){return a.aired&&a.aired.from&&a.aired.from.slice(0,4)===explicitYear;});
        else if(/\\b(novo|novos|nova|novas|recente|recentes|lançamento|lançamentos|estreia|estreias)\\b/i.test(low)){
          var minYear=String(new Date().getFullYear()-1);
          data=data.filter(function(a){return a.aired&&a.aired.from&&a.aired.from.slice(0,4)>=minYear;});
        }
      } else {
        var current=await getList('seasons/now?limit=25');
        addItems(current);
        if(data.length<8){var upcoming=await getList('seasons/upcoming?limit=25');addItems(upcoming);}
        if(explicitYear)data=data.filter(function(a){return a.aired&&a.aired.from&&a.aired.from.slice(0,4)===explicitYear;});
      }
      data.sort(function(a,b){
        var da=a.aired&&a.aired.from?new Date(a.aired.from).getTime():0;
        var db=b.aired&&b.aired.from?new Date(b.aired.from).getTime():0;
        return db-da;
      });
      data=data.slice(0,10);
      for(var k=0;k<data.length;k++){
        var x=data[k], date=(x.aired&&x.aired.from?x.aired.from.slice(0,10):'data não informada');
        lines.push('- '+(x.title||x.title_english||'Anime')+' | estreia: '+date+' | '+(x.type||'')+' | '+(x.status||'')+' | '+(x.url||''));
      }
      if(!lines.length)lines.push('Não encontrei resultados confirmados para esse pedido. Não vou substituir por animes antigos nem inventar datas.');
      lines.unshift('Fonte: Jikan API (catálogo MyAnimeList). Consulta: '+(title||'animes em exibição e próximos lançamentos')+'. Prioridade: datas mais recentes; ano solicitado: '+(explicitYear||'não especificado')+'. Confira a data de estreia antes de afirmar que já lançou.');
      lines.push('Calendário de animes: https://anilist.co/search/anime?search='+enc);
      lines.push('MyAnimeList: https://myanimelist.net/anime.php?q='+enc+'&cat=anime');
      return lines.join('\\n');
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
    return lines.slice(0,10).join('\\n');
  }
  function criaIsSearchIntent(text){
    var t=String(text||'').trim(); if(!t)return null;
    var m=t.match(/^(?:busca\\s+cria|\\/busca|pesquis(?:a|ar)|procura(?:r)?|busca(?:r)?|consulta(?:r)?|investiga(?:r)?|search)\\s*[:,-]?\\s*(.*)$/i);
    if(m){var q=m[1].trim();return q||null;}
    if(/\\b(pesquisa pra mim|pesquisa isso|pesquisa sobre|dá uma pesquisada|da uma pesquisada|faz uma pesquisa|quero saber mais|descobre pra mim|confere pra mim)\\b/i.test(t))
      return t.replace(/\\b(pesquisa pra mim|pesquisa isso|pesquisa sobre|dá uma pesquisada|da uma pesquisada|faz uma pesquisa|quero saber mais|descobre pra mim|confere pra mim)\\b/ig,' ').trim()||t;
    if(/\\b(anime|filme|s[eé]rie|not[ií]cia|pre[cç]o|clima|lançamento|lan[cç]amento|hoje|agora|atualmente|mais recente|últimas notícias|ultimas noticias)\\b/i.test(t)&&t.length<220)return t;
    return null;
  }
  function criaIsSexyIntent(text){return /xxx|porn|porno|safad|putaria|foder|fode|chupar|buceta|pau|gozar|sexo|boquete|anal|gozada/i.test(String(text||''));}
  function criaSexyLinks(text){var tag='sex',low=String(text||'').toLowerCase();if(/funk|twerk|rebol/.test(low))tag='funk+twerk';else if(/boquete|chupar|oral/.test(low))tag='blowjob';else if(/anal/.test(low))tag='anal';else if(/cavalgar|sentar/.test(low))tag='cowgirl';else if(/gozar|gozada/.test(low))tag='cumshot';return 'https://www.pornhub.com/video/search?search='+tag+'\\nhttps://www.xvideos.com/?k='+tag+'\\nhttps://www.xnxx.com/search/'+tag;}
`;
    if(html.indexOf('async function sendMessage')>=0&&html.indexOf('CRIA_WEB_SEARCH_V152')<0)html=html.replace('async function sendMessage',helpers+'async function sendMessage');
  }catch(e){console.warn('CRIA_PATCH_WEB error',e);}
  return html;
};
