/* ============================================================
   نبيه — core: profiles, storage, ads, economy, navigation
   ============================================================ */
var APP={ name:CONFIG.game.name, latin:CONFIG.game.nameLatin, version:'3.0.0', total:CONFIG.game.totalLevels, perPage:48 };
var CATS=[
 {k:'logic', n:'ألغاز وذكاء',  ic:'g_sudoku'},
 {k:'color', n:'ألوان وسرعة',  ic:'g_match3'},
 {k:'words', n:'كلمات',        ic:'g_words'},
 {k:'know',  n:'معلومات',      ic:'g_know'}
];
var GAMES=[
 {c:'logic', k:'sudoku',  n:'سودوكو',        ic:'g_sudoku',  how:'عمّر الخانات الفارغة بالأرقام، بلا تكرار في نفس السطر، العمود، ولا المربّع.'},
 {c:'logic', k:'sequence',n:'كمّل التسلسل',   ic:'g_sequence',how:'شنوّا الرقم اللي يجي بعد؟ اختار الجواب الصحيح.'},
 {c:'logic', k:'memory',  n:'الذاكرة',        ic:'g_memory',  how:'قلّب البطاقات ولقّي كل زوج متشابه بأقلّ محاولات.'},
 {c:'logic', k:'lights',  n:'الأضواء',        ic:'g_lights',  how:'كل نقرة تبدّل الضوء والجيران. طفّي الأضواء الكلّ.'},
 {c:'logic', k:'slide',   n:'البازل المنزلق', ic:'g_slide',   how:'حرّك القطع حتى الأرقام ترجع مرتّبة من 1 للآخر.'},
 {c:'logic', k:'math',    n:'الهدف',          ic:'g_math',    how:'اختار العلامات (+ − ×) حتى الحساب يوصل للهدف. يتقرا من اليسار لليمين.'},
 {c:'logic', k:'nonogram',n:'بيكروس',         ic:'g_nonogram',how:'الأرقام تقول قدّاش خانة مليانة ورا بعضها في كل سطر وعمود.'},
 {c:'logic', k:'odd',     n:'الشكل الشاذ',    ic:'g_odd',     how:'لقّي الشكل الوحيد اللي يختلف على الباقي.'},
 {c:'color', k:'water',   n:'فرز الألوان',    ic:'g_water',   how:'صبّ الألوان حتى كل أنبوب يولّي بلون واحد. يتصبّ كان فوق نفس اللون ولا في أنبوب فارغ.'},
 {c:'color', k:'pipes',   n:'الأنابيب',       ic:'g_pipes',   how:'دوّر القطع حتى الأنابيب الكلّ يتوصّلوا ببعضهم بلا طرف مفتوح.'},
 {c:'logic', k:'maze',    n:'المتاهة',        ic:'g_maze',    how:'خرّج الكرة من المتاهة للمربّع الأخضر بأقلّ حركات.'},
 {c:'color', k:'simon',   n:'تسلسل الألوان',  ic:'g_simon',   how:'شوف ترتيب الألوان مليح، ومن بعد عاودو كيف ما هو.'},
 {c:'color', k:'match3',  n:'تطابق ثلاثة',    ic:'g_match3',  how:'بدّل زوز قطع جنب بعضهم باش تجمع ثلاثة ولا أكثر من نفس الشكل. وصّل للهدف قبل ما تخلص الحركات.'},
 {c:'color', k:'blast',   n:'الفرقعة',        ic:'g_blast',   how:'انقر على مجموعة قطع متشابهة وملصقة ببعضها باش تتفرقع. اجمع العدد المطلوب من الشكل المحدّد.'},
 {c:'color', k:'dots',    n:'ربط النقاط',     ic:'g_dots',    how:'اربط نقاط نفس الشكل وهي جنب بعضها في خطّ متواصل. كان دوّرت الخطّ ورجّعتو لنقطة فيه، يتمسحو الشكل الكلّ.'}
];
/* الألعاب الجديدة تتزاد من ملفّاتها الخاصّة بـaddGames() */
function addGames(list){ list.forEach(function(g){ GAMES.push(g); }); }
var TYPES=GAMES;                               /* اسم قديم، باقي خدّام */
function gameByKey(k){ for(var i=0;i<GAMES.length;i++) if(GAMES[i].k===k) return GAMES[i]; return GAMES[0]; }
function gamesOfCat(c){ return GAMES.filter(function(g){ return g.c===c; }); }
function gseed(k,n){
  var h=2166136261>>>0, str=k+'#'+n, i;
  for(i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619)>>>0; }
  return h>>>0;
}
/* كل لعبة عندها 1000 مستوى، والصعوبة تطلع شويّة بشويّة من 1 لـ1000 */
function levelInfo(g,n){
  if(typeof g==='number'){ n=g; g=(cur&&cur.g)||GAMES[0].k; }   /* توافق مع النداء القديم */
  return { g:g, n:n, type:gameByKey(g), idx:n-1, seed:gseed(g,n) };
}
/* ---------------- storage + profiles ---------------- */
var K_PROF='alf.profiles', K_CUR='alf.current', K_SAVE='alf.save.';
function lsGet(k,def){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):def; }catch(e){ return def; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
var profiles=[], me=null, S=null;
function freshSave(){ return { g:{}, last:GAMES[0].k, unlocked:1, stars:{}, coins:CONFIG.game.coinsStart, free:false, sound:true, bg3d:true, lastAd:0, sinceAd:0, played:0 }; }
/* تقدّم كل لعبة وحدها: u = آخر مستوى مفتوح، s = النجوم */
function gp(k){ if(!S.g[k]) S.g[k]={u:1,s:{}}; return S.g[k]; }
function gStars(k,n){ return gp(k).s[n]||0; }
function gDone(k){ return Object.keys(gp(k).s).length; }
function gReach(k){ return Math.min(APP.total, gp(k).u); }
function gameStars(k){ var t=0,o=gp(k).s; for(var n in o) t+=o[n]; return t; }
function isOpen(k,n){ if(typeof k==='number'){ n=k; k=(cur&&cur.g)||GAMES[0].k; } return S.free || n<=gp(k).u; }
/* ترحيل التقدّم القديم (كان 1000 مستوى مخلّطين) لكل لعبة وحدها */
function migrateSave(){
  if(S.__m3 || !S.stars || !Object.keys(S.stars).length){ S.__m3=1; return; }
  var old=['sudoku','sequence','memory','lights','slide','math','nonogram','odd','water','pipes','maze','simon','match3','blast','dots'];
  for(var key in S.stars){
    var n=+key; if(!n) continue;
    var k=old[(n-1)%old.length], lvl=Math.floor((n-1)/old.length)+1, st=S.stars[key];
    var g=gp(k);
    if((g.s[lvl]||0)<st) g.s[lvl]=st;
    if(g.u<=lvl) g.u=lvl+1;
  }
  S.__m3=1; saveGame();
}
function loadProfiles(){ profiles=lsGet(K_PROF,[]); }
function useProfile(id){
  me=profiles.filter(function(p){ return p.id===id; })[0]||null;
  if(!me) return false;
  lsSet(K_CUR,id);
  S=Object.assign(freshSave(), lsGet(K_SAVE+id,{}));
  S.stars=S.stars||{}; S.g=S.g||{};
  migrateSave();
  return true;
}
function saveGame(){ if(me) lsSet(K_SAVE+me.id,S); }
function createProfile(email,name){
  var id=(email||'guest').toLowerCase().trim()||'guest';
  if(!profiles.some(function(p){ return p.id===id; })){
    profiles.push({ id:id, email:email||'', name:name||'ضيف', created:Date.now() });
    lsSet(K_PROF,profiles);
  }
  useProfile(id);
}
function initials(){
  var s=((me&&(me.name||me.email))||'؟').trim();
  var c=s.charAt(0);
  return /[a-z]/i.test(c)? c.toUpperCase() : c;
}
function totalStars(){ var t=0,i; for(i=0;i<GAMES.length;i++) t+=gameStars(GAMES[i].k); return t; }
function doneCount(){ var t=0,i; for(i=0;i<GAMES.length;i++) t+=gDone(GAMES[i].k); return t; }
function allLevels(){ return GAMES.length*APP.total; }

/* ---------------- feedback: sound + haptics ---------------- */
var AC=null;
function beep(f,d,type,vol){
  if(!S||!S.sound) return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended') AC.resume();
    var o=AC.createOscillator(), g=AC.createGain();
    o.type=type||'sine'; o.frequency.value=f; g.gain.value=vol||.06;
    o.connect(g); g.connect(AC.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime+(d||.12));
    o.stop(AC.currentTime+(d||.13));
  }catch(e){}
}
function chime(){ [523,659,784,1047].forEach(function(f,i){ setTimeout(function(){ beep(f,.22,'triangle',.07); }, i*110); }); }
function buzz(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms||16); }catch(e){} }

