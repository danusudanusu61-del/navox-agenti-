/* ===== NAVOX v34 · J.A.R.V.I.S. boot, first-run name, web/PWA fallbacks, HOLO MODE with MediaPipe hand gestures =====
   One file for the Android app (window.NAVOX bridge present) and the web/PWA build (no bridge).
   NAVOX AI, built by Naveen Kumar. */
(function(){
'use strict';
var IS_APP=!!NAT,HTTP=/^https?:$/.test(location.protocol);
var APK_URL='https://github.com/danusudanusu61-del/navox-agenti-/releases/latest';
var WEB_URL='https://danusudanusu61-del.github.io/navox-agenti-/web/';
var isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function nm(){try{return HUD.name()||''}catch(e){return''}}
function safe(f){try{return f()}catch(e){console.log('v34',e);return null}}
function sp(t,lg){try{speak(t,lg||'en-IN')}catch(e){}}

/* ---------- HUD frame + boot veil ---------- */
var frame=el('div','',' <i></i><i></i><i></i><i></i>');frame.id='hudframe';document.body.appendChild(frame);
var veil=el('div','','<div class="br"><svg viewBox="0 0 200 200"><g class="rg g1"><circle cx="100" cy="100" r="94" fill="none" stroke="#2BE4C4" stroke-width="1.4" stroke-dasharray="2 6"/><path d="M100 6A94 94 0 0 1 166 33" fill="none" stroke="#2BE4C4" stroke-width="3.5" stroke-linecap="round"/><path d="M100 194A94 94 0 0 1 34 167" fill="none" stroke="#2BE4C4" stroke-width="3.5" stroke-linecap="round"/></g><g class="rg g2"><circle cx="100" cy="100" r="76" fill="none" stroke="#3DFF8F" stroke-width="5" stroke-dasharray="28 12" opacity=".85"/></g><circle cx="100" cy="100" r="58" fill="none" stroke="#C6FFE4" stroke-opacity=".5"/></svg><div class="bc"></div></div><div class="bt">N.A.V.O.X</div>');
veil.id='bootveil';document.body.appendChild(veil);
var booting=0,bootSpeakT=0;
window.v34Boot=function(speakIt,prefix){
  if(!booting){document.body.classList.remove('v34boot');void document.body.offsetWidth;document.body.classList.add('v34boot');
    booting=setTimeout(function(){booting=0;document.body.classList.remove('v34boot')},1700)}
  if(speakIt){clearTimeout(bootSpeakT);bootSpeakT=setTimeout(function(){var n=nm();sp((prefix||'')+'Wake up complete. Online and ready, '+(n||'sir')+'.')},1150)}
};

/* ---------- gauges on the stat panels (real values only: battery %, time-of-day progress) ---------- */
function addGauge(id){var b=$(id);if(!b||!b.parentNode||b.parentNode.querySelector('.gauge'))return;var g=el('span','gauge','<u></u>');b.parentNode.appendChild(g)}
function gauges(){addGauge('sBat');addGauge('sTime')}
function setG(id,p,low){var b=$(id);if(!b)return;var g=b.parentNode&&b.parentNode.querySelector('.gauge');if(!g)return;g.firstChild.style.width=Math.max(0,Math.min(100,p))+'%';g.classList.toggle('low',!!low)}

/* ---------- web reminders (localStorage + Notification API while the tab is open) ---------- */
var WR={k:'nvx_wrem',all:function(){try{return JSON.parse(store.get(this.k)||'[]')}catch(e){return[]}},put:function(a){store.set(this.k,JSON.stringify(a))},
  add:function(text,at){var a=this.all();var r={id:Date.now()%1e9,text:text||'Reminder',at:at};a.push(r);a.sort(function(x,y){return x.at-y.at});this.put(a);askNotify();return r},
  del:function(id){this.put(this.all().filter(function(r){return r.id!==id}))},
  when:function(t){var d=new Date(t);return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+(new Date().toDateString()===d.toDateString()?'':' · '+d.toLocaleDateString('en-IN',{day:'numeric',month:'short'}))}};
function askNotify(){try{if('Notification'in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}}
function notify(title,body){try{if(!('Notification'in window)||Notification.permission!=='granted')return;if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration){navigator.serviceWorker.getRegistration().then(function(r){if(r&&r.showNotification)r.showNotification(title,{body:body,icon:'icon-192.png',tag:'nvx'+Date.now()});else new Notification(title,{body:body})}).catch(function(){new Notification(title,{body:body})})}else new Notification(title,{body:body})}catch(e){}}
function wrCheck(){if(IS_APP)return;var a=WR.all(),now=Date.now(),due=a.filter(function(r){return r.at<=now});if(!due.length)return;WR.put(a.filter(function(r){return r.at>now}));
  due.forEach(function(r){addMessage('⏰ '+r.text,'agent','Reminder');sp('Reminder: '+r.text);notify('NAVOX reminder',r.text);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}});hudN=0;holoData()}
function remList(){if(IS_APP){try{return JSON.parse(NAT.reminders?NAT.reminders():'[]')}catch(e){return[]}}return WR.all().map(function(r){return{id:r.id,text:r.text,when:WR.when(r.at)}})}
if(!IS_APP){hudRems=function(){var l=remList();$('stRems').innerHTML=l.length?l.map(function(r){return'<div class="remrow"><span>'+esc(r.text)+' · '+esc(r.when)+'</span><button onclick="v34DelRem('+(+r.id)+')">Cancel</button></div>'}).join(''):'<small>No reminders. Say: remind me in 10 minutes to drink water. (In the browser they ring while this tab is open.)</small>'}}
window.v34DelRem=function(id){WR.del(id);hudRems();v34Tick();holoData()};
var DURX=/(\d+)\s*(sec\w*|సెక\w*|min\w*|నిమిష\w*|nimish\w*|hour\w*|hr\w*|gant\w*|గంట\w*)/i;
function webReminder(c){
  var m,lc=c.toLowerCase();
  if(/^(my |show |list )?reminders$|^naa reminders$/.test(lc)){var l=remList();say(l.length?l.map(function(r,i){return(i+1)+'. '+r.text+' · '+r.when}).join('\n'):'No reminders yet. Say: remind me in 10 minutes to drink water.','Reminders');return true}
  if(/^(clear|delete|cancel) (all )?reminders$/.test(lc)){WR.put([]);say('All reminders cleared.','Reminders');return true}
  if(!/remind|timer|టైమర్|gurthu|గుర్తు/.test(lc))return false;
  var at=0,label='';
  if(m=lc.match(DURX)){var n=+m[1],u=m[2],sec=n*(/^(s|స)/.test(u)?1:/^(h|g|గ)/.test(u)?3600:60);at=Date.now()+sec*1000;
    label=(lc.match(/\d+\s*\S+\s+(?:to|ki)\s+(.+)$/)||lc.match(/remind(?: me)?(?: to| about)?\s+(.+?)\s+(?:in|after)\s+\d/)||[])[1]||(/timer/.test(lc)?'Timer done':'Reminder')}
  else if(m=lc.match(/\bat\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/)){var h=+m[1],mi=+(m[2]||0),p=(m[3]||'').replace(/\./g,'');if(p==='pm'&&h<12)h+=12;if(p==='am'&&h===12)h=0;if(h>23||mi>59)return false;
    var d=new Date();d.setHours(h,mi,0,0);if(d.getTime()<=Date.now()+5000)d.setDate(d.getDate()+1);at=d.getTime();
    label=(lc.match(/\bat\s+[\d:.]+\s*(?:am|pm|a\.m\.|p\.m\.)?\s+(?:to|ki)\s+(.+)$/)||lc.match(/remind(?: me)?(?: to| about)?\s+(.+?)\s+at\s+\d/)||[])[1]||'Reminder'}
  if(!at)return false;
  var r=WR.add(label.replace(/^(to|about)\s+/,''),at);
  say('Okay. I will remind you at '+WR.when(r.at)+': '+r.text+'. Keep this tab open: background alarms work only in the NAVOX Android app.','Reminder');v34Tick();holoData();return true}

/* ---------- phone-only powers on the web ---------- */
var PHONE_ONLY=[/^(call|dial|phone|ring)\s+(?!\+?\d)/i,/whats ?app|\breply to\b|send (a )?(message|msg|text) to/i,/what did i miss|emi miss|missed (notifications|messages)|read (my )?notifications/i,
  /^(turn |switch )?(wi-?fi|bluetooth|flash ?light|torch|airplane mode|hotspot|mobile data)\b|\b(wi-?fi|bluetooth|flash ?light|torch)\s+(on|off)$/i,/\b(take (a )?)?screenshot\b|^(go )?(home|back)( button)?$|^lock (the )?(phone|screen)$/i,
  /^(set (an )?)?alarm\b|\balarm (for|at)\b/i,/^(explain|read|describe)( this| the| my)? (screen|page)$/i,/^(hey nav setup|offline voice (on|off)|allow contacts)$/i];
function phoneOnly(ca){if(IS_APP)return false;if(!PHONE_ONLY.some(function(r){return r.test(ca)}))return false;
  addMessage('Idi Android app lo matrame 🙂 Calls, WhatsApp replies, reading notifications, background alarms and phone controls need the NAVOX Android app. On a laptop or iPhone I can still chat, set reminders while this tab is open, read the weather, and run Holo mode with hand gestures.','agent','Android app only',APK_URL);
  sp('This works only in the NAVOX Android app.');return true}

/* ---------- commands (called at the top of runCommand) ---------- */
window.v34Cmd=function(ca,raw){
  var c=ca.toLowerCase().replace(/[.!?,]+/g,' ').replace(/\s+/g,' ').trim(),m;
  if(/^(?:(?:hey |hi |ok |okay )?(?:jarvis|jervis|nav|navox|nova) )?wake up(?: (?:jarvis|jervis|nav|navox|nova|sir|buddy|daddy'?s home))?$/.test(c)){
    status.textContent='Booting N.A.V.O.X…';window.v34Boot(true,'');store.set('nvx_greet_at',String(Date.now()));setTimeout(function(){status.textContent=barText()},2200);holoToast('WAKE UP COMPLETE');return true}
  if(m=c.match(/^(?:holo|hologram|hollow|halo|holo ?graphic)(?: mode)?(?: (on|off|start|stop|exit|close|open))?$|^(start|open|enable|stop|close|exit|disable|turn on|turn off) (?:the )?(?:holo|hologram|hollow|halo)(?: mode)?$/)){
    var w=m[1]||m[2]||'on',on=/^(on|start|open|enable|turn on)$/.test(w);holoToggle(on);return true}
  if(m=c.match(/^(?:hand )?gestures? (on|off)$/)){store.set('nvx_holo_gest',m[1]==='on'?'1':'0');if(H.on){if(m[1]==='on')gestStart();else gestStop('GESTURES OFF · TOUCH')}say('Hand gestures are '+m[1]+'.','Holo');return true}
  if(/^(?:flip|switch) camera$/.test(c)){holoFlip();return true}
  if(!IS_APP){
    if(/^(good morning(?: nav| navox| jarvis| sir)?|morning brief(?:ing)?|daily brief(?:ing)?|my brief)$/.test(c)&&typeof doBriefing==='function'){doBriefing();return true}
    if(webReminder(c))return true;
    if(phoneOnly(ca))return true;
    if(/^(install|install app|install navox)$/.test(c)){window.v34Install();return true}
  }
  return false};

/* ---------- first launch: ask the user's name (no hardcoded owner name) ---------- */
function nameCard(){
  if(nm()||store.get('nvx_named'))return;
  var w=el('div','');w.id='v34name';
  w.innerHTML='<div class="glass"><h3>WELCOME · N.A.V.O.X</h3><p>I am NAVOX AI, built by Naveen Kumar. What should I call you?</p><input id="v34nm" placeholder="Your name" autocomplete="off" maxlength="30"><input id="v34city" placeholder="Your city, for weather (optional)" autocomplete="off" maxlength="40"><div class="row"><button class="open-btn" id="v34go">Start</button><button class="open-btn" id="v34skip">Skip</button></div>'+
   (IS_APP?'':'<div class="v34note">'+(isIOS&&!standalone?'iPhone: tap Share ⬆ then “Add to Home Screen” to install NAVOX. ':'')+'Calls, WhatsApp replies, notification reading and background alarms are in the Android app only.</div>')+'</div>';
  document.body.appendChild(w);setTimeout(function(){w.classList.add('show')},IS_APP?300:200);
  function done(save){var n=save?$('v34nm').value.trim().slice(0,30):'',ct=save?$('v34city').value.trim():'';store.set('nvx_named','1');w.remove();
    if(n){var d=MEM.load();d.nick=n;MEM.save(d);if(NAT&&NAT.setUserName)NAT.setUserName(n)}
    if(ct){try{$('stCity').value=ct;hudFindCity(true)}catch(e){}}
    hudGreet(false);store.set('nvx_greet_at',String(Date.now()));window.v34Boot(true,n?'Hello '+n+'! ':'')}
  $('v34go').onclick=function(){done(true)};$('v34skip').onclick=function(){done(false)};
  $('v34nm').addEventListener('keydown',function(e){if(e.key==='Enter')$('v34city').focus()});
  $('v34city').addEventListener('keydown',function(e){if(e.key==='Enter')done(true)});
}

/* ---------- web: in-tab wake word ("Hey Nav", "Jarvis", "Wake up") with the Web Speech API ---------- */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var WW={r:null,on:false,fails:0,
  start:function(){if(IS_APP||!SR||!this.on||this.r||rec||document.hidden)return;if(window.speechSynthesis&&speechSynthesis.speaking)return;
    var r;try{r=new SR()}catch(e){return}this.r=r;r.lang=lang||'en-IN';r.continuous=true;r.interimResults=false;
    r.onresult=function(e){var t=e.results[e.results.length-1][0].transcript.toLowerCase().trim();var m=t.match(/\b(?:(?:hey|hi|ok|okay)\s+(?:nav|navox|nova|jarvis)|jarvis|navox|wake up)\b/);if(!m)return;
      var rest=t.slice(m.index+m[0].length).replace(/^[\s,.]+/,'').trim();WW.stop();
      if(/wake up/.test(m[0])&&!rest){window.v34Cmd('wake up','wake up');return}
      if(rest.length>2){input.value=rest;runCommand()}else startVoice()};
    r.onerror=function(e){if(e.error==='not-allowed'||e.error==='service-not-allowed'){WW.on=false;store.set('nvx_wwake','0');status.textContent='Microphone blocked: wake word is off.'}else WW.fails++};
    r.onend=function(){WW.r=null};try{r.start()}catch(e){this.r=null}},
  stop:function(){var r=this.r;this.r=null;if(r){try{r.onend=null;r.abort()}catch(e){}}}};
setInterval(function(){if(WW.on)WW.start()},2500);
var _sv=startVoice;startVoice=function(){WW.stop();return _sv.apply(this,arguments)};try{mic.onclick=startVoice}catch(e){}

/* ---------- PWA (web only) ---------- */
var deferredInstall=null;
window.v34Install=function(){if(deferredInstall){deferredInstall.prompt();deferredInstall.userChoice.then(function(){deferredInstall=null;showInstall()});return}
  if(standalone){say('NAVOX is already installed on this device.','Install');return}
  say(isIOS?'On iPhone or iPad: open this page in Safari, tap the Share button ⬆, then “Add to Home Screen”.':'Open your browser menu (⋮) and choose “Install NAVOX AI” or “Add to Home screen”. Android phones: the full app is the APK.','Install')};
function showInstall(){var b=$('installBtn');if(b)b.style.display=(!IS_APP&&!standalone&&(deferredInstall||isIOS))?'':'none'}
if(!IS_APP&&HTTP){
  var hd=document.head;[['link',{rel:'manifest',href:'manifest.json'}],['link',{rel:'apple-touch-icon',href:'icon-192.png'}],['meta',{name:'apple-mobile-web-app-capable',content:'yes'}],['meta',{name:'mobile-web-app-capable',content:'yes'}],['meta',{name:'apple-mobile-web-app-status-bar-style',content:'black-translucent'}],['meta',{name:'apple-mobile-web-app-title',content:'NAVOX'}]].forEach(function(x){var e=document.createElement(x[0]);for(var k in x[1])e.setAttribute(k,x[1][k]);hd.appendChild(e)});
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(function(e){console.log('sw',e)});
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredInstall=e;showInstall()});
  window.addEventListener('appinstalled',function(){deferredInstall=null;standalone=true;showInstall()});
}
showInstall();

/* ---------- settings: Holo mode + this device ---------- */
function settingsUI(){
  var card=document.querySelector('#hudSheet .card');if(!card||$('stHoloDef'))return;var rows=card.querySelectorAll('.row'),last=rows[rows.length-1];
  var box=el('div','');
  box.innerHTML='<h4>Holo mode</h4><label>Start in Holo mode<input type="checkbox" id="stHoloDef"></label><label>Hand gestures<input type="checkbox" id="stHoloGest"></label><label>Camera<select id="stHoloCam" style="height:34px;border-radius:8px;background:#081613;color:#DFFBF2;border:1px solid #2BE4C455;padding:0 8px"><option value="user">Front</option><option value="environment">Back</option></select></label>'+
   '<small>Say “holo mode on”, or tap ◈ HOLO. Pinch thumb + index over a panel to grab and drag it · hold an open palm 1 second to show/hide panels · swipe left/right to change panel · make a fist to close the focused panel. Touch dragging always works.</small><div class="btns"><button class="open-btn" onclick="hudClose();holoToggle(true)">Open Holo mode</button><button class="open-btn" onclick="v34ResetPanels()">Reset panel positions</button></div>'+
   (IS_APP?'':'<h4>This device (web)</h4><label>Listen for “Hey Nav / Jarvis / Wake up” while this tab is open<input type="checkbox" id="stWWake"></label><small>Uses your browser\'s speech recognition (Chrome, Edge, Safari). Calls, WhatsApp replies, notification reading and background alarms are in the Android app only.</small><div class="btns"><button class="open-btn" onclick="v34Install()">Install app</button><button class="open-btn" onclick="NAT||window.open(\''+APK_URL+'\',\'_blank\')">Android APK</button></div>');
  card.insertBefore(box,last);
  $('stHoloDef').onchange=function(){store.set('nvx_holo_def',this.checked?'1':'0')};
  $('stHoloGest').onchange=function(){store.set('nvx_holo_gest',this.checked?'1':'0')};
  $('stHoloCam').onchange=function(){store.set('nvx_holo_cam',this.value);if(H.on){camStop();camStart().then(function(){if(gestOn())gestStart()})}};
  if($('stWWake'))$('stWWake').onchange=function(){WW.on=this.checked&&!!SR;store.set('nvx_wwake',WW.on?'1':'0');if(this.checked&&!SR){this.checked=false;say('This browser has no speech recognition. Try Chrome, Edge or Safari.','Voice')}if(!WW.on)WW.stop()};
}
function settingsFill(){if(!$('stHoloDef'))settingsUI();if(!$('stHoloDef'))return;$('stHoloDef').checked=store.get('nvx_holo_def')==='1';$('stHoloGest').checked=gestOn();$('stHoloCam').value=store.get('nvx_holo_cam')||'user';if($('stWWake'))$('stWWake').checked=WW.on}
var _oh=openHud;openHud=function(){var r=_oh.apply(this,arguments);settingsFill();return r};

/* ===================================== HOLO MODE ===================================== */
var H={on:false,stream:null,lm:null,mpP:null,mpFail:'',loopT:0,lastVT:-1,errs:0,cur:{x:-1,y:-1},pinch:false,grab:null,tapT:null,palmT:0,palmX:0,fistT:0,cool:0,hist:[],focus:0,dataT:0,missAt:0,missTxt:''};
function gestOn(){return store.get('nvx_holo_gest')!=='0'}
var hol=el('div','');hol.id='holo';
hol.innerHTML='<div class="hbg"></div><video id="hvid" playsinline muted autoplay></video><div class="hscan"></div>'+
 '<div class="h-top"><b>N.A.V.O.X</b><span class="h-pill" id="hPill">HOLO</span><span class="h-sp"></span><span class="h-clock" id="hClk">--:--</span><button id="hFlip" aria-label="Flip camera" title="Flip camera">⟲</button><button id="hGest" aria-label="Gestures" title="Hand gestures">✋</button><button id="hExit" aria-label="Exit Holo mode" title="Exit">✕</button></div>'+
 '<div class="h-panels" id="hPanels"></div><div class="h-dock" id="hDock"></div><div class="h-cursor" id="hCur"></div><div class="h-toast" id="hToast"></div>'+
 '<div class="h-hint" id="hHint">PINCH = GRAB · OPEN PALM 1s = SHOW/HIDE · SWIPE = NEXT PANEL · FIST = CLOSE</div>';
document.body.appendChild(hol);
var vid=$('hvid'),cur=$('hCur'),panelsBox=$('hPanels');
var PANELS=[['status','Status'],['rem','Reminders · Tasks'],['miss','Missed'],['chat','NAVOX · Chat'],['act','Quick actions']];
PANELS.forEach(function(p){var d=el('div','hp');d.id='hp_'+p[0];d.dataset.k=p[0];d.innerHTML='<div class="hp-h"><span>'+p[1]+'</span><button data-close="1" aria-label="Close">✕</button></div><div class="hp-b" id="hpb_'+p[0]+'"></div>';panelsBox.appendChild(d)});
$('hpb_act').innerHTML='<div class="row"><button data-a="talk">🎙 Talk</button><button data-a="brief">☀ Brief</button><button data-a="rem">⏰ Remind</button><button data-a="hide">◐ Hide</button><button data-a="flip">⟲ Camera</button><button data-a="settings">⚙ Settings</button><button data-a="exit">✕ Exit holo</button></div>';
$('hpb_chat').innerHTML='<div id="hChatLog"><small>Say “Hey Nav” or type below.</small></div><div class="chat-in"><input id="hIn" placeholder="Ask NAVOX…" autocomplete="off"><button class="act" data-a="send">↑</button></div>';
function plist(){return[].slice.call(panelsBox.querySelectorAll('.hp'))}
function openPanels(){return plist().filter(function(p){return!p.classList.contains('closed')})}
function toast(t){var e=$('hToast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},1600)}
function holoToast(t){if(H.on)toast(t)}
function pill(t,warn){var e=$('hPill');e.textContent=t;e.classList.toggle('warn',!!warn)}
/* positions (fractions of the screen, saved) */
function defaultPos(){var W=innerWidth,Hh=innerHeight,pw=Math.min(W*.46,W>=900?300:280),r={};
  if(W<700){r.status=[8,64];r.rem=[W-pw-8,64];r.miss=[8,Hh*.40];r.chat=[W-pw-8,Hh*.40];r.act=[(W-pw)/2,Hh*.70]}
  else{r.status=[20,70];r.rem=[20,Hh*.42];r.miss=[W-pw-20,70];r.chat=[W-pw-20,Hh*.42];r.act=[(W-pw)/2,Hh*.72]}return r}
function loadPos(){var s=null;try{s=JSON.parse(store.get('nvx_holo_pos')||'null')}catch(e){}var d=defaultPos();plist().forEach(function(p){var k=p.dataset.k,f=s&&s[k];var x=f?f[0]*innerWidth:d[k][0],y=f?f[1]*innerHeight:d[k][1];place(p,x,y)})}
function savePos(){var o={};plist().forEach(function(p){o[p.dataset.k]=[p._x/innerWidth,p._y/innerHeight]});store.set('nvx_holo_pos',JSON.stringify(o))}
function place(p,x,y){var w=p.offsetWidth||200,h=p.offsetHeight||60;x=Math.max(-w*.6,Math.min(innerWidth-w*.4,x));y=Math.max(40,Math.min(innerHeight-30,y));p._x=x;p._y=y;p.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)'}
window.v34ResetPanels=function(){store.del('nvx_holo_pos');plist().forEach(function(p){p.classList.remove('closed')});if(H.on)loadPos();dock();say('Holo panels reset.','Holo')};
function setFocus(i){var o=openPanels();if(!o.length)return;H.focus=((i%o.length)+o.length)%o.length;plist().forEach(function(p){p.classList.remove('focus')});o[H.focus].classList.add('focus')}
function focused(){return panelsBox.querySelector('.hp.focus:not(.closed)')}
function closePanel(p){if(!p)return;p.classList.add('closed');p.classList.remove('focus','grab');dock();setFocus(H.focus);toast(p.querySelector('.hp-h span').textContent.toUpperCase()+' CLOSED')}
function dock(){var d=$('hDock');d.innerHTML='';plist().filter(function(p){return p.classList.contains('closed')}).forEach(function(p){var b=el('button','',esc(p.querySelector('.hp-h span').textContent.split(' ')[0].toUpperCase())+' +');b.onclick=function(){p.classList.remove('closed');dock();setFocus(openPanels().indexOf(p));holoData()};d.appendChild(b)})}
function togglePanels(){var hidden=panelsBox.classList.toggle('hide');toast(hidden?'PANELS HIDDEN':'PANELS SHOWN')}
/* touch / mouse drag on panel headers */
panelsBox.addEventListener('pointerdown',function(e){var hdr=e.target.closest('.hp-h');var p=e.target.closest('.hp');if(!p)return;setFocus(openPanels().indexOf(p));
  if(e.target.closest('[data-close]')){closePanel(p);return}if(!hdr)return;e.preventDefault();var ox=e.clientX-p._x,oy=e.clientY-p._y;p.classList.add('grab');try{hdr.setPointerCapture(e.pointerId)}catch(x){}
  function mv(ev){place(p,ev.clientX-ox,ev.clientY-oy)}function up(){p.classList.remove('grab');hdr.removeEventListener('pointermove',mv);hdr.removeEventListener('pointerup',up);hdr.removeEventListener('pointercancel',up);savePos()}
  hdr.addEventListener('pointermove',mv);hdr.addEventListener('pointerup',up);hdr.addEventListener('pointercancel',up)});
hol.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;doAct(b.dataset.a)});
function doAct(a){if(a==='talk')startVoice();else if(a==='brief')runPreset(IS_APP?'morning brief':'briefing');else if(a==='rem'){$('hIn').value='Remind me in 10 minutes to ';$('hIn').focus()}else if(a==='hide')togglePanels();else if(a==='flip')holoFlip();else if(a==='settings'){holoToggle(false);openHud()}else if(a==='exit')holoToggle(false);else if(a==='send'){var t=$('hIn').value.trim();if(t){$('hIn').value='';input.value=t;runCommand()}}}
$('hIn').addEventListener('keydown',function(e){if(e.key==='Enter')doAct('send')});
$('hExit').onclick=function(){holoToggle(false)};$('hFlip').onclick=function(){holoFlip()};
$('hGest').onclick=function(){var on=!gestOn();store.set('nvx_holo_gest',on?'1':'0');if(on)gestStart();else gestStop('GESTURES OFF · TOUCH');toast(on?'GESTURES ON':'GESTURES OFF')};
/* live data in the panels */
function holoData(){if(!H.on)return;var d=new Date();$('hClk').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  var b=null;try{b=hudBat}catch(e){}var wx=null;try{wx=hudWx}catch(e){}
  var st='<div class="kv"><i>TIME</i><b>'+esc(d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))+' · '+esc(d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}).toUpperCase())+'</b></div>';
  if(b&&b.pct!=null)st+='<div class="kv"><i>BATTERY</i><b>'+(b.chg?'⚡ ':'')+(+b.pct)+'%</b></div><div class="bar"><u style="width:'+(+b.pct)+'%"></u></div>';
  st+='<div class="kv"><i>WEATHER</i><b>'+(wx?esc(wx.t+'° '+(wx.c||'')):'--')+'</b></div><div class="kv"><i>NETWORK</i><b>'+(navigator.onLine?'ONLINE':'OFFLINE')+'</b></div><div class="kv"><i>USER</i><b>'+esc(nm()||'sir')+'</b></div>';
  $('hpb_status').innerHTML=st;
  var rl=remList(),tl=[];if(IS_APP){try{tl=JSON.parse(NAT.tasksJson?NAT.tasksJson():'[]')}catch(e){}}
  $('hpb_rem').innerHTML=(rl.length?rl.slice(0,5).map(function(r){return'<div class="kv"><span>'+esc(r.text)+'</span><i>'+esc(r.when)+'</i></div>'}).join(''):'<small>No reminders.</small>')+(tl.length?'<div style="margin-top:6px"><small>WATCH TASKS</small></div>'+tl.slice(0,3).map(function(t){return'<div class="kv"><span>'+esc(t.q)+'</span><i>'+esc(t.when)+'</i></div>'}).join(''):'');
  if(Date.now()-H.missAt>30000){H.missAt=Date.now();if(IS_APP){var s='';try{s=NAT.missedSummary?NAT.missedSummary():''}catch(e){}H.missTxt=s?esc(s):'<small>Allow Notification access in Jarvis settings to see what you missed.</small>'}else H.missTxt='<small>Missed notifications: Android app lo matrame. Laptop / iPhone browsers cannot read phone notifications.</small>'}
  $('hpb_miss').innerHTML=H.missTxt;
  var hs=[];try{hs=history.slice(-3)}catch(e){}if(hs.length)$('hChatLog').innerHTML=hs.map(function(h){return'<div style="margin:3px 0;'+(h.type==='user'?'color:#9CCFC3':'')+'">'+(h.type==='user'?'› ':'')+esc(String(h.text).slice(0,220))+'</div>'}).join('');
}
var _am=addMessage;addMessage=function(){var r=_am.apply(this,arguments);if(H.on)setTimeout(holoData,30);return r};
/* camera */
function camStop(){if(H.stream){H.stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}});H.stream=null}try{vid.pause();vid.srcObject=null}catch(e){}}
function camStart(){
  if(H.stream)return Promise.resolve(true);
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){pill('NO CAMERA ACCESS · PANELS ONLY',true);return Promise.resolve(false)}
  var facing=store.get('nvx_holo_cam')||'user';
  var c1={audio:false,video:{facingMode:facing,width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}}};
  return navigator.mediaDevices.getUserMedia(c1).catch(function(e){if(e&&(e.name==='NotAllowedError'||e.name==='SecurityError'))throw e;return navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480}}})})
   .then(function(s){if(!H.on){s.getTracks().forEach(function(t){t.stop()});return false}H.stream=s;vid.srcObject=s;vid.classList.toggle('mirror',facing==='user');var p=vid.play();if(p&&p.catch)p.catch(function(){});return true})
   .catch(function(e){console.log('cam',e);pill(e&&e.name==='NotAllowedError'?'CAMERA BLOCKED · ALLOW CAMERA':'CAMERA UNAVAILABLE',true);toast('CAMERA NOT AVAILABLE');return false})}
