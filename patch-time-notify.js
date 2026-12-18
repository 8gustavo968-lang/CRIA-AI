/* CRIA Time + Notifications + Reminders V4 */
window.CRIA_PATCH_TIME_NOTIFY = function(html) {
  try {
    html = html.replace(/\/\*\s*CRIA_TIME_NOTIFY_V[0-9]+\s*\*\//g, '/* CRIA_TIME_NOTIFY_OLD */');
    var block = `
/* CRIA_TIME_NOTIFY_V6 */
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


  window.CRIA_ENABLE_NOTIFICATIONS=async function(){
    if(!('Notification' in window)) return 'unsupported';
    try{return await Notification.requestPermission();}catch(e){return 'error';}
  };
  function showNotificationPrompt(){
    if(!('Notification' in window)||Notification.permission!=='default'||document.getElementById('cria-notify-permission'))return;
    var box=document.createElement('div');box.id='cria-notify-permission';
    box.style.cssText='position:fixed;z-index:2147483001;left:14px;right:14px;bottom:calc(18px + env(safe-area-inset-bottom));max-width:480px;margin:auto;padding:15px;border-radius:22px;border:1px solid #c084fc99;background:linear-gradient(135deg,#241333,#100d19);box-shadow:0 10px 35px #a855f755;color:#faf5ff;font:14px system-ui;display:flex;align-items:center;gap:12px';
    var txt=document.createElement('div');txt.style.cssText='flex:1;line-height:1.35';txt.textContent='Dora quer avisar você, chefe. Ative as notificações para receber lembretes e mensagens.';
    var btn=document.createElement('button');btn.type='button';btn.textContent='Ativar';btn.style.cssText='border:0;border-radius:15px;padding:11px 15px;background:#c084fc;color:#180d24;font-weight:800';
    var close=document.createElement('button');close.type='button';close.textContent='×';close.style.cssText='border:0;background:transparent;color:#e9d5ff;font-size:22px';
    btn.addEventListener('click',async function(){var result=await window.CRIA_ENABLE_NOTIFICATIONS();if(result==='granted'){box.remove();window.CRIA_NOTIFY('Dora chama você, chefe','Prontinho! Agora posso enviar notificações neste dispositivo.');}else{txt.textContent=result==='denied'?'As notificações estão bloqueadas. Libere-as nas permissões do Chrome para este site.':'Notificações indisponíveis neste navegador.';btn.remove();}});
    close.addEventListener('click',function(){box.remove();});box.appendChild(txt);box.appendChild(btn);box.appendChild(close);document.body.appendChild(box);
  }
  setTimeout(showNotificationPrompt,1800);
  window.CRIA_NOTIFY=async function(title,body){
    if(!('Notification' in window)) return false;
    if(Notification.permission!=='granted') return false;
    var opts={body:String(body||''),icon:'./dora-avatar.svg',badge:'./dora-avatar.svg',tag:'cria-'+Date.now(),renotify:true};
    try {
      if(navigator.serviceWorker && navigator.serviceWorker.getRegistration){
        var reg=await navigator.serviceWorker.ready;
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

  function doraToast(title,body){
    try{
      var old=document.getElementById('cria-dora-toast');if(old)old.remove();
      var box=document.createElement('div');box.id='cria-dora-toast';
      box.style.cssText='position:fixed;z-index:2147483000;top:max(14px,env(safe-area-inset-top));left:12px;right:12px;max-width:520px;margin:auto;padding:12px 15px;border:1px solid #c084fc88;border-radius:22px;background:linear-gradient(135deg,#21132ff2,#100d1bf5);box-shadow:0 10px 38px #a855f755;color:#faf5ff;display:flex;align-items:center;gap:12px;font:14px system-ui;backdrop-filter:blur(18px);animation:criaDoraIn .35s ease-out';
      var img=document.createElement('img');img.src='./dora-avatar.svg';img.alt='Dora';img.style.cssText='width:48px;height:48px;border-radius:50%;object-fit:cover;border:2px solid #d8b4fe;box-shadow:0 0 14px #c084fc88;flex:none';
      var col=document.createElement('div');col.style.cssText='min-width:0;flex:1';
      var name=document.createElement('div');name.textContent=(title||'Dora')+' • Chefe';name.style.cssText='font-weight:700;color:#e9d5ff;margin-bottom:3px';
      var msg=document.createElement('div');msg.textContent='Chefe, '+(body||'');msg.style.cssText='color:#f5eaff;line-height:1.35;overflow-wrap:anywhere';
      col.appendChild(name);col.appendChild(msg);box.appendChild(img);box.appendChild(col);
      box.addEventListener('click',function(){box.remove();try{window.focus();}catch(e){}});
      if(!document.getElementById('cria-dora-toast-style')){var st=document.createElement('style');st.id='cria-dora-toast-style';st.textContent='@keyframes criaDoraIn{from{opacity:0;transform:translateY(-18px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}';document.head.appendChild(st);}
      document.body.appendChild(box);setTimeout(function(){if(box.parentNode)box.remove();},6500);
    }catch(e){}
  }

  function sendDoraMessage(text,title){
    try{doraToast(title||'Dora',String(text));}catch(e){}
    try{if(document.hidden)window.CRIA_NOTIFY('Dora chama você, chefe','Chefe, '+String(text));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('cria:dora-message',{detail:{text:String(text),title:title||'Dora'}}));}catch(e){}
  }
  function check(){
    var now=Date.now(), a=load(), changed=false;
    a.forEach(function(r){
      if(!r.done && Number(r.at)<=now){
        r.done=true; changed=true;
        window.CRIA_NOTIFY('Dora chama você, chefe','Chefe, está na hora: '+r.text);
        sendDoraMessage('Está na hora: '+r.text,'Lembrete');
      }
    });
    if(changed) save(a.filter(function(r){return !r.done || now-Number(r.at)<86400000;}));
    var p=parts(), dateKey=(p.year||'')+'-'+(p.month||'')+'-'+(p.day||'');
    if(Number(p.hour||0)>=21 && localStorage.getItem('cria_goodnight_sent')!==dateKey){
      localStorage.setItem('cria_goodnight_sent',dateKey);
      var msg='Boa noite. Espero que seu dia tenha terminado bem. Descansa, tá? Amanhã a gente conversa. ❤️';
      sendDoraMessage(msg,'Boa noite');
      window.CRIA_NOTIFY('Boa noite, chefe 💜','Chefe, '+msg);
    }
  }
  setInterval(check,15000);
  setTimeout(check,2500);
})();`;
    if(html.indexOf('</script>')>=0) html=html.replace('</script>',block+'\n</script>');
    return html;
  } catch(e){console.warn('CRIA_PATCH_TIME_NOTIFY',e);return html;}
};