/* ---------------- tiny DOM helpers ---------------- */
function $(s){ return document.querySelector(s); }
function EL(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
function btn(cls,html,fn){ var b=EL('button',cls); b.innerHTML=html; b.onclick=fn; return b; }
var tTimer=null;
function toast(msg){
  var t=$('#toast'); t.innerHTML='<span>'+msg+'</span>'; t.classList.remove('hidden');
  clearTimeout(tTimer); tTimer=setTimeout(function(){ t.classList.add('hidden'); },2000);
}
var lastFocus=null;
function openSheet(node,onClose){
  var ov=$('#ov'); ov.innerHTML=''; ov.appendChild(node); ov.classList.remove('hidden');
  lastFocus=document.activeElement;
  ov.onkeydown=function(e){ if(e.key==='Escape'&&onClose!==false) closeSheet(); };
  var f=ov.querySelector('button,input'); if(f) f.focus();
}
function closeSheet(){
  var ov=$('#ov'); ov.classList.add('hidden'); ov.innerHTML='';
  if(lastFocus && lastFocus.focus) try{ lastFocus.focus(); }catch(e){}
}
function sheet(title,bodyNodes,actions){
  var s=EL('div','sheet');
  if(title){ var h=EL('h2',null,title); s.appendChild(h); }
  (bodyNodes||[]).forEach(function(n){ s.appendChild(n); });
  (actions||[]).forEach(function(a){ s.appendChild(a); });
  return s;
}

/* ---------------- confetti ---------------- */
function confetti(){
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c=$('#confetti'), ctx=c.getContext('2d');
  c.width=innerWidth; c.height=innerHeight;
  var cols=['#6D3BF5','#F5A524','#EC4899','#0E9F6E','#2B8FE0'], ps=[];
  for(var i=0;i<90;i++) ps.push({ x:Math.random()*c.width, y:-20-Math.random()*c.height*.4,
    s:5+Math.random()*7, v:2+Math.random()*3.4, a:Math.random()*6.3, sp:(Math.random()-.5)*.25,
    col:cols[i%cols.length] });
  var t0=Date.now();
  (function loop(){
    ctx.clearRect(0,0,c.width,c.height);
    ps.forEach(function(p){
      p.y+=p.v; p.a+=p.sp; p.x+=Math.sin(p.a)*1.1;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a);
      ctx.fillStyle=p.col; ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); ctx.restore();
    });
    if(Date.now()-t0<2600) requestAnimationFrame(loop); else ctx.clearRect(0,0,c.width,c.height);
  })();
}