window.onCameraDenied=function(){if(H.on){pill('CAMERA BLOCKED · ALLOW CAMERA',true);say('Camera permission is off. Allow Camera for NAVOX in Android settings to see the live feed. Holo panels still work by touch.','Holo')}};
function holoFlip(){var f=(store.get('nvx_holo_cam')||'user')==='user'?'environment':'user';store.set('nvx_holo_cam',f);if(!H.on)return;camStop();camStart().then(function(){if(gestOn())gestStart()});toast(f==='user'?'FRONT CAMERA':'BACK CAMERA')}
/* MediaPipe hand landmarker, bundled (assets/mp in the APK served via https://appassets.androidplatform.net, ./mp on the web) */
function mpBase(){return IS_APP?'https://appassets.androidplatform.net/assets/mp/':new URL('mp/',location.href).href}
function loadMP(){if(H.lm)return Promise.resolve(H.lm);if(H.mpP)return H.mpP;
  H.mpP=new Promise(function(res,rej){if(!IS_APP&&!HTTP)return rej(new Error('needs http(s)'));if(typeof WebAssembly!=='object')return rej(new Error('no WebAssembly'));
    var base=mpBase(),imp;try{imp=new Function('u','return import(u)')}catch(e){return rej(e)}
    imp(base+'vision_bundle.mjs').then(function(mod){return mod.FilesetResolver.forVisionTasks(base+'wasm').then(function(fs){
      function mk(dl){return mod.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:base+'hand_landmarker.task',delegate:dl},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5})}
      H.mk=mk;return mk('GPU').catch(function(){return mk('CPU')})})}).then(function(lm){H.lm=lm;res(lm)}).catch(rej)}).catch(function(e){H.mpFail=String(e&&e.message||e);H.mpP=null;console.log('mediapipe',H.mpFail);return null});
  return H.mpP}
