/*
 * Cria — Interface HUD estilo Ultron, integrada ao modo Inteligente.
 *
 * Transforma o anel do JarvisPanel num orbe neural animado em camadas:
 * esfera de pontos com conexões, anéis ondulantes, arcos girando em
 * velocidades diferentes, marcações de HUD, barras de energia ao redor,
 * ondas de choque, cometas orbitais, estrelas cintilantes e cantos de HUD
 * pulsando. Tudo reage ao estado (ouvindo/pensando/falando) e à energia
 * da voz. O toque no orbe continua ligando/desligando o microfone e a
 * voz continua a mesma.
 *
 * Visual original nas cores da Cria (#0a0a0c / #e63946), inspirado na ideia
 * de orbe/HUD do OpenUltron. Nenhum código do OpenUltron foi copiado ou
 * executado aqui.
 */
window.CRIA_PATCH_ULTRON = function (html) {
  try {
    if (typeof html !== "string") return html;
    if (html.indexOf("CRIA_ULTRON_HUD_V4") >= 0) return html;
    if (html.indexOf("function JarvisPanel") < 0) return html;

    var before = html;

    // 1) Orbe grande e responsivo (antes: canvas fixo de 220px).
    html = html.replace(
      "var size = 220;",
      "var size = Math.floor(Math.min(560, window.innerWidth * 0.78, window.innerHeight * 0.54)); if(size < 240) size = 240; /* CRIA_ULTRON_HUD_V4 */"
    );
    html = html.replace(
      "width:'min(220px, 64vw)', height:'min(220px, 64vw)'",
      "width:'min(78vw, 54vh, 560px)', height:'min(78vw, 54vh, 560px)'"
    );

    // 2) Anéis e partículas proporcionais ao novo tamanho.
    html = html.replace(
      "st.rings.push({ r: 38 + j*18,",
      "st.rings.push({ r: size * (0.18 + j * 0.065),"
    );
    html = html.replace(
      "st.particles.push({ a: Math.random()*Math.PI*2, r: 50+Math.random()*70,",
      "st.particles.push({ a: Math.random()*Math.PI*2, r: size*(0.22+Math.random()*0.22),"
    );
    html = html.replace(
      "pt.r=50+Math.random()*75;",
      "pt.r=size*(0.22+Math.random()*0.22);"
    );

    // 3) Brilho de fundo e núcleo proporcionais.
    html = html.replace(
      "ctx.createRadialGradient(cx,cy,20,cx,cy,110)",
      "ctx.createRadialGradient(cx,cy,size*0.06,cx,cy,size*0.5)"
    );
    html = html.replace(
      "ctx.arc(cx,cy,110,0,Math.PI*2); ctx.fill();",
      "ctx.arc(cx,cy,size*0.5,0,Math.PI*2); ctx.fill();"
    );
    html = html.replace(
      "ctx.createRadialGradient(cx,cy,0,cx,cy,28*corePulse)",
      "ctx.createRadialGradient(cx,cy,0,cx,cy,size*0.15*corePulse)"
    );
    html = html.replace(
      "ctx.arc(cx,cy,28*corePulse,0,Math.PI*2); ctx.fill();",
      "ctx.arc(cx,cy,size*0.15*corePulse,0,Math.PI*2); ctx.fill();"
    );

    // 4) Fundo mais rico e status/legenda com brilho.
    html = html.replace(
      "background:'radial-gradient(ellipse at 50% 45%, #1a0508 0%, #000 70%)'",
      "background:'radial-gradient(ellipse at 50% 40%, #2b0710 0%, #12040a 42%, #050507 72%, #000 100%)'"
    );
    html = html.replace(
      "fontSize:11, letterSpacing:3,",
      "fontSize:12, letterSpacing:6,"
    );
    html = html.replace(
      "color:'#ff6b6b', fontSize:15,",
      "color:'#ff8a8a', fontSize:15, textShadow:'0 0 18px rgba(230,57,70,.55)',"
    );

    // 5) Cantos de HUD pulsando ao redor do orbe.
    if (html.indexOf("cria-hud-corner") < 0 && html.indexOf("</head>") >= 0) {
      var hudStyle = "<style>" +
        ".cria-hud-corner{position:absolute;width:36px;height:36px;border:0 solid rgba(255,107,107,.8);pointer-events:none;z-index:2;animation:criaHudPulse 2.6s ease-in-out infinite;filter:drop-shadow(0 0 6px rgba(230,57,70,.8))}" +
        ".cria-hud-tl{top:-8px;left:-8px;border-top-width:2px;border-left-width:2px;border-top-left-radius:16px}" +
        ".cria-hud-tr{top:-8px;right:-8px;border-top-width:2px;border-right-width:2px;border-top-right-radius:16px;animation-delay:.65s}" +
        ".cria-hud-br{bottom:-8px;right:-8px;border-bottom-width:2px;border-right-width:2px;border-bottom-right-radius:16px;animation-delay:1.3s}" +
        ".cria-hud-bl{bottom:-8px;left:-8px;border-bottom-width:2px;border-left-width:2px;border-bottom-left-radius:16px;animation-delay:1.95s}" +
        "@keyframes criaHudPulse{0%,100%{opacity:.3}50%{opacity:1}}" +
        "</style>";
      html = html.replace("</head>", hudStyle + "</head>");
    }
    html = html.replace(
      "<canvas ref={canvasRef}",
      "<span className=\"cria-hud-corner cria-hud-tl\" /><span className=\"cria-hud-corner cria-hud-tr\" /><span className=\"cria-hud-corner cria-hud-br\" /><span className=\"cria-hud-corner cria-hud-bl\" /><canvas ref={canvasRef}"
    );

    // 6) Camadas animadas do orbe, desenhadas antes das partículas orbitais.
    var sphere = [
      "      var rgba2=function(a){return 'rgba('+col[0]+','+col[1]+','+col[2]+','+a+')';};",
      "      var act=(status==='idle'?0.35:status==='listening'?0.75:status==='thinking'?1:0.9);",
      // estrelas cintilantes
      "      for(var q=0;q<70;q++){var sa=q*2.399963+1.3,sr=size*0.49*Math.sqrt(((q*37)%70)/70),tw=0.25+0.75*Math.abs(Math.sin(st.t*1.7+q*1.31));ctx.beginPath();ctx.arc(cx+Math.cos(sa)*sr,cy+Math.sin(sa)*sr,0.8+(q%3)*0.5,0,Math.PI*2);ctx.fillStyle=rgba2(0.10+0.30*tw*act);ctx.fill();}",
      // ondas de choque expandindo
      "      for(var wv=0;wv<3;wv++){var ph=((st.t*0.32)+(wv/3))%1;ctx.beginPath();ctx.arc(cx,cy,size*(0.30+0.19*ph),0,Math.PI*2);ctx.strokeStyle=rgba2((1-ph)*(0.16+energy*0.30)*act);ctx.lineWidth=1.6;ctx.stroke();}",
      // marcações (ticks) de HUD girando devagar
      "      ctx.save();ctx.translate(cx,cy);ctx.rotate(st.t*0.10);",
      "      for(var tk=0;tk<72;tk++){var ta=tk/72*Math.PI*2,long=tk%6===0,r1=size*(long?0.452:0.466),r2=size*0.484;ctx.beginPath();ctx.moveTo(Math.cos(ta)*r1,Math.sin(ta)*r1);ctx.lineTo(Math.cos(ta)*r2,Math.sin(ta)*r2);ctx.strokeStyle=rgba2(long?0.55:0.22);ctx.lineWidth=long?2:1;ctx.stroke();}",
      "      ctx.restore();",
      // arcos girando em velocidades e sentidos diferentes
      "      var arcs=[{r:0.462,sp:0.55,len:1.25,w:3.2},{r:0.428,sp:-0.85,len:2.05,w:2.2},{r:0.394,sp:1.25,len:0.85,w:2.6}];",
      "      for(var ar=0;ar<arcs.length;ar++){var A=arcs[ar],a0=st.t*A.sp+ar*2.1;ctx.beginPath();ctx.arc(cx,cy,size*A.r,a0,a0+A.len);ctx.strokeStyle=rgba2(0.35+0.45*act);ctx.lineWidth=A.w;ctx.lineCap='round';ctx.shadowColor=rgba2(0.9);ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0;}",
      // barras de energia ao redor (reagem à voz/estado)
      "      for(var b=0;b<64;b++){var ba=b/64*Math.PI*2+st.t*0.22,bl=size*(0.012+0.055*Math.abs(Math.sin(b*1.7+st.t*4.2))*(0.30+energy+act*0.45)),br=size*0.362;ctx.beginPath();ctx.moveTo(cx+Math.cos(ba)*br,cy+Math.sin(ba)*br);ctx.lineTo(cx+Math.cos(ba)*(br+bl),cy+Math.sin(ba)*(br+bl));ctx.strokeStyle=rgba2(0.28+0.55*act);ctx.lineWidth=2;ctx.lineCap='round';ctx.stroke();}",
      // varredura (sweep) girando
      "      ctx.beginPath();ctx.arc(cx,cy,size*0.315,st.t*1.9,st.t*1.9+0.9);ctx.strokeStyle=rgba2(0.10+0.10*act);ctx.lineWidth=size*0.055;ctx.stroke();",
      // esfera neural com conexões
      "      var orbR=size*0.30*(0.96+0.04*Math.sin(st.t*2.2)+(status==='speaking'?energy*0.10:0));",
      "      var rotY=st.t*0.55,rotX=0.42+0.12*Math.sin(st.t*0.7);",
      "      var cosY=Math.cos(rotY),sinY=Math.sin(rotY),cosX=Math.cos(rotX),sinX=Math.sin(rotX);",
      "      var pts=[];",
      "      for(var s=0;s<240;s++){",
      "        var yy=1-(s/239)*2,rr2=Math.sqrt(Math.max(0,1-yy*yy)),aa=s*2.399963;",
      "        var px0=Math.cos(aa)*rr2,pz0=Math.sin(aa)*rr2;",
      "        var x1=px0*cosY-pz0*sinY,z1=px0*sinY+pz0*cosY;",
      "        var y1=yy*cosX-z1*sinX,z2=yy*sinX+z1*cosX;",
      "        var sc=1+z2*0.12;",
      "        pts.push({x:cx+x1*orbR*sc,y:cy+y1*orbR*sc,z:z2});",
      "      }",
      "      ctx.lineWidth=0.7;",
      "      for(var c2=0;c2<240;c2+=3){var pA=pts[c2],pB=pts[(c2+17)%240];ctx.beginPath();ctx.moveTo(pA.x,pA.y);ctx.lineTo(pB.x,pB.y);ctx.strokeStyle=rgba2(0.04+0.13*Math.max(0,(pA.z+pB.z)/2)*act);ctx.stroke();}",
      "      for(var s2=0;s2<240;s2++){var pp=pts[s2];ctx.beginPath();ctx.arc(pp.x,pp.y,(0.7+(s2%5)*0.35)*(1+energy*0.7),0,Math.PI*2);ctx.fillStyle=rgba2(0.16+Math.max(0,pp.z)*0.74);ctx.fill();}",
      // cometas orbitais com rastro
      "      for(var cm=0;cm<6;cm++){var ca=st.t*(0.55+cm*0.14)*(cm%2?-1:1)+cm*1.047,cr=size*(0.40+(cm%3)*0.028);ctx.beginPath();ctx.arc(cx,cy,cr,ca-0.55*(cm%2?-1:1),ca);ctx.strokeStyle=rgba2(0.30*act);ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(cx+Math.cos(ca)*cr,cy+Math.sin(ca)*cr,2.4,0,Math.PI*2);ctx.fillStyle=rgba2(0.95);ctx.shadowColor=rgba2(1);ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;}"
    ].join("\n");
    html = html.replace(
      "      for(var p=0;p<st.particles.length;p++){",
      sphere + "\n      for(var p=0;p<st.particles.length;p++){"
    );

    // 7) Texto combinando com o orbe.
    html = html.replace(
      "toque no anel ou digite",
      "toque no orbe ou digite"
    );

    if (html === before) return before;
  } catch (e) {
    console.warn("CRIA_PATCH_ULTRON error", e);
  }
  return html;
};