/* ---------------- ads ---------------- */
var Ads={
  native:false, plugin:null,
  REWARD_ID:CONFIG.ads.rewardedId,
  INTER_ID:CONFIG.ads.interId,
  async init(){
    try{
      if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob){
        this.plugin=window.Capacitor.Plugins.AdMob;
        await this.plugin.initialize({ initializeForTesting:CONFIG.ads.testMode });
        this.native=true;
      }
    }catch(e){ this.native=false; }
  },
  /* rewarded: resolves true when the user earned the reward */
  async rewarded(){
    if(this.native){
      try{
        await this.plugin.prepareRewardVideoAd({ adId:this.REWARD_ID, isTesting:CONFIG.ads.testMode });
        var rw=await this.plugin.showRewardVideoAd();
        return !!rw;
      }catch(e){ toast('الإعلان ما تحمّلش، جرّب مرّة أخرى'); return false; }
    }
    return await this.simulated('إعلان بمكافأة');
  },
  async interstitial(){
    if(!S) return;
    var now=Date.now();
    if(S.played<CONFIG.ads.firstAdAfterLevel) return;
    if(S.sinceAd<CONFIG.ads.levelsBetweenAds) return;
    if(now-S.lastAd<CONFIG.ads.minSecondsBetweenAds*1000) return;
    S.sinceAd=0; S.lastAd=now; saveGame();
    if(this.native){
      try{ await this.plugin.prepareInterstitial({ adId:this.INTER_ID, isTesting:CONFIG.ads.testMode });
           await this.plugin.showInterstitial(); }catch(e){}
    }
  },
  /* web fallback: a clearly-labelled mock ad so the flow can be tested without AdMob */
  simulated(label){
    return new Promise(function(resolve){
      var box=EL('div','adbox');
      box.innerHTML='<div class="tagline">'+label+' — نسخة تجريبية</div>'+
        '<div class="mock">إعلان</div><div class="adprog"><i></i></div>';
      var note=EL('p','muted'); note.style.fontSize='13px';
      note.textContent='في تطبيق الأندرويد هنا يظهر إعلان AdMob حقيقي.';
      var skip=btn('btn btn-primary', Icon('check')+'<span>خوذ المكافأة</span>', function(){ closeSheet(); resolve(true); });
      skip.disabled=true; skip.style.opacity=.5;
      var cancel=btn('btn btn-ghost','بطّل', function(){ closeSheet(); resolve(false); });
      openSheet(sheet('شوف إعلان قصير',[box,note],[skip,cancel]), false);
      var bar=box.querySelector('.adprog i'), p=0;
      var iv=setInterval(function(){
        p+=10; bar.style.width=p+'%';
        if(p>=100){ clearInterval(iv); skip.disabled=false; skip.style.opacity=1; skip.focus(); }
      },450);
    });
  }
};

/* ---------------- economy ---------------- */
var PRICE={ hint:CONFIG.game.priceHint, solve:CONFIG.game.priceSolve, adReward:CONFIG.game.adReward };
var syncTimer=null;
function syncSoon(){ if(!Cloud.on||!Cloud.token) return; clearTimeout(syncTimer);
  syncTimer=setTimeout(function(){ Cloud.push(S, me&&me.name); }, 4000); }
function addCoins(v){ S.coins=Math.max(0,S.coins+v); saveGame(); paintHUD(); }
function paintHUD(){
  var els=document.querySelectorAll('[data-coins]');
  Array.prototype.forEach.call(els,function(e){ e.innerHTML=Icon('coin')+'<span>'+S.coins+'</span>'; });
}
/* spend coins, or offer a rewarded ad when short. resolves true when paid */
function pay(cost,what){
  return new Promise(function(resolve){
    if(S.coins>=cost){ addCoins(-cost); resolve(true); return; }
    var p=EL('p','muted');
    p.textContent='ينقصك '+(cost-S.coins)+' عملة لـ'+what+'. تنجم تشوف إعلان قصير وتاخو '+PRICE.adReward+' عملة.';
    var a=btn('btn btn-gold', Icon('adplay')+'<span>شوف إعلان (+'+PRICE.adReward+')</span>', async function(){
      closeSheet();
      var ok=await Ads.rewarded();
      if(ok){ addCoins(PRICE.adReward); toast('+'+PRICE.adReward+' عملة'); 
        if(S.coins>=cost){ addCoins(-cost); resolve(true); return; } }
      resolve(false);
    });
    var c=btn('btn btn-ghost','مش توّا', function(){ closeSheet(); resolve(false); });
    openSheet(sheet('العملات ما كافياش',[p],[a,c]));
  });
}

