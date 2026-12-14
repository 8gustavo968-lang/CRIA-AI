/*
  CRIA Time + Notify + Reminders
  - Horário de Brasília (bom dia / boa tarde / boa noite)
  - Notificações proativas
  - Lembretes
*/
window.CRIA_PATCH_TIME_NOTIFY = function(html) {
  try {
    if (html.indexOf('CRIA_TIME_NOTIFY_V3') >= 0) return html;

    var block = `
/* CRIA_TIME_NOTIFY_V3 */
(function(){
  function brasiliaNow() {
    try {
      return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    } catch(e) {
      return new Date();
    }
  }

  function greeting() {
    var h = brasiliaNow().getHours();
    if (h >= 5 && h < 12) return 'bom dia';
    if (h >= 12 && h < 18) return 'boa tarde';
    return 'boa noite';
  }

  function dayName() {
    var days = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
    return days[brasiliaNow().getDay()];
  }

  window.CRIA_GREETING = greeting;
  window.CRIA_DAY = dayName;
  window.CRIA_BRASILIA = brasiliaNow;

  // ---- Notificações ----
  function ensureNotifyPermission() {
    if (!('Notification' in window)) return Promise.resolve(false);
    if (Notification.permission === 'granted') return Promise.resolve(true);
    if (Notification.permission === 'denied') return Promise.resolve(false);
    return Notification.requestPermission().then(function(p){ return p === 'granted'; });
  }

  window.CRIA_NOTIFY = function(title, body) {
    ensureNotifyPermission().then(function(ok){
      if (!ok) return;
      try {
        var n = new Notification(title || 'Cria', {
          body: body || '',
          icon: './icon-192.svg',
          badge: './icon-192.svg',
          tag: 'cria-' + Date.now()
        });
        n.onclick = function(){ window.focus(); n.close(); };
      } catch(e) {}
    });
  };

  // Pede permissão logo no começo (uma vez)
  setTimeout(function(){ ensureNotifyPermission(); }, 2500);

  // ---- Lembretes (localStorage) ----
  function loadReminders() {
    try { return JSON.parse(localStorage.getItem('cria_reminders') || '[]'); } catch(e){ return []; }
  }
  function saveReminders(list) {
    try { localStorage.setItem('cria_reminders', JSON.stringify(list)); } catch(e){}
  }

  window.CRIA_ADD_REMINDER = function(text, whenMs) {
    var list = loadReminders();
    list.push({ id: Date.now() + Math.random(), text: String(text), at: whenMs, done: false });
    saveReminders(list);
    return true;
  };

  function checkReminders() {
    var now = Date.now();
    var list = loadReminders();
    var changed = false;
    list.forEach(function(r){
      if (!r.done && r.at <= now) {
        r.done = true;
        changed = true;
        window.CRIA_NOTIFY('Lembrete ✨', r.text);
        // também tenta falar se possível
        try { if (window.CRIA_SPEAK) window.CRIA_SPEAK(r.text); } catch(e){}
      }
    });
    if (changed) saveReminders(list.filter(function(r){ return !r.done || (now - r.at) < 86400000; }));
  }

  // checa lembretes a cada 30s
  setInterval(checkReminders, 30000);
  setTimeout(checkReminders, 4000);

  // ---- Mensagens proativas (quando o app está aberto) ----
  var lastProactive = 0;
  var careMsgs = [
    'e ai, como vc tá?',
    'to sentindo sua falta kkk',
    'oi… someu foi?',
    'tudo bem por aí?',
    'lembra de beber água hein',
    'to aqui se precisar',
    'e o dia, como tá sendo?',
    'saudade de vc falar comigo'
  ];

  function maybeProactive() {
    var now = Date.now();
    if (now - lastProactive < 25 * 60 * 1000) return; // mínimo 25 min
    // só se a aba estiver visível
    if (document.hidden) return;
    lastProactive = now;
    var msg = careMsgs[Math.floor(Math.random() * careMsgs.length)];
    window.CRIA_NOTIFY('Cria', msg);
  }

  setInterval(maybeProactive, 10 * 60 * 1000); // tenta a cada 10 min

  // injeta no prompt a regra de horário
  window.CRIA_TIME_CONTEXT = function() {
    var d = brasiliaNow();
    var h = d.getHours();
    var m = ('0' + d.getMinutes()).slice(-2);
    return 'Agora é ' + greeting() + ' em Brasília (' + dayName() + ', ' + h + ':' + m + '). ' +
           'Quando o usuário disser oi/olá/eai no começo, responda naturalmente com ' + greeting() + '.';
  };
})();
`;

    // injeta o bloco cedo
    if (html.indexOf('</script>') >= 0) {
      html = html.replace('</script>', block + '\n</script>');
    }

    // tenta anexar o contexto de horário no system prompt se existir
    html = html.replace(
      /BASE_SYSTEM_PROMPT\s*=\s*\n?\s*"/,
      'BASE_SYSTEM_PROMPT =\n  "' 
    );

    // reforça no persona via replace simples
    html = html.replace(
      'MULTI-BOLHAS: 2 a 5 mensagens curtas com |||.',
      'MULTI-BOLHAS: 2 a 5 mensagens curtas com |||. HORÁRIO: use sempre o horário de Brasília. Se o usuário disser oi/olá/eai, cumprimente com bom dia / boa tarde / boa noite conforme a hora atual de Brasília.'
    );

  } catch (e) {
    console.warn('CRIA_PATCH_TIME_NOTIFY', e);
  }
  return html;
};
