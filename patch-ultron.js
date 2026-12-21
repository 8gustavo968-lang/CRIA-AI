/*
 * Cria — Interface HUD (orbe neural + anéis)
 * Patch no mesmo padrão dos outros patch-*.js da CRIA-AI:
 *   window.CRIA_PATCH_ULTRON(html) -> html com a camada HUD injetada.
 *
 * Visual original, feito para as cores atuais da Cria (#0a0a0c / #e63946),
 * inspirado na ideia de orbe/HUD do OpenUltron. Nenhum código do OpenUltron
 * foi copiado ou executado aqui. A voz continua sendo a que o site já tem.
 *
 * Estados: idle | listening | thinking | speaking
 *   window.CRIA_ULTRON.setState("listening")
 * Sem chamada manual, ele tenta detectar pelo texto da tela
 * (ouvindo / pensando / falando) e pela energia de voz existente
 * (window.__criaJarvisEnergy), sem bloquear cliques no app.
 */
window.CRIA_PATCH_ULTRON = function (html) {
  try {
    if (typeof html !== "string") return html;
    if (html.indexOf("CRIA_ULTRON_HUD_V1") >= 0) return html;

    var inject = [
      "<!-- CRIA_ULTRON_HUD_V1 -->",
      "<style>",
      "#cria-ultron-hud{position:fixed;inset:0;z-index:60;pointer-events:none;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 42%,rgba(42,10,16,.55),rgba(10,10,12,0) 62%)}",
      "#cria-ultron-hud[hidden]{display:none}",
      "#cria-ultron-orb{width:min(72vmin,520px);height:min(72vmin,520px);opacity:.96}",
      "#cria-ultron-status{position:absolute;left:50%;bottom:9%;transform:translateX(-50%);font:600 11px Inter,system-ui,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#ff6b6b;text-shadow:0 0 14px rgba(230,57,70,.65);white-space:nowrap}",
      "#cria-ultron-toggle{position:fixed;right:12px;bottom:12px;z-index:61;pointer-events:auto;border:1px solid rgba(230,57,70,.45);background:rgba(10,10,12,.78);color:#f2f2f4;border-radius:999px;padding:8px 13px;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(12px)}",
      "#cria-ultron-toggle:hover{color:#ff6b6b}",
      "</style>",
      "<div id=\"cria-ultron-hud\" aria-hidden=\"true\">",
      "  <canvas id=\"cria-ultron-orb\" width=\"1040\" height=\"1040\"></canvas>",
      "  <div id=\"cria-ultron-status\">Cria · repouso</div>",
      "</div>",
      "<button id=\"cria-ultron-toggle\" type=\"button\" title=\"Mostrar ou esconder a interface HUD\">HUD</button>",
      "<script>",
      "(function(){",
      "  if(window.__CRIA_ULTRON__)return;window.__CRIA_ULTRON__=true;",
      "  var hud=document.getElementById('cria-ultron-hud');",
      "  var canvas=document.getElementById('cria-ultron-orb');",
      "  var status=document.getElementById('cria-ultron-status');",
      "  var toggle=document.getElementById('cria-ultron-toggle');",
      "  if(!hud||!canvas)return;",
      "  try{if(localStorage.getItem('cria_ultron_hud')==='off')hud.hidden=true;}catch(e){}",
      "  toggle.addEventListener('click',function(){hud.hidden=!hud.hidden;try{localStorage.setItem('cria_ultron_hud',hud.hidden?'off':'on');}catch(e){}});",
      "  var ctx=canvas.getContext('2d');",
      "  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;",
      "  var states={idle:{label:'repouso',speed:.45,energy:.12,color:[230,57,70]},listening:{label:'ouvindo',speed:1.25,energy:.55,color:[255,107,107]},thinking:{label:'pensando',speed:2.1,energy:.75,color:[255,140,90]},speaking:{label:'falando',speed:1.05,energy:1,color:[255,80,90]}};",
      "  var current='idle',manualUntil=0,t=0,points=[],rings=[];",
      "  for(var i=0;i<240;i++){var y=1-(i/239)*2,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.399963;points.push({x:Math.cos(a)*r,y:y,z:Math.sin(a)*r,s:.7+Math.random()*1.5});}",
      "  for(var j=0;j<4;j++)rings.push({r:.58+j*.13,speed:(j%2?-1:1)*(.08+j*.035),phase:j*1.7});",
      "  function setState(name,manual){if(!states[name])return;current=name;if(manual)manualUntil=Date.now()+4000;if(status)status.textContent='Cria · '+states[name].label;}",
      "  window.CRIA_ULTRON={setState:function(name){setState(name,true);},getState:function(){return current;},show:function(){hud.hidden=false;},hide:function(){hud.hidden=true;}};",
      "  function detect(){",
      "    if(Date.now()<manualUntil)return;",
      "    var energy=(typeof window.__criaJarvisEnergy==='number')?window.__criaJarvisEnergy:0;",
      "    if(energy>.18){setState('speaking');return;}",
      "    var text=(document.body&&document.body.innerText||'').toLowerCase();",
      "    if(/ouvindo|escutando|listening/.test(text))setState('listening');",
      "    else if(/pensando|gerando|thinking|carregando/.test(text))setState('thinking');",
      "    else if(/falando|speaking/.test(text))setState('speaking');",
      "    else if(current!=='idle')setState('idle');",
      "  }",
      "  setInterval(detect,700);",
      "  function rgba(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}",
      "  function draw(){",
      "    if(!hud.hidden){",
      "      var s=states[current],w=canvas.width,cx=w/2,cy=w/2,base=w*.31;",
      "      t+=reduced?0:.016*s.speed;",
      "      var voiceEnergy=(typeof window.__criaJarvisEnergy==='number')?Math.min(1,window.__criaJarvisEnergy):0;",
      "      var energy=Math.max(s.energy*(current==='speaking'?.55:.85),voiceEnergy);",
      "      var pulse=1+.035*Math.sin(t*2.2)+energy*.045*Math.sin(t*5.3);",
      "      ctx.clearRect(0,0,w,w);",
      "      var glow=ctx.createRadialGradient(cx,cy,base*.1,cx,cy,base*1.65);",
      "      glow.addColorStop(0,rgba(s.color,.32));glow.addColorStop(.45,rgba(s.color,.11));glow.addColorStop(1,'rgba(0,0,0,0)');",
      "      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,base*1.65,0,Math.PI*2);ctx.fill();",
      "      rings.forEach(function(ring,idx){ctx.save();ctx.translate(cx,cy);ctx.rotate(t*ring.speed+ring.phase);ctx.strokeStyle=rgba(s.color,.2+energy*.28);ctx.lineWidth=idx===0?3:1.6;ctx.setLineDash([base*.65,base*.22,base*.12,base*.3]);ctx.beginPath();ctx.arc(0,0,base*ring.r*pulse,0,Math.PI*2);ctx.stroke();ctx.restore();});",
      "      ctx.setLineDash([]);",
      "      var rotY=t*.55,rotX=.42+.12*Math.sin(t*.7),cosY=Math.cos(rotY),sinY=Math.sin(rotY),cosX=Math.cos(rotX),sinX=Math.sin(rotX);",
      "      var projected=points.map(function(p){var x=p.x*cosY-p.z*sinY,z=p.x*sinY+p.z*cosY,y=p.y*cosX-z*sinX;z=p.y*sinX+z*cosX;var scale=pulse*(1+z*.12);return{x:cx+x*base*.52*scale,y:cy+y*base*.52*scale,z:z,s:p.s};}).sort(function(a,b){return a.z-b.z;});",
      "      projected.forEach(function(p){ctx.fillStyle=rgba(s.color,.18+Math.max(0,p.z)*.72);ctx.beginPath();ctx.arc(p.x,p.y,p.s*(1+energy*.7),0,Math.PI*2);ctx.fill();});",
      "      var core=ctx.createRadialGradient(cx-base*.12,cy-base*.14,4,cx,cy,base*.34*pulse);",
      "      core.addColorStop(0,'rgba(255,235,235,.96)');core.addColorStop(.22,rgba(s.color,.92));core.addColorStop(.72,'rgba(120,8,24,.72)');core.addColorStop(1,'rgba(40,0,8,0)');",
      "      ctx.fillStyle=core;ctx.beginPath();ctx.arc(cx,cy,base*.34*pulse,0,Math.PI*2);ctx.fill();",
      "    }",
      "    if(!reduced)requestAnimationFrame(draw);",
      "  }",
      "  setState('idle');draw();",
      "})();",
      "<\/script>"
    ].join("\n");

    if (html.indexOf("</body>") >= 0) {
      html = html.replace("</body>", inject + "\n</body>");
    } else {
      html += inject;
    }
  } catch (e) {
    console.warn("CRIA_PATCH_ULTRON error", e);
  }
  return html;
};