/* ---------------- screens ---------------- */
function render(nodes){
  var app=$('#app'); app.innerHTML='';
  document.body.classList.remove('playing');
  var sec=EL('section','screen');
  nodes.forEach(function(n){ sec.appendChild(n); });
  app.appendChild(sec); window.scrollTo(0,0);
}
function hud(withBack,backFn,titleHtml){
  var bar=EL('div','hud');
  if(withBack) bar.appendChild(btn('iconbtn',Icon('back'),backFn));
  else { var av=EL('button','avatar'); av.textContent=initials(); av.onclick=openProfile; av.setAttribute('aria-label','حسابي'); bar.appendChild(av); }
  var t=EL('div','lvtitle'); t.innerHTML=titleHtml||''; t.style.flex='1'; bar.appendChild(t);
  var coins=EL('div','coin'); coins.setAttribute('data-coins','1'); coins.innerHTML=Icon('coin')+'<span>'+(S?S.coins:0)+'</span>';
  bar.appendChild(coins);
  return bar;
}
function logoImg(cls){ var i=EL('img',cls); i.src='assets/logo.svg'; i.alt=''; i.width=120; i.height=120; return i; }

/* --- auth: email + 6-digit code (Supabase) or local-only --- */
async function afterLogin(email,name){
  createProfile(email,name);
  if(Cloud.on && Cloud.token){
    var row=await Cloud.pull();
    var cloudDone=-1;
    if(row && row.progress){
      var pr=row.progress;
      cloudDone = pr.g ? Object.keys(pr.g).reduce(function(t,k){ return t+Object.keys(pr.g[k].s||{}).length; },0)
                       : (pr.stars? Object.keys(pr.stars).length : -1);
    }
    if(cloudDone > doneCount()){
      var keep=S.sound, k3=S.bg3d;
      S=Object.assign(freshSave(), row.progress); S.stars=S.stars||{}; S.g=S.g||{}; S.sound=keep; S.bg3d=k3;
      S.__m3=row.progress.__m3; migrateSave();
      saveGame(); toast('رجّعنالك تقدّمك من حسابك');
    } else { Cloud.push(S,name); }
  }
  screenHome();
}
function screenAuth(){
  var box=EL('div','center');
  var img=logoImg('mark'); img.style.width='92px'; img.style.height='92px'; box.appendChild(img);
  box.appendChild(EL('h1',null,APP.name));
  box.appendChild(EL('p','muted', Cloud.on
     ? 'دخّل إيمايلك، نبعثولك كود في الإيمايل، وتقدّمك يتسجّل في حسابك ويرجعلك في أي تليفون.'
     : 'دخّل إيمايلك باش تقدّمك ونجومك يتسجّلوا على هذا التليفون.'));

  var form=EL('form'); form.style.textAlign='start';
  var l1=EL('label','label','الإيمايل'); l1.setAttribute('for','in-mail');
  var mail=EL('input','input'); mail.id='in-mail'; mail.type='email'; mail.placeholder='exemple@mail.com'; mail.autocomplete='email'; mail.inputMode='email';
  var l2=EL('label','label','الاسم (اختياري)'); l2.setAttribute('for','in-name');
  var name=EL('input','input'); name.id='in-name'; name.type='text'; name.placeholder='اسمك'; name.autocomplete='name';
  var err=EL('div','err');
  var send=EL('button','btn btn-primary'); send.type='submit';
  send.innerHTML=Icon('mail')+'<span>'+(Cloud.on?'ابعثلي الكود':'ادخل والعب')+'</span>';
  form.append(l1,mail,l2,name,err,send);

  var step2=EL('div','hidden'); step2.style.textAlign='start';
  var l3=EL('label','label','الكود اللي وصلك في الإيمايل'); l3.setAttribute('for','in-code');
  var code=EL('input','input'); code.id='in-code'; code.type='text'; code.inputMode='numeric';
  code.autocomplete='one-time-code'; code.maxLength=10; code.placeholder='••••••';
  code.style.cssText+='letter-spacing:6px;text-align:center;font-size:24px;font-weight:800;direction:ltr';
  var err2=EL('div','err');
  var verify=btn('btn btn-primary',Icon('check')+'<span>تثبّت وادخل</span>',null);
  var again=btn('btn btn-ghost','عاود ابعث الكود',function(){ form.classList.remove('hidden'); step2.classList.add('hidden'); });
  step2.append(l3,code,err2,verify,again);

  form.onsubmit=async function(e){
    e.preventDefault();
    if(momSecret(mail.value, name.value)){ momSignIn(); return; }
    var v=mail.value.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ err.textContent='اكتب إيمايل صحيح، مثال: fatma@gmail.com'; mail.focus(); return; }
    if(!Cloud.on){ afterLogin(v, name.value.trim()||v.split('@')[0]); return; }
    send.disabled=true; err.textContent=''; send.innerHTML=Icon('restart')+'<span>نبعثو…</span>';
    var r=await Cloud.sendCode(v);
    send.disabled=false; send.innerHTML=Icon('mail')+'<span>ابعثلي الكود</span>';
    if(!r.ok){ err.textContent=r.error||'ما نجّمناش نبعثو الكود'; return; }
    form.classList.add('hidden'); step2.classList.remove('hidden');
    toast('بعثنالك كود لـ'+v); code.focus();
  };
  verify.onclick=async function(){
    var c=code.value.replace(/\D/g,'');
    if(c.length<6){ err2.textContent='اكتب الكود كامل كيف ما وصلك في الإيمايل'; return; }
    verify.disabled=true; err2.textContent=''; verify.innerHTML=Icon('restart')+'<span>نتثبّتو…</span>';
    var r=await Cloud.verifyCode(mail.value.trim().toLowerCase(), c);
    verify.disabled=false; verify.innerHTML=Icon('check')+'<span>تثبّت وادخل</span>';
    if(!r.ok){ err2.textContent=r.error||'الكود غالط'; return; }
    beep(700,.12);
    afterLogin(mail.value.trim().toLowerCase(), name.value.trim()||mail.value.split('@')[0]);
  };

  /* دخول بحساب خارجي */
  var social=EL('div','social');
  var provs=Cloud.on? Cloud.providers() : [];
  if(provs.length){
    var or=EL('div','or'); or.innerHTML='<span>ولا</span>'; social.appendChild(or);
    provs.forEach(function(pv){
      var label = pv==='google' ? 'متابعة بحساب Google' : pv==='facebook' ? 'متابعة بحساب Facebook' : 'متابعة بـ'+pv;
      var mark = pv==='google' ? '<img class="provlogo" src="assets/google.png" alt="" width="22" height="22">'
               : pv==='facebook' ? '<span class="fbmark">f</span>' : Icon('user');
      var b=btn('btn btn-prov prov-'+pv, mark+'<span>'+label+'</span>', async function(){
        b.disabled=true; var r=await Cloud.signInWithProvider(pv);
        if(!r||!r.ok){ b.disabled=false; toast(r&&r.error? r.error : 'الدخول ما خدمش'); }
      });
      social.appendChild(b);
    });
  }
  var guest=btn('btn btn-ghost','نلعب كضيف بلا إيمايل',function(){ createProfile('guest','ضيف'); screenHome(); });
  var note=EL('p','muted'); note.style.fontSize='13px';
  note.textContent = Cloud.on
    ? 'ما فماش كلمة سرّ — كود يوصلك في الإيمايل كل مرّة. تنجم تلعب بلا حساب برضو.'
    : 'التسجيل محلّي على التليفون — ما فماش حساب ولا كلمة سرّ.';
  render([box,form,step2,social,guest,note]);
  setTimeout(function(){ mail.focus(); },250);
}

