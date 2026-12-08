/* ============================================================
   نبيه — Supabase (REST، بلا SDK): دخول بالإيمايل بكود + مزامنة الداتا
   كل شيء اختياري: إذا CONFIG.supabase فارغ، اللعبة تخدم محلّي عادي.
   ============================================================ */
var Cloud={
  get on(){ return !!(CONFIG.supabase.url && CONFIG.supabase.anonKey && CONFIG.supabase.otp); },
  token:null, userId:null, email:null,
  _k:'nabih.session',

  _url:function(p){ return CONFIG.supabase.url.replace(/\/+$/,'')+p; },
  _headers:function(auth){
    var h={ 'apikey':CONFIG.supabase.anonKey, 'Content-Type':'application/json' };
    if(auth&&this.token) h['Authorization']='Bearer '+this.token;
    return h;
  },
  restore:function(){
    try{
      var s=JSON.parse(localStorage.getItem(this._k)||'null');
      if(s&&s.token&&s.exp>Date.now()){ this.token=s.token; this.userId=s.userId; this.email=s.email; return true; }
    }catch(e){}
    return false;
  },
  _save:function(expiresIn){
    try{ localStorage.setItem(this._k, JSON.stringify({
      token:this.token, userId:this.userId, email:this.email,
      exp:Date.now()+((expiresIn||3600)*1000)
    })); }catch(e){}
  },
  signOut:function(){ this.token=this.userId=this.email=null; try{ localStorage.removeItem(this._k); }catch(e){} },

  /* 1) يبعث كود 6 أرقام للإيمايل */
  sendCode:async function(email){
    if(!this.on) return { ok:false, offline:true };
    try{
      var r=await fetch(this._url('/auth/v1/otp'),{
        method:'POST', headers:this._headers(false),
        body:JSON.stringify({ email:email, create_user:true })
      });
      if(r.ok) return { ok:true };
      var j=await r.json().catch(function(){ return {}; });
      return { ok:false, error:j.msg||j.error_description||j.message||('HTTP '+r.status) };
    }catch(e){ return { ok:false, error:'ما نجّمناش نوصلو للسيرفر' }; }
  },

  /* 2) يتثبّت من الكود ويرجّع الجلسة */
  verifyCode:async function(email,code){
    if(!this.on) return { ok:false, offline:true };
    try{
      var r=await fetch(this._url('/auth/v1/verify'),{
        method:'POST', headers:this._headers(false),
        body:JSON.stringify({ email:email, token:code, type:'email' })
      });
      var j=await r.json().catch(function(){ return {}; });
      if(r.ok && j.access_token){
        this.token=j.access_token; this.email=email;
        this.userId=(j.user&&j.user.id)||null;
        this._save(j.expires_in);
        return { ok:true };
      }
      return { ok:false, error:j.msg||j.error_description||'الكود غالط ولا فات وقتو' };
    }catch(e){ return { ok:false, error:'ما نجّمناش نوصلو للسيرفر' }; }
  },

  /* 2.b) دخول بحساب خارجي (Google / Facebook) */
  providers:function(){ return (CONFIG.supabase.providers||[]).filter(Boolean); },
  isNative:function(){ try{ return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }catch(e){ return false; } },
  oauthUrl:function(provider){
    /* في التطبيق: رابط عميق يرجّعنا للعبة. في الويب: نفس الصفحة */
    var redirect = this.isNative() ? 'nabih://auth' : (location.origin + location.pathname);
    return this._url('/auth/v1/authorize?provider=' + encodeURIComponent(provider) +
                     '&redirect_to=' + encodeURIComponent(redirect));
  },
  signInWithProvider:async function(provider){
    if(!this.on) return { ok:false, offline:true };
    var url = this.oauthUrl(provider);
    try{
      if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser){
        /* في تطبيق الأندرويد: متصفّح النظام (Google يرفض WebView) */
        await window.Capacitor.Plugins.Browser.open({ url:url, presentationStyle:'popover' });
        return { ok:true, external:true };
      }
      location.href = url;
      return { ok:true, redirect:true };
    }catch(e){ return { ok:false, error:'ما نجّمناش نفتحو صفحة الدخول' }; }
  },
  /* يلتقط الجلسة من الرابط بعد ما يرجع من Google/Facebook */
  captureFromUrl:async function(urlStr){
    var h = urlStr ? ('#' + (urlStr.split('#')[1] || '')) : (location.hash || '');
    if(h.indexOf('access_token=') < 0) return false;
    var q = new URLSearchParams(h.replace(/^#/,''));
    this.token = q.get('access_token');
    if(!this.token) return false;
    try{
      var r = await fetch(this._url('/auth/v1/user'), { headers:this._headers(true) });
      if(r.ok){
        var u = await r.json();
        this.userId = u.id; this.email = u.email || (u.user_metadata && u.user_metadata.email) || '';
        this._save(Number(q.get('expires_in')) || 3600);
        if(!urlStr) history.replaceState(null, '', location.pathname + location.search);
        return { email:this.email, name:(u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || '' };
      }
    }catch(e){}
    this.token = null;
    return false;
  },

  /* 3) يجيب داتا اللاعب من السحابة */
  pull:async function(){
    if(!this.on||!this.token) return null;
    try{
      var r=await fetch(this._url('/rest/v1/players?select=*&id=eq.'+this.userId),{ headers:this._headers(true) });
      if(!r.ok) return null;
      var rows=await r.json();
      return (rows&&rows[0])||null;
    }catch(e){ return null; }
  },

  /* 4) يحفظ داتا اللاعب (upsert) */
  push:async function(state,name){
    if(!this.on||!this.token||!this.userId) return false;
    var stars=0, done=0, g=state.g||{};
    for(var k in g){ var sm=g[k].s||{}; for(var n in sm){ stars+=sm[n]; done++; } }
    var body=[{
      id:this.userId, email:this.email, name:name||null,
      coins:state.coins|0, unlocked:state.unlocked|0,
      stars_total:stars, levels_done:done,
      week_tag:weekTag(), week_score:(state.wk&&state.wk.s)|0,
      month_tag:monthTag(), month_score:(state.mo&&state.mo.s)|0,
      avatar:(state.avatar||null),
      progress:state, updated_at:new Date().toISOString()
    }];
    try{
      var h=this._headers(true); h['Prefer']='resolution=merge-duplicates';
      var r=await fetch(this._url('/rest/v1/players?on_conflict=id'),{ method:'POST', headers:h, body:JSON.stringify(body) });
      return r.ok;
    }catch(e){ return false; }
  },

  /* 5) ترتيب أحسن اللاعبين (اختياري، يحتاج view عامّة) */
  leaderboard:async function(limit){
    if(!this.on) return [];
    try{
      var r=await fetch(this._url('/rest/v1/leaderboard?select=name,stars_total,levels_done&order=stars_total.desc&limit='+(limit||20)),
        { headers:this._headers(!!this.token) });
      return r.ok? await r.json() : [];
    }catch(e){ return []; }
  },

  /* 6) ترتيب الأسبوع / الشهر */
  ranks:async function(kind,limit){
    if(!this.on) return [];
    var view = kind==='month' ? 'rank_month' : kind==='all' ? 'leaderboard' : 'rank_week';
    var sel  = kind==='all' ? 'name,stars_total,levels_done' : 'name,avatar,score,levels_done,crowns';
    var ord  = kind==='all' ? 'stars_total.desc' : 'score.desc';
    try{
      var r=await fetch(this._url('/rest/v1/'+view+'?select='+sel+'&order='+ord+'&limit='+(limit||50)),
        { headers:this._headers(!!this.token) });
      if(!r.ok) return [];
      var rows=await r.json();
      return rows.map(function(x){ return { name:x.name, avatar:x.avatar||null,
        score:(x.score!=null?x.score:x.stars_total)|0, done:x.levels_done|0, crowns:x.crowns|0 }; });
    }catch(e){ return []; }
  },

  /* 7) ملك الأسبوع اللي فات */
  king:async function(){
    if(!this.on) return null;
    try{
      var r=await fetch(this._url('/rest/v1/king_last_week?select=name,avatar,score&limit=1'),
        { headers:this._headers(!!this.token) });
      if(!r.ok) return null;
      var rows=await r.json();
      return rows[0]||null;
    }catch(e){ return null; }
  }
};

/* وسم الأسبوع/الشهر بتوقيت تونس — الأسبوع يبدا نهار الاثنين */
function tunisNow(){ return new Date(Date.now()+ (new Date().getTimezoneOffset()+60)*60000); }
function weekTag(){
  var d=tunisNow(), t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));
  var day=(t.getUTCDay()+6)%7;                       /* الاثنين = 0 */
  t.setUTCDate(t.getUTCDate()-day+3);                /* الخميس متاع نفس الأسبوع */
  var first=new Date(Date.UTC(t.getUTCFullYear(),0,4));
  var wk=1+Math.round(((t-first)/86400000 - 3 + ((first.getUTCDay()+6)%7))/7);
  return t.getUTCFullYear()+'-W'+(wk<10?'0':'')+wk;
}
function monthTag(){ var d=tunisNow(); return d.getFullYear()+'-'+(d.getMonth()<9?'0':'')+(d.getMonth()+1); }