var gestSaid=false;
function gestStop(msg){clearTimeout(H.loopT);H.loopT=0;cur.style.display='none';relGrab();if(msg)pill(msg)}
function gestStart(){if(!H.on)return;if(!gestOn()){gestStop('TOUCH MODE');return}if(!H.stream){pill('PANELS · TOUCH');return}
  pill('LOADING GESTURES…');loadMP().then(function(lm){if(!H.on)return;
    if(!lm){pill('GESTURES UNAVAILABLE · TOUCH',true);if(!gestSaid){gestSaid=true;sp('Hand gestures are unavailable on this device. Touch mode is on.')}return}
    pill('GESTURES ON · SHOW YOUR HAND');clearTimeout(H.loopT);H.errs=0;loop()})}
function loop(){
  H.loopT=0;if(!H.on||!H.lm||!H.stream||!gestOn()||document.hidden)return;
  var t0=performance.now();
  if(vid.readyState>=2&&vid.currentTime!==H.lastVT){H.lastVT=vid.currentTime;var r=null;
    try{r=H.lm.detectForVideo(vid,t0);H.errs=0}catch(e){H.errs++;console.log('detect',e);if(H.errs===3&&H.mk){H.lm=null;H.mk('CPU').then(function(lm){H.lm=lm;loop()}).catch(function(){pill('GESTURES UNAVAILABLE · TOUCH',true)});return}if(H.errs>8){pill('GESTURES UNAVAILABLE · TOUCH',true);return}}
    if(r)handle(r,t0)}
  H.loopT=setTimeout(loop,Math.max(8,75-(performance.now()-t0)))}   /* ~13 fps */