/* --- دخول ماما: سرّي، ما يبانش لحتّى مستعمل آخر --- */
/* في صفحة الدخول العادية: خانة الإيمايل = Amel، خانة الاسم = Amel */
function momNorm(x){
  return String(x==null?'':x).trim().toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g,'')   /* تشكيل وتطويل */
    .replace(/[\u0622\u0623\u0625\u0671]/g,'\u0627'); /* آ أ إ ← ا */
}
function momSecret(a,b){
  var M=CONFIG.mom;
  if(!M || !M.enabled) return false;
  var u=momNorm(a), p=momNorm(b);
  if(!u || !p) return false;
  var names=(M.aliases||[M.user||M.name]).map(momNorm);
  return names.indexOf(u)>=0 && p===momNorm(M.password);
}
function momSignIn(){
  var M=CONFIG.mom;
  createProfile('mom-'+momNorm(M.user||M.name), M.name);
  if(M.coins) S.coins=Math.max(S.coins, M.coins);
  if(M.freePlay) S.free=true;
  saveGame(); beep(660,.12); setTimeout(function(){ beep(880,.18); },130);
  welcomeMom();
}
function welcomeMom(){
  var M=CONFIG.mom;
  confetti();
  var box=EL('div','momcard');
  box.innerHTML='<div class="momheart">❤</div>';
  var h=EL('h2',null,M.title);
  var p=EL('p','muted',M.message);
  var go=btn('btn btn-primary',Icon('play')+'<span>يالاه نلعبو</span>',function(){
    closeSheet(); openGame(S.last||GAMES[0].k);
  });
  var later=btn('btn','شوف المستويات',function(){ closeSheet(); openMap(); });
  openSheet(sheet(null,[box,h,p],[go,later]));
  screenHome();
}

