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
    var body=[{
      id:this.userId, email:this.email, name:name||null,
      coins:state.coins|0, unlocked:state.unlocked|0,
      stars_total:Object.keys(state.stars||{}).reduce(function(a,k){ return a+state.stars[k]; },0),
      levels_done:Object.keys(state.stars||{}).length,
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
  }
};