function mapPt(p){var vw=vid.videoWidth||640,vh=vid.videoHeight||480,W=innerWidth,Hh=innerHeight,s=Math.max(W/vw,Hh/vh),dw=vw*s,dh=vh*s,x=p.x*dw+(W-dw)/2,y=p.y*dh+(Hh-dh)/2;if(vid.classList.contains('mirror'))x=W-x;return{x:x,y:y}}
function relGrab(){if(H.grab){H.grab.el.classList.remove('grab');savePos();H.grab=null}H.pinch=false;cur.classList.remove('pinch')}
function panelAt(x,y){var o=openPanels();if(panelsBox.classList.contains('hide'))return null;for(var i=o.length-1;i>=0;i--){var p=o[i],w=p.offsetWidth,h=p.offsetHeight;if(x>=p._x&&x<=p._x+w&&y>=p._y&&y<=p._y+h)return p}return null}
function tapAt(x,y){cur.style.display='none';var e=document.elementFromPoint(x,y);cur.style.display='block';if(!e||!hol.contains(e))return;var b=e.closest('button,input');if(!b)return;if(b.tagName==='INPUT'){b.focus();return}b.classList.add('hit');setTimeout(function(){b.classList.remove('hit')},200);b.click()}
function handle(r,now){
  var L=r.landmarks&&r.landmarks[0];
  if(!L){cur.style.display='none';if(H.grab||H.pinch)relGrab();H.palmT=0;H.fistT=0;H.hist.length=0;return}
  var vw=vid.videoWidth||640,vh=vid.videoHeight||480;
  function d(a,b){return Math.hypot((L[a].x-L[b].x)*vw,(L[a].y-L[b].y)*vh)}
  var size=d(0,9)||1,pr=d(4,8)/size;
  var ext=[8,12,16,20].map(function(f){return d(0,f)>d(0,f-2)*1.12}),fold=[8,12,16,20].map(function(f){return d(0,f)<d(0,f-2)*1.0});
  var palm=ext.every(Boolean)&&pr>.55&&d(4,17)/size>.85,fist=fold.every(Boolean)&&d(4,10)/size<1.0;
  if(!H.pinch&&pr<.33)H.pinch=true;else if(H.pinch&&pr>.5)H.pinch=false;
  var tip=mapPt(H.pinch?{x:(L[4].x+L[8].x)/2,y:(L[4].y+L[8].y)/2}:L[8]);
  if(H.cur.x<0){H.cur.x=tip.x;H.cur.y=tip.y}else{H.cur.x+=(tip.x-H.cur.x)*.55;H.cur.y+=(tip.y-H.cur.y)*.55}
  var x=H.cur.x,y=H.cur.y;cur.style.display='block';cur.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)';
  cur.classList.toggle('pinch',H.pinch);cur.classList.toggle('palm',palm&&!H.pinch);
  /* pinch: grab & drag a panel, or a quick pinch = tap a button */
  if(H.pinch){
    if(!H.grab&&!H.tapT){var p=panelAt(x,y);if(p){H.grab={el:p,ox:x-p._x,oy:y-p._y,t:now,x0:x,y0:y,moved:0};p.classList.add('grab');setFocus(openPanels().indexOf(p))}else H.tapT={t:now,x:x,y:y}}
    if(H.grab){place(H.grab.el,x-H.grab.ox,y-H.grab.oy);H.grab.moved=Math.max(H.grab.moved,Math.hypot(x-H.grab.x0,y-H.grab.y0))}
    H.palmT=0;H.fistT=0;H.hist.length=0;return}
  if(H.grab){var g=H.grab;relGrab();if(g.moved<14&&now-g.t<450)tapAt(x,y);return}
  if(H.tapT){var tt=H.tapT;H.tapT=null;if(now-tt.t<600)tapAt(tt.x,tt.y)}
  if(now<H.cool){H.hist.length=0;return}
  /* swipe left / right: cycle focused panel */
  var w=mapPt(L[0]);H.hist.push({t:now,x:w.x,y:w.y});while(H.hist.length&&now-H.hist[0].t>450)H.hist.shift();
  if(H.hist.length>2&&!fist){var a=H.hist[0],dx=w.x-a.x,dy=w.y-a.y;if(Math.abs(dx)>innerWidth*.28&&Math.abs(dy)<innerHeight*.18){setFocus(H.focus+(dx>0?1:-1));var f=focused();toast('◀ '+(f?f.querySelector('.hp-h span').textContent.toUpperCase():'')+' ▶');H.cool=now+900;H.hist.length=0;H.palmT=0;return}}
  /* open palm held 1 s: show / hide panels */
  if(palm){if(!H.palmT||Math.hypot(w.x-H.palmX,w.y-H.palmY)>innerWidth*.08){H.palmT=now;H.palmX=w.x;H.palmY=w.y}else if(now-H.palmT>1000){togglePanels();H.cool=now+1500;H.palmT=0}}else H.palmT=0;
  /* fist: close the focused panel */
  if(fist){if(!H.fistT)H.fistT=now;else if(now-H.fistT>450){closePanel(focused());H.cool=now+1300;H.fistT=0}}else H.fistT=0;
}
/* on / off */
window.holoToggle=function(on){
  if(on===undefined)on=!H.on;if(on===H.on)return;
  if(on){H.on=true;hol.classList.add('show');document.body.classList.add('holo-on');panelsBox.classList.remove('hide');loadPos();dock();setFocus(0);H.missAt=0;holoData();clearInterval(H.dataT);H.dataT=setInterval(holoData,3000);
    pill('STARTING CAMERA…');sp('Holo mode on.');
    camStart().then(function(ok){if(!H.on)return;if(ok)gestStart();else if(!gestOn())pill('PANELS · TOUCH')})}
  else{H.on=false;gestStop();camStop();clearInterval(H.dataT);hol.classList.remove('show');document.body.classList.remove('holo-on');sp('Holo mode off.')}};