/* --- home --- */
function gameCard(g){
  var done=gDone(g.k), reach=gReach(g.k);
  var b=EL('button','gcard');
  b.innerHTML=
    '<i class="gci">'+Icon(g.ic)+'</i>'+
    '<span class="gcn">'+g.n+'</span>'+
    '<span class="gcp"><i style="width:'+Math.min(100,done/APP.total*100)+'%"></i></span>'+
    '<span class="gcs">'+done+' / '+APP.total+'</span>';
  b.setAttribute('aria-label',g.n+' — سكّرت '+done+' مستوى من '+APP.total);
  b.onclick=function(){ openGame(g.k); };
  if(done) b.classList.add('started');
  if(reach>1 && !done) b.classList.add('started');
  return b;
}
function screenHome(){
  var h=hud(false,null,'<b>'+APP.name+'</b><small>'+(me?(me.name||me.email):'')+'</small>');
  var nodes=[h];
  var kb=kingBanner(); if(kb) nodes.push(kb);

  var hero=EL('div','homehead');
  hero.innerHTML='<b>'+GAMES.length+' لعبة</b><span>كل لعبة '+APP.total+' مستوى — من الساهل للصعيب</span>';
  nodes.push(hero);

  var stats=EL('div','stats');
  function stat(v,l){ var d=EL('div','stat'); d.innerHTML='<b>'+v+'</b><span>'+l+'</span>'; return d; }
  stats.append(stat(totalStars(),'نجوم'), stat(doneCount(),'مستويات'), stat(GAMES.length,'ألعاب'));
  nodes.push(stats);

  var lastG=gameByKey(S.last||GAMES[0].k);
  nodes.push(btn('btn btn-primary',Icon('play')+'<span>كمّل — '+lastG.n+' '+gReach(lastG.k)+'</span>',
    function(){ startLevel(lastG.k, gReach(lastG.k)); }));

  CATS.forEach(function(c){
    var list=gamesOfCat(c.k);
    if(!list.length) return;
    var t=EL('h2','cattitle'); t.innerHTML=Icon(c.ic)+'<span>'+c.n+'</span><i>'+list.length+'</i>';
    var grid=EL('div','gcards');
    list.forEach(function(g){ grid.appendChild(gameCard(g)); });
    nodes.push(t,grid);
  });

  nodes.push(btn('btn',Icon('cup')+'<span>المسابقة والترتيب</span>',openRanks));
  nodes.push(btn('btn btn-ghost',Icon('gear')+'<span>الإعدادات</span>',openSettings));
  render(nodes);
}

/* --- صفحة لعبة وحدة: 1000 مستوى --- */
var mapGame=null, mapPage=0;
function openGame(k){
  mapGame=k; S.last=k; saveGame();
  mapPage=Math.max(0,Math.floor((gReach(k)-1)/APP.perPage));
  screenMap();
}
function openMap(){ if(!mapGame) mapGame=(cur&&cur.g)||GAMES[0].k; screenMap(); }
function screenMap(){
  var g=gameByKey(mapGame), done=gDone(g.k);
  var h=hud(true,screenHome,'<b>'+g.n+'</b><small>'+done+' / '+APP.total+' · '+gameStars(g.k)+' نجمة</small>');
  h.insertBefore(btn('iconbtn',Icon('info'),function(){ openHow(g); }), h.lastChild);
  var bar=EL('div','progressbar'); bar.innerHTML='<i style="width:'+(done/APP.total*100)+'%"></i>';
  var pages=Math.ceil(APP.total/APP.perPage);
  if(mapPage>=pages) mapPage=pages-1;
  if(mapPage<0) mapPage=0;
  var grid=EL('div','levels');
  for(var n=mapPage*APP.perPage+1; n<=Math.min(APP.total,(mapPage+1)*APP.perPage); n++)(function(n){
    var st=gStars(g.k,n), open=isOpen(g.k,n);
    var b=EL('button','lv'+(st?' done':'')+(open?'':' locked')+(n===gp(g.k).u&&!st?' now':''));
    b.innerHTML=(open?Icon(g.ic):Icon('lock'))+'<span>'+n+'</span><span class="st">'+(st?'★'.repeat(st):'')+'</span>';
    b.setAttribute('aria-label','المستوى '+n+' — '+g.n);
    b.onclick=open? function(){ startLevel(g.k,n); } : function(){ toast('سكّر المستويات اللي قبل، ولا حلّ «لعب حرّ» من الإعدادات'); };
    grid.appendChild(b);
  })(n);
  var pager=EL('div','pager');
  pager.appendChild(btn('chip',Icon('back'),function(){ if(mapPage>0){ mapPage--; screenMap(); } }));
  pager.appendChild(EL('span',null,(mapPage*APP.perPage+1)+' – '+Math.min(APP.total,(mapPage+1)*APP.perPage)));
  pager.appendChild(btn('chip',Icon('fwd'),function(){ if(mapPage<pages-1){ mapPage++; screenMap(); } }));
  render([h,bar,grid,pager]);
}
function openHow(g){
  var p=EL('p',null,g.how);
  openSheet(sheet(g.n,[p],[btn('btn btn-primary','فهمت',closeSheet)]));
}

/* ============================================================
   المسابقة: نقاط الأسبوع والشهر + ملك الأسبوع
   ============================================================ */
