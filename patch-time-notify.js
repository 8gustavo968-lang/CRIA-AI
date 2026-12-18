/* CRIA Time + Notifications + Reminders V4 */
window.CRIA_PATCH_TIME_NOTIFY = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_TIME_NOTIFY_V[0-9]+\s*\*\//g, '/* CRIA_TIME_NOTIFY_OLD */');
    var block = `
/* CRIA_TIME_NOTIFY_V4 */
(function(){
  function parts(){
    var p={};
    try {
      new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value;});
    } catch(e) {}
    return p;
  }
  function greeting(){
    var p=parts(), h=Number(p.hour||0);
    return h>=5&&h<12?'bom dia':h>=12&&h<18?'boa tarde':'boa noite';
  }
  function dayName(){ return parts().weekday || ''; }
  function timeContext(){
    var p=parts();
    return 'Data e hora atuais de Brasília: '+(p.weekday||'')+', '+(p.day||'')+' de '+(p.month||'')+' de '+(p.year||'')+', '+(p.hour||'00')+':'+(p.minute||'00')+'. Use esses dados reais ao responder perguntas sobre hora, data e dia da semana. Não chute nem invente horários.';
  }
  window.CRIA_GREETING=greeting;
  window.CRIA_DAY=dayName;
  window.CRIA_TIME_CONTEXT=timeContext;
  window.CRIA_BRASILIA=function(){return new Date(new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo'}));};

  var permissionAsked=false;
  function requestPermissionFromGesture(){
    if(permissionAsked || !('Notification' in window) || Notification.permission!=='default') return;
    permissionAsked=true;
    try { Notification.requestPermission().then(function(){}); } catch(e){}
  }
  document.addEventListener('pointerdown',requestPermissionFromGesture,{once:true,passive:true});
  document.addEventListener('keydown',requestPermissionFromGesture,{once:true});

  window.CRIA_NOTIFY=async function(title,body){
    if(!('Notification' in window)) return false;
    if(Notification.permission!=='granted') return false;
    var opts={body:String(body||''),icon:'./icon-192.svg',badge:'./icon-192.svg',tag:'cria-'+Date.now(),renotify:true};
    try {
      if(navigator.serviceWorker && navigator.serviceWorker.getRegistration){
        var reg=await navigator.serviceWorker.getRegistration();
        if(reg && reg.showNotification){ await reg.showNotification(title||'Dora',opts); return true; }
      }
    } catch(e){}
    try { var n=new Notification(title||'Dora',opts); n.onclick=function(){window.focus();n.close();}; return true; } catch(e){return false;}
  };

  function load(){try{return JSON.parse(localStorage.getItem('cria_reminders')||'[]');}catch(e){return [];}}
  function save(a){try{localStorage.setItem('cria_reminders',JSON.stringify(a));}catch(e){}}
  window.CRIA_ADD_REMINDER=function(text,whenMs){
    var at=Number(whenMs);
    if(!text || !isFinite(at) || at<=Date.now()) return false;
    var a=load(); a.push({id:Date.now()+Math.random(),text:String(text),at:at,done:false}); save(a); return true;
  };
  function sendDoraMessage(text,title){
    try{window.dispatchEvent(new CustomEvent('cria:dora-message',{detail:{text:String(text),title:title||'Dora'}}));}catch(e){}
  }
  function check(){
    var now=Date.now(), a=load(), changed=false;
    a.forEach(function(r){
      if(!r.done && Number(r.at)<=now){
        r.done=true; changed=true;
        window.CRIA_NOTIFY('Lembrete da Dora',r.text);
        sendDoraMessage('Está na hora: '+r.text,'Lembrete');
      }
    });
    if(changed) save(a.filter(function(r){return !r.done || now-Number(r.at)<86400000;}));
    var p=parts(), dateKey=(p.year||'')+'-'+(p.month||'')+'-'+(p.day||'');
    if(Number(p.hour||0)>=21 && localStorage.getItem('cria_goodnight_sent')!==dateKey){
      localStorage.setItem('cria_goodnight_sent',dateKey);
      var msg='Boa noite. Espero que seu dia tenha terminado bem. Descansa, tá? Amanhã a gente conversa. ❤️';
      sendDoraMessage(msg,'Boa noite');
      window.CRIA_NOTIFY('Boa noite 🌙',msg);
    }
  }
  setInterval(check,15000);
  setTimeout(check,2500);
})();`;
    if(html.indexOf('</script>')>=0) html=html.replace('</script>',block+'\\n</script>');
    return html;
  } catch(e){console.warn('CRIA_PATCH_TIME_NOTIFY',e);return html;}
};