function pauseAll(){if(!H.on)return;gestStop();camStop()}
function resumeAll(){if(!H.on||H.stream)return;camStart().then(function(ok){if(ok&&H.on)gestStart()})}
document.addEventListener('visibilitychange',function(){if(document.hidden)pauseAll();else resumeAll()});
window.addEventListener('pagehide',pauseAll);
window.onNativePause=function(){pauseAll();WW.stop()};
var _nr=window.onNativeResume;window.onNativeResume=function(){try{_nr&&_nr()}catch(e){}resumeAll()};
window.addEventListener('resize',function(){if(H.on)plist().forEach(function(p){place(p,p._x,p._y)})});

/* ---------- tick ---------- */
function v34Tick(){if(document.hidden)return;var d=new Date();setG('sTime',(d.getHours()*60+d.getMinutes())/14.4);
  var b=null;try{b=hudBat}catch(e){}if(b&&b.pct!=null)setG('sBat',b.pct,b.pct<=20&&!b.chg);
  if(!IS_APP){hudSet('sRem',String(WR.all().length));wrCheck()}}
window.v34Tick=v34Tick;
setInterval(v34Tick,5000);document.addEventListener('visibilitychange',v34Tick);

/* ---------- boot ---------- */
gauges();settingsUI();
if(!IS_APP){WW.on=store.get('nvx_wwake')==='1'&&!!SR;try{var hb=document.querySelector('.welcome .hint');if(hb&&!SR)hb.textContent='Type a command, or tap ◈ HOLO for gestures.'}catch(e){}}
window.v34Boot(false);
var named=!!(nm()||store.get('nvx_named'));
if(named)hudGreet(true);else nameCard();
setTimeout(v34Tick,400);
if(store.get('nvx_holo_def')==='1')setTimeout(function(){holoToggle(true)},1800);
})();