function weekBucket(){
  if(!S.wk || S.wk.t!==weekTag()) S.wk={ t:weekTag(), s:0 };
  return S.wk;
}
function monthBucket(){
  if(!S.mo || S.mo.t!==monthTag()) S.mo={ t:monthTag(), s:0 };
  return S.mo;
}
/* كل مستوى جديد يجيب نقاط: النجوم × صعوبة المستوى */
function addCompScore(n,stars,first){
  if(!first) return 0;
  var pts=stars*(1+Math.floor(n/100));
  weekBucket().s+=pts; monthBucket().s+=pts;
  return pts;
}
var kingCache=null;
function kingBanner(){
  if(!CONFIG.supabase || !CONFIG.supabase.url) return null;
  var k=kingCache||lsGet('alf.king',null);
  if(!k || !k.name) { fetchKing(); return null; }
  var box=EL('div','king');
  var av=EL('div','kav');
  if(k.avatar && /^https?:/.test(k.avatar)){ var im=EL('img'); im.src=k.avatar; im.alt=''; av.appendChild(im); }
  else av.textContent=(k.name||'؟').trim().charAt(0);
  var tx=EL('div','ktx');
  tx.innerHTML='<b>'+esc(k.name)+'</b><span>ملك الأسبوع اللي فات · '+(k.score|0)+' نقطة</span>';
  var cr=EL('span','kcrown'); cr.innerHTML=Icon('crown');
  box.append(cr,av,tx);
  box.onclick=openRanks;
  return box;
}
function esc(x){ return String(x==null?'':x).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
async function fetchKing(){
  if(!Cloud.on) return;
  var k=await Cloud.king();
  if(k && k.name){ kingCache=k; lsSet('alf.king',k); if($('.home')||document.querySelector('.gcards')) screenHome(); }
}
var ranksKind='week';
function openRanks(){
  var h=EL('div');
  var chips=EL('div','chips');
  [['week','هذا الأسبوع'],['month','هذا الشهر'],['all','الكلّ']].forEach(function(p){
    chips.appendChild(btn('chip'+(ranksKind===p[0]?' on':''),p[1],function(){ ranksKind=p[0]; closeSheet(); openRanks(); }));
  });
  var mine=EL('p','muted');
  mine.innerHTML='نقاطك: <b>'+(ranksKind==='month'?monthBucket().s:ranksKind==='week'?weekBucket().s:totalStars())+'</b>'+
    (ranksKind==='all'?' نجمة':' نقطة');
  var list=EL('div','ranklist');
  list.innerHTML='<p class="muted">نجيبو الترتيب…</p>';
  var note=EL('p','muted');
  note.style.cssText='font-size:12px;margin-top:10px';
  note.textContent='كل مستوى جديد يجيب نقاط: كل ما يطلع المستوى، تطلع النقاط. الترتيب يتصفّر كل اثنين، والشهري أوّل كل شهر. اللي يجي أوّل يولّي ملك الأسبوع ويبان لكلّ اللاعبين في الصفحة الرئيسية.';
  h.append(chips,mine,list,note);
  openSheet(sheet('المسابقة',[h],[btn('btn btn-ghost','سكّر',closeSheet)]));
  loadRanks(list);
}
async function loadRanks(list){
  if(!Cloud.on || !Cloud.token){
    list.innerHTML='<p class="muted">لازم تدخل بالإيمايل باش تشارك في المسابقة وتبان في الترتيب.</p>';
    return;
  }
  var rows=await Cloud.ranks(ranksKind,50);
  if(!rows.length){ list.innerHTML='<p class="muted">مازال ما فماش نتائج. كون إنت الأوّل!</p>'; return; }
  list.innerHTML='';
  rows.forEach(function(x,i){
    var row=EL('div','rankrow'+(i<3?' top':''));
    var pos=EL('span','rpos',String(i+1));
    var av=EL('span','rav',(x.name||'؟').trim().charAt(0));
    var nm=EL('span','rname',x.name||'لاعب');
    var sc=EL('b','rscore',String(x.score));
    if(i===0) pos.innerHTML=Icon('crown');
    row.append(pos,av,nm,sc);
    list.appendChild(row);
  });
}

/* --- sheets: profile, settings, types --- */
function openProfile(){
  var box=EL('div','center');
  var av=EL('div','avatar'); av.textContent=initials();
  av.style.cssText+='width:76px;height:76px;border-radius:26px;font-size:28px;margin:0 auto 10px';
  box.appendChild(av);
  box.appendChild(EL('h2',null,(me.name||'لاعب')));
  var em=EL('p','muted',me.email||'حساب ضيف'); box.appendChild(em);
  var stats=EL('div','stats');
  function stat(v,l){ var d=EL('div','stat'); d.innerHTML='<b>'+v+'</b><span>'+l+'</span>'; return d; }
  stats.append(stat(totalStars(),'نجوم'), stat(doneCount(),'مستويات'), stat(S.coins,'عملات'));
  var sw=btn('btn',Icon('user')+'<span>بدّل الحساب</span>',function(){ closeSheet(); screenAuth(); });
  var out=btn('btn btn-ghost',Icon('logout')+'<span>خروج</span>',function(){
    lsSet(K_CUR,null); Cloud.signOut(); closeSheet(); me=null; screenAuth();
  });
  var sync=EL('p','muted'); sync.style.fontSize='13px';
  sync.textContent = Cloud.on ? (Cloud.token?'تقدّمك محفوظ في حسابك على السحابة ✓':'ما ينجّمش يتزامن — عاود الدخول بالإيمايل') : 'الحفظ محلّي على هذا التليفون';
  box.appendChild(sync);
  var cl=btn('btn btn-primary',Icon('check')+'<span>سكّر</span>',closeSheet);
  openSheet(sheet(null,[box,stats],[cl,sw,out]));
}
function toggleRow(label,on,fn,icon){
  var b=btn('btn',(icon?Icon(icon):'')+'<span>'+label+'</span><span style="margin-inline-start:auto;font-weight:800;color:'+(on?'var(--teal)':'var(--muted)')+'">'+(on?'مفعّل':'مطفي')+'</span>',fn);
  return b;
}
function openSettings(){
  var nodes=[];
  nodes.push(toggleRow('الصوت',S.sound,function(){ S.sound=!S.sound; saveGame(); closeSheet(); openSettings(); if(S.sound) beep(700,.1); },S.sound?'sound':'mute'));
  nodes.push(toggleRow('لعب حرّ (كل المستويات مفتوحة)',S.free,function(){ S.free=!S.free; saveGame(); closeSheet(); openSettings(); },'lock'));
  nodes.push(toggleRow('خلفية ثلاثية الأبعاد',S.bg3d!==false,function(){
    S.bg3d=(S.bg3d===false); saveGame(); if(window.BG3D) BG3D.set(S.bg3d!==false); closeSheet(); openSettings();
  },'g_pipes'));
  var armed=false;
  var reset=btn('btn btn-ghost',Icon('restart')+'<span>صفّر التقدّم</span>',function(){
    if(!armed){ armed=true; reset.querySelector('span').textContent='متأكّد؟ اضغط مرّة أخرى'; return; }
    var c=S.coins; S=freshSave(); S.coins=c; saveGame(); closeSheet(); toast('تصفّر التقدّم'); screenHome();
  });
  var v=EL('p','muted'); v.style.fontSize='13px'; v.textContent=APP.name+' · '+APP.latin+' — نسخة '+APP.version;
  var cl=btn('btn btn-primary',Icon('check')+'<span>سكّر</span>',closeSheet);
  openSheet(sheet('الإعدادات',nodes.concat([v]),[cl,reset]));
}
function openTypes(){
  var list=EL('div','list');
  TYPES.forEach(function(t){
    var d=EL('div');
    d.innerHTML=Icon(t.ic)+'<div><b>'+t.n+'</b><br>'+t.how+'</div>';
    list.appendChild(d);
  });
  var p=EL('p','muted'); p.textContent='كل نوع عندو أكثر من 80 مستوى، والصعوبة تزيد شويّة بشويّة.';
  openSheet(sheet('أنواع الألغاز',[p,list],[btn('btn btn-primary',Icon('check')+'<span>سكّر</span>',closeSheet)]));
}

/* ---------------- boot ---------------- */
/* ---------------- native glue (Android / Capacitor) ---------------- */
function nativeInit(){
  if(!window.Capacitor || !window.Capacitor.Plugins) return;
  var P=window.Capacitor.Plugins;
  try{ if(P.StatusBar){ P.StatusBar.setBackgroundColor({ color:'#6D3BF5' }); P.StatusBar.setStyle({ style:'DARK' }); } }catch(e){}
  try{ if(P.SplashScreen) setTimeout(function(){ P.SplashScreen.hide(); },700); }catch(e){}
  /* رجعة الدخول بحساب خارجي عبر الرابط العميق nabih://auth */
  try{
    if(P.App) P.App.addListener('appUrlOpen', function(data){
      if(!data || !data.url || data.url.indexOf('access_token=') < 0) return;
      try{ if(P.Browser) P.Browser.close(); }catch(e){}
      Cloud.captureFromUrl(data.url).then(function(u){
        if(u && u.email) afterLogin(u.email, u.name || u.email.split('@')[0]);
        else toast('ما نجّمناش نكملو الدخول');
      });
    });
  }catch(e){}

  /* hardware back button: sheet -> game -> map -> home -> exit */
  try{
    if(P.App) P.App.addListener('backButton',function(){
      if(!$('#ov').classList.contains('hidden')){ closeSheet(); return; }
      var inGame=!!$('#area');
      if(inGame){ openMap(); return; }
      if($('.levels')){ screenHome(); return; }
      P.App.exitApp();
    });
  }catch(e){}
}
function boot(){
  loadProfiles();
  Ads.init();
  nativeInit();
  Cloud.restore();
  var cur=lsGet(K_CUR,null);
  var ok=cur&&useProfile(cur);
  if(window.BG3D) BG3D.boot(!S || S.bg3d!==false);
  /* رجعة من Google/Facebook */
  if(Cloud.on && location.hash.indexOf('access_token=')>=0){
    Cloud.captureFromUrl().then(function(u){
      if(u && u.email){ afterLogin(u.email, u.name || u.email.split('@')[0]); }
    });
  }
  setTimeout(function(){
    var sp=$('#splash'); sp.classList.add('go');
    setTimeout(function(){ sp.classList.add('hidden'); },420);
    if(ok) screenHome(); else screenAuth();
  },1500);
  addEventListener('resize',function(){ var c=$('#confetti'); c.width=innerWidth; c.height=innerHeight; });
}
document.addEventListener('DOMContentLoaded',boot);
