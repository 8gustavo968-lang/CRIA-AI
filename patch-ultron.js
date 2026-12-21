/*
 * Cria — Interface HUD estilo Ultron, integrada ao modo Inteligente.
 *
 * V2: em vez de sobrepor um segundo orbe na tela (o modo Inteligente já tinha
 * o anel do JarvisPanel), este patch transforma o próprio anel existente no
 * orbe neural grande: esfera de pontos girando + anéis + núcleo pulsante.
 * O toque no orbe continua ligando/desligando o microfone (toggleLive),
 * a legenda, o campo de texto e toda a voz continuam os mesmos.
 *
 * Visual original nas cores da Cria (#0a0a0c / #e63946), inspirado na ideia
 * de orbe/HUD do OpenUltron. Nenhum código do OpenUltron foi copiado ou
 * executado aqui.
 */
window.CRIA_PATCH_ULTRON = function (html) {
  try {
    if (typeof html !== "string") return html;
    if (html.indexOf("CRIA_ULTRON_HUD_V2") >= 0) return html;
    // Só age se o painel do modo Inteligente estiver presente.
    if (html.indexOf("function JarvisPanel") < 0) return html;

    var before = html;

    // 1) Orbe grande e responsivo (antes: canvas fixo de 220px).
    html = html.replace(
      "var size = 220;",
      "var size = Math.floor(Math.min(520, window.innerWidth * 0.72, window.innerHeight * 0.52)); if(size < 240) size = 240; /* CRIA_ULTRON_HUD_V2 */"
    );
    html = html.replace(
      "width:'min(220px, 64vw)', height:'min(220px, 64vw)'",
      "width:'min(72vw, 52vh, 520px)', height:'min(72vw, 52vh, 520px)'"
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

    // 4) Esfera neural de pontos girando (o orbe), desenhada antes das
    //    partículas orbitais, reagindo ao estado e à energia da voz.
    var sphere = [
      "      var orbR = size * 0.30 * (0.96 + 0.04*Math.sin(st.t*2.2) + (status==='speaking' ? energy*0.10 : 0));",
      "      var rotY = st.t * 0.55, rotX = 0.42 + 0.12*Math.sin(st.t*0.7);",
      "      var cosY = Math.cos(rotY), sinY = Math.sin(rotY), cosX = Math.cos(rotX), sinX = Math.sin(rotX);",
      "      for(var s=0;s<240;s++){",
      "        var yy = 1 - (s/239)*2, rr2 = Math.sqrt(Math.max(0,1-yy*yy)), aa = s*2.399963;",
      "        var px0 = Math.cos(aa)*rr2, pz0 = Math.sin(aa)*rr2;",
      "        var x1 = px0*cosY - pz0*sinY, z1 = px0*sinY + pz0*cosY;",
      "        var y1 = yy*cosX - z1*sinX, z2 = yy*sinX + z1*cosX;",
      "        var sc = 1 + z2*0.12;",
      "        ctx.beginPath();",
      "        ctx.arc(cx + x1*orbR*sc, cy + y1*orbR*sc, (0.7 + (s%5)*0.35) * (1 + energy*0.7), 0, Math.PI*2);",
      "        ctx.fillStyle = 'rgba('+col[0]+','+col[1]+','+col[2]+','+(0.16 + Math.max(0,z2)*0.74)+')';",
      "        ctx.fill();",
      "      }"
    ].join("\n");
    html = html.replace(
      "      for(var p=0;p<st.particles.length;p++){",
      sphere + "\n      for(var p=0;p<st.particles.length;p++){"
    );

    // 5) Texto combinando com o orbe.
    html = html.replace(
      "toque no anel ou digite",
      "toque no orbe ou digite"
    );

    // Se nada casou (painel mudou), não quebra a página: devolve o original.
    if (html === before) return before;
  } catch (e) {
    console.warn("CRIA_PATCH_ULTRON error", e);
  }
  return html;
};
