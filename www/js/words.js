/* ============================================================
   نبيه — ألعاب الكلمات: قاموس عربي + 3 ألعاب
   كل كلمة: w = الكلمة، t = الموضوع (يتستعمل كتلميح)
   ============================================================ */
var WORDS=[
/* حيوانات */
{w:'قط',t:'حيوانات'},{w:'كلب',t:'حيوانات'},{w:'أسد',t:'حيوانات'},{w:'فيل',t:'حيوانات'},{w:'نمر',t:'حيوانات'},
{w:'دب',t:'حيوانات'},{w:'ذئب',t:'حيوانات'},{w:'ثعلب',t:'حيوانات'},{w:'أرنب',t:'حيوانات'},{w:'حصان',t:'حيوانات'},
{w:'جمل',t:'حيوانات'},{w:'بقرة',t:'حيوانات'},{w:'خروف',t:'حيوانات'},{w:'ماعز',t:'حيوانات'},{w:'دجاجة',t:'حيوانات'},
{w:'حمامة',t:'حيوانات'},{w:'نسر',t:'حيوانات'},{w:'بومة',t:'حيوانات'},{w:'غراب',t:'حيوانات'},{w:'سمكة',t:'حيوانات'},
{w:'حوت',t:'حيوانات'},{w:'قرش',t:'حيوانات'},{w:'سلحفاة',t:'حيوانات'},{w:'ثعبان',t:'حيوانات'},{w:'عقرب',t:'حيوانات'},
{w:'نحلة',t:'حيوانات'},{w:'فراشة',t:'حيوانات'},{w:'نملة',t:'حيوانات'},{w:'عنكبوت',t:'حيوانات'},{w:'غزال',t:'حيوانات'},
{w:'زرافة',t:'حيوانات'},{w:'قرد',t:'حيوانات'},{w:'تمساح',t:'حيوانات'},{w:'بطريق',t:'حيوانات'},{w:'دلفين',t:'حيوانات'},
/* فواكه وخضر */
{w:'تفاح',t:'فواكه'},{w:'موز',t:'فواكه'},{w:'عنب',t:'فواكه'},{w:'برتقال',t:'فواكه'},{w:'ليمون',t:'فواكه'},
{w:'بطيخ',t:'فواكه'},{w:'فراولة',t:'فواكه'},{w:'خوخ',t:'فواكه'},{w:'تين',t:'فواكه'},{w:'رمان',t:'فواكه'},
{w:'تمر',t:'فواكه'},{w:'مشمش',t:'فواكه'},{w:'كرز',t:'فواكه'},{w:'أناناس',t:'فواكه'},{w:'مانجو',t:'فواكه'},
{w:'طماطم',t:'خضر'},{w:'بطاطا',t:'خضر'},{w:'جزر',t:'خضر'},{w:'بصل',t:'خضر'},{w:'ثوم',t:'خضر'},
{w:'خيار',t:'خضر'},{w:'فلفل',t:'خضر'},{w:'باذنجان',t:'خضر'},{w:'خس',t:'خضر'},{w:'ملفوف',t:'خضر'},
{w:'سبانخ',t:'خضر'},{w:'قرع',t:'خضر'},{w:'فول',t:'خضر'},{w:'عدس',t:'خضر'},{w:'حمص',t:'خضر'},
/* جسم الإنسان */
{w:'يد',t:'جسم'},{w:'رجل',t:'جسم'},{w:'عين',t:'جسم'},{w:'أذن',t:'جسم'},{w:'أنف',t:'جسم'},
{w:'فم',t:'جسم'},{w:'سن',t:'جسم'},{w:'لسان',t:'جسم'},{w:'رأس',t:'جسم'},{w:'شعر',t:'جسم'},
{w:'قلب',t:'جسم'},{w:'رئة',t:'جسم'},{w:'كبد',t:'جسم'},{w:'كلية',t:'جسم'},{w:'معدة',t:'جسم'},
{w:'دماغ',t:'جسم'},{w:'عظم',t:'جسم'},{w:'جلد',t:'جسم'},{w:'كتف',t:'جسم'},{w:'ركبة',t:'جسم'},
{w:'أصبع',t:'جسم'},{w:'ظهر',t:'جسم'},{w:'صدر',t:'جسم'},{w:'عنق',t:'جسم'},{w:'دم',t:'جسم'},
/* بيت */
{w:'باب',t:'البيت'},{w:'شباك',t:'البيت'},{w:'كرسي',t:'البيت'},{w:'طاولة',t:'البيت'},{w:'سرير',t:'البيت'},
{w:'خزانة',t:'البيت'},{w:'مرآة',t:'البيت'},{w:'سجاد',t:'البيت'},{w:'وسادة',t:'البيت'},{w:'غطاء',t:'البيت'},
{w:'ملعقة',t:'البيت'},{w:'شوكة',t:'البيت'},{w:'سكين',t:'البيت'},{w:'صحن',t:'البيت'},{w:'كأس',t:'البيت'},
{w:'قدر',t:'البيت'},{w:'مكنسة',t:'البيت'},{w:'ثلاجة',t:'البيت'},{w:'فرن',t:'البيت'},{w:'مصباح',t:'البيت'},
{w:'مفتاح',t:'البيت'},{w:'ستارة',t:'البيت'},{w:'حائط',t:'البيت'},{w:'سقف',t:'البيت'},{w:'درج',t:'البيت'},
/* مدرسة */
{w:'قلم',t:'المدرسة'},{w:'كتاب',t:'المدرسة'},{w:'دفتر',t:'المدرسة'},{w:'محفظة',t:'المدرسة'},{w:'ممحاة',t:'المدرسة'},
{w:'مسطرة',t:'المدرسة'},{w:'سبورة',t:'المدرسة'},{w:'معلم',t:'المدرسة'},{w:'تلميذ',t:'المدرسة'},{w:'درس',t:'المدرسة'},
{w:'امتحان',t:'المدرسة'},{w:'حساب',t:'المدرسة'},{w:'قراءة',t:'المدرسة'},{w:'كتابة',t:'المدرسة'},{w:'مكتبة',t:'المدرسة'},
/* طبيعة */
{w:'شمس',t:'طبيعة'},{w:'قمر',t:'طبيعة'},{w:'نجم',t:'طبيعة'},{w:'سماء',t:'طبيعة'},{w:'سحاب',t:'طبيعة'},
{w:'مطر',t:'طبيعة'},{w:'ثلج',t:'طبيعة'},{w:'ريح',t:'طبيعة'},{w:'رعد',t:'طبيعة'},{w:'برق',t:'طبيعة'},
{w:'بحر',t:'طبيعة'},{w:'نهر',t:'طبيعة'},{w:'جبل',t:'طبيعة'},{w:'صحراء',t:'طبيعة'},{w:'غابة',t:'طبيعة'},
{w:'شجرة',t:'طبيعة'},{w:'وردة',t:'طبيعة'},{w:'ورقة',t:'طبيعة'},{w:'عشب',t:'طبيعة'},{w:'رمل',t:'طبيعة'},
{w:'حجر',t:'طبيعة'},{w:'تراب',t:'طبيعة'},{w:'ماء',t:'طبيعة'},{w:'نار',t:'طبيعة'},{w:'هواء',t:'طبيعة'},
/* مهن */
{w:'طبيب',t:'مهن'},{w:'مهندس',t:'مهن'},{w:'فلاح',t:'مهن'},{w:'خباز',t:'مهن'},{w:'نجار',t:'مهن'},
{w:'حداد',t:'مهن'},{w:'صياد',t:'مهن'},{w:'طباخ',t:'مهن'},{w:'سائق',t:'مهن'},{w:'شرطي',t:'مهن'},
{w:'ممرض',t:'مهن'},{w:'محامي',t:'مهن'},{w:'تاجر',t:'مهن'},{w:'خياط',t:'مهن'},{w:'بناء',t:'مهن'},
/* نقل */
{w:'سيارة',t:'نقل'},{w:'دراجة',t:'نقل'},{w:'طائرة',t:'نقل'},{w:'قطار',t:'نقل'},{w:'سفينة',t:'نقل'},
{w:'قارب',t:'نقل'},{w:'حافلة',t:'نقل'},{w:'شاحنة',t:'نقل'},{w:'مترو',t:'نقل'},{w:'طريق',t:'نقل'},
/* ملابس */
{w:'قميص',t:'ملابس'},{w:'سروال',t:'ملابس'},{w:'حذاء',t:'ملابس'},{w:'جورب',t:'ملابس'},{w:'قبعة',t:'ملابس'},
{w:'معطف',t:'ملابس'},{w:'وشاح',t:'ملابس'},{w:'حزام',t:'ملابس'},{w:'فستان',t:'ملابس'},{w:'نظارة',t:'ملابس'},
/* أكل */
{w:'خبز',t:'أكل'},{w:'حليب',t:'أكل'},{w:'جبن',t:'أكل'},{w:'زبدة',t:'أكل'},{w:'عسل',t:'أكل'},
{w:'زيت',t:'أكل'},{w:'ملح',t:'أكل'},{w:'سكر',t:'أكل'},{w:'أرز',t:'أكل'},{w:'لحم',t:'أكل'},
{w:'سمك',t:'أكل'},{w:'بيض',t:'أكل'},{w:'شاي',t:'أكل'},{w:'قهوة',t:'أكل'},{w:'عصير',t:'أكل'},
{w:'حساء',t:'أكل'},{w:'سلطة',t:'أكل'},{w:'معجون',t:'أكل'},{w:'دقيق',t:'أكل'},{w:'حلوى',t:'أكل'},
/* عائلة ومجتمع */
{w:'أم',t:'عائلة'},{w:'أب',t:'عائلة'},{w:'أخ',t:'عائلة'},{w:'أخت',t:'عائلة'},{w:'جد',t:'عائلة'},
{w:'جدة',t:'عائلة'},{w:'عم',t:'عائلة'},{w:'خال',t:'عائلة'},{w:'ابن',t:'عائلة'},{w:'بنت',t:'عائلة'},
{w:'صديق',t:'عائلة'},{w:'جار',t:'عائلة'},{w:'عروس',t:'عائلة'},{w:'طفل',t:'عائلة'},{w:'عائلة',t:'عائلة'},
/* مدن ودول */
{w:'تونس',t:'مدن ودول'},{w:'سوسة',t:'مدن ودول'},{w:'صفاقس',t:'مدن ودول'},{w:'بنزرت',t:'مدن ودول'},{w:'قابس',t:'مدن ودول'},
{w:'نابل',t:'مدن ودول'},{w:'القيروان',t:'مدن ودول'},{w:'المنستير',t:'مدن ودول'},{w:'مصر',t:'مدن ودول'},{w:'الجزائر',t:'مدن ودول'},
{w:'المغرب',t:'مدن ودول'},{w:'ليبيا',t:'مدن ودول'},{w:'لبنان',t:'مدن ودول'},{w:'سوريا',t:'مدن ودول'},{w:'العراق',t:'مدن ودول'},
{w:'قطر',t:'مدن ودول'},{w:'عمان',t:'مدن ودول'},{w:'باريس',t:'مدن ودول'},{w:'روما',t:'مدن ودول'},{w:'لندن',t:'مدن ودول'},
/* رياضة */
{w:'كرة',t:'رياضة'},{w:'ملعب',t:'رياضة'},{w:'حكم',t:'رياضة'},{w:'فريق',t:'رياضة'},{w:'هدف',t:'رياضة'},
{w:'سباحة',t:'رياضة'},{w:'جري',t:'رياضة'},{w:'قفز',t:'رياضة'},{w:'ملاكمة',t:'رياضة'},{w:'بطولة',t:'رياضة'},
/* ألوان وأشكال */
{w:'أحمر',t:'ألوان'},{w:'أزرق',t:'ألوان'},{w:'أخضر',t:'ألوان'},{w:'أصفر',t:'ألوان'},{w:'أبيض',t:'ألوان'},
{w:'أسود',t:'ألوان'},{w:'بني',t:'ألوان'},{w:'وردي',t:'ألوان'},{w:'رمادي',t:'ألوان'},{w:'برتقالي',t:'ألوان'},
{w:'مربع',t:'أشكال'},{w:'دائرة',t:'أشكال'},{w:'مثلث',t:'أشكال'},{w:'مستطيل',t:'أشكال'},{w:'نجمة',t:'أشكال'},
/* وقت */
{w:'يوم',t:'وقت'},{w:'ليل',t:'وقت'},{w:'نهار',t:'وقت'},{w:'صباح',t:'وقت'},{w:'مساء',t:'وقت'},
{w:'أسبوع',t:'وقت'},{w:'شهر',t:'وقت'},{w:'سنة',t:'وقت'},{w:'ساعة',t:'وقت'},{w:'دقيقة',t:'وقت'},
{w:'ربيع',t:'وقت'},{w:'صيف',t:'وقت'},{w:'خريف',t:'وقت'},{w:'شتاء',t:'وقت'},{w:'أمس',t:'وقت'},
/* أدوات وتكنولوجيا */
{w:'هاتف',t:'أدوات'},{w:'حاسوب',t:'أدوات'},{w:'شاشة',t:'أدوات'},{w:'بطارية',t:'أدوات'},{w:'كاميرا',t:'أدوات'},
{w:'مذياع',t:'أدوات'},{w:'طابعة',t:'أدوات'},{w:'سماعة',t:'أدوات'},{w:'مروحة',t:'أدوات'},
{w:'مطرقة',t:'أدوات'},{w:'مسمار',t:'أدوات'},{w:'منشار',t:'أدوات'},{w:'سلم',t:'أدوات'},{w:'حبل',t:'أدوات'},
/* صفات وأفعال */
{w:'كبير',t:'صفات'},{w:'صغير',t:'صفات'},{w:'طويل',t:'صفات'},{w:'قصير',t:'صفات'},{w:'سريع',t:'صفات'},
{w:'بطيء',t:'صفات'},{w:'جميل',t:'صفات'},{w:'نظيف',t:'صفات'},{w:'قوي',t:'صفات'},{w:'ضعيف',t:'صفات'},
{w:'سعيد',t:'صفات'},{w:'حزين',t:'صفات'},{w:'بارد',t:'صفات'},{w:'ساخن',t:'صفات'},{w:'ثقيل',t:'صفات'},
{w:'خفيف',t:'صفات'},{w:'قديم',t:'صفات'},{w:'جديد',t:'صفات'},{w:'غالي',t:'صفات'},{w:'رخيص',t:'صفات'},
{w:'كتب',t:'أفعال'},{w:'قرأ',t:'أفعال'},{w:'أكل',t:'أفعال'},{w:'شرب',t:'أفعال'},{w:'نام',t:'أفعال'},
{w:'لعب',t:'أفعال'},{w:'مشى',t:'أفعال'},{w:'ركض',t:'أفعال'},{w:'ضحك',t:'أفعال'},{w:'بكى',t:'أفعال'},
{w:'فتح',t:'أفعال'},{w:'غلق',t:'أفعال'},{w:'سمع',t:'أفعال'},{w:'شاهد',t:'أفعال'},{w:'تكلم',t:'أفعال'},
{w:'جلس',t:'أفعال'},{w:'وقف',t:'أفعال'},{w:'صعد',t:'أفعال'},{w:'نزل',t:'أفعال'},{w:'سافر',t:'أفعال'},
/* مفاهيم */
{w:'علم',t:'مفاهيم'},{w:'عقل',t:'مفاهيم'},{w:'ذكاء',t:'مفاهيم'},{w:'صبر',t:'مفاهيم'},{w:'أمل',t:'مفاهيم'},
{w:'حب',t:'مفاهيم'},{w:'سلام',t:'مفاهيم'},{w:'حرية',t:'مفاهيم'},{w:'عدل',t:'مفاهيم'},{w:'صدق',t:'مفاهيم'},
{w:'شجاعة',t:'مفاهيم'},{w:'كرم',t:'مفاهيم'},{w:'نجاح',t:'مفاهيم'},{w:'خيال',t:'مفاهيم'},{w:'ذاكرة',t:'مفاهيم'},
{w:'حكاية',t:'مفاهيم'},{w:'لغة',t:'مفاهيم'},{w:'ثقافة',t:'مفاهيم'},{w:'تاريخ',t:'مفاهيم'},{w:'مستقبل',t:'مفاهيم'}
];
var AR_LETTERS='ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');

/* كلمة حسب صعوبة المستوى: كل ما يطلع المستوى، تطول الكلمة */
function pickWord(r,idx,minLen,maxLen){
  var t=diff(idx);
  var lo = minLen || (t<.2?3 : t<.45?3 : t<.7?4 : 5);
  var hi = maxLen || (t<.2?4 : t<.45?5 : t<.7?6 : 9);
  var pool=WORDS.filter(function(x){ return x.w.length>=lo && x.w.length<=hi; });
  if(!pool.length) pool=WORDS;
  return pool[ri(r,pool.length)];
}
function wordsOfTheme(r,theme,count,lo,hi){
  var pool=WORDS.filter(function(x){ return x.t===theme && x.w.length>=lo && x.w.length<=hi; });
  var out=[], used={};
  while(out.length<count && pool.length){
    var i=ri(r,pool.length);
    if(!used[pool[i].w]){ used[pool[i].w]=1; out.push(pool[i].w); }
    else { pool.splice(i,1); }
  }
  return out;
}
function themes(){
  var seen={}, out=[];
  WORDS.forEach(function(x){ if(!seen[x.t]){ seen[x.t]=1; out.push(x.t); } });
  return out;
}

/* ---------- المولّدات ---------- */
function genAnagram(r,idx){
  var it=pickWord(r,idx), w=it.w, letters=w.split(''), order, i, j, t;
  do{
    order=letters.slice();
    for(i=order.length-1;i>0;i--){ j=ri(r,i+1); t=order[i]; order[i]=order[j]; order[j]=t; }
  } while(order.join('')===w && w.length>2);
  return { word:w, theme:it.t, tiles:order };
}
function genMissing(r,idx){
  var it=pickWord(r,idx), w=it.w, n=w.length;
  var t=diff(idx), holes=Math.max(1,Math.min(n-1, 1+Math.round(t*2)));
  var pos=[], i;
  while(pos.length<holes){ var p=ri(r,n); if(pos.indexOf(p)<0) pos.push(p); }
  pos.sort(function(a,b){ return a-b; });
  var need=pos.map(function(p){ return w.charAt(p); });
  var opts=need.slice(), extra=Math.max(2,Math.round(2+t*3));
  while(opts.length<need.length+extra){
    var L=AR_LETTERS[ri(r,AR_LETTERS.length)];
    if(opts.indexOf(L)<0) opts.push(L);
  }
  for(i=opts.length-1;i>0;i--){ var j=ri(r,i+1), x=opts[i]; opts[i]=opts[j]; opts[j]=x; }
  return { word:w, theme:it.t, pos:pos, opts:opts };
}
function genWordSearch(r,idx){
  var t=diff(idx);
  var N = t<.35?6 : t<.7?7 : 8;        /* الخانات تبقى كبيرة كفاية للصبع */
  var count = 3+Math.round(t*4);
  var th=themes()[ri(r,themes().length)];
  var words=wordsOfTheme(r,th,count,3,Math.min(N,6));
  if(words.length<3){ th='حيوانات'; words=wordsOfTheme(r,th,4,3,Math.min(N,6)); }
  var grid=new Array(N*N), placed=[], i;
  for(i=0;i<grid.length;i++) grid[i]='';
  var dirs=[[1,0],[0,1],[1,1],[1,-1]];
  words.forEach(function(w){
    var tries=0, ok=false;
    while(tries++<160 && !ok){
      var d=dirs[ri(r,dirs.length)], x=ri(r,N), y=ri(r,N), k, cx, cy, fit=true;
      for(k=0;k<w.length;k++){
        cx=x+d[0]*k; cy=y+d[1]*k;
        if(cx<0||cy<0||cx>=N||cy>=N){ fit=false; break; }
        var c=grid[cy*N+cx];
        if(c && c!==w.charAt(k)){ fit=false; break; }
      }
      if(!fit) continue;
      for(k=0;k<w.length;k++){ grid[(y+d[1]*k)*N+(x+d[0]*k)]=w.charAt(k); }
      placed.push({ w:w, x:x, y:y, dx:d[0], dy:d[1] });
      ok=true;
    }
  });
  for(i=0;i<grid.length;i++) if(!grid[i]) grid[i]=AR_LETTERS[ri(r,AR_LETTERS.length)];
  return { N:N, grid:grid, words:placed.map(function(p){ return p.w; }), places:placed, theme:th };
}

/* ============================================================
   واجهات ألعاب الكلمات
   ============================================================ */
function wordSlots(n){
  var row=EL('div','wslots'), i, a=[];
  for(i=0;i<n;i++){ var s=EL('span','wslot'); row.appendChild(s); a.push(s); }
  return { row:row, slots:a };
}

/* ---------------- حروف مبعثرة ---------------- */
PUZZLES.anagram=function(r,idx,area,foot,api){
  var G=genAnagram(r,idx), w=G.word, n=w.length;
  var S2=wordSlots(n), filled=new Array(n), from=new Array(n), done=false;
  var hint=EL('p','muted'); hint.className='wtheme'; hint.textContent='الموضوع: '+G.theme;
  var tiles=EL('div','wtiles'), tbtn=[];
  G.tiles.forEach(function(ch,i){
    var b=btn('wtile',ch,function(){ place(i); });
    b.dataset.i=i; tiles.appendChild(b); tbtn.push(b);
  });
  S2.slots.forEach(function(s,i){ s.onclick=function(){ pull(i); }; });
  function place(ti){
    if(done||tbtn[ti].classList.contains('used')) return;
    var k=filled.indexOf(undefined);
    for(k=0;k<n;k++) if(!filled[k]) break;
    if(k>=n) return;
    filled[k]=G.tiles[ti]; from[k]=ti;
    tbtn[ti].classList.add('used'); beep(480,.05); paint(); check();
  }
  function pull(k){
    if(done||!filled[k]) return;
    tbtn[from[k]].classList.remove('used');
    filled[k]=null; from[k]=null; beep(320,.05); paint();
  }
  function paint(){
    S2.slots.forEach(function(s,i){ s.textContent=filled[i]||''; s.classList.toggle('on',!!filled[i]); });
  }
  function check(){
    for(var i=0;i<n;i++) if(!filled[i]) return;
    if(filled.join('')===w){ done=true; api.win(3,'الكلمة: '+w); }
    else { buzz(22); beep(190,.1); S2.row.classList.add('shake'); toast('موش هي، عاود رتّب'); setTimeout(function(){ S2.row.classList.remove('shake'); },420); }
  }
  area.append(hint,S2.row,tiles);
  return {
    hint:function(){
      for(var k=0;k<n;k++) if(!filled[k]) break;
      if(k>=n) return;
      var want=w.charAt(k), ti=-1;
      for(var i=0;i<G.tiles.length;i++) if(G.tiles[i]===want && !tbtn[i].classList.contains('used')){ ti=i; break; }
      if(ti<0) return;
      place(ti); tbtn[ti].classList.add('tip');
    },
    solve:function(){
      for(var k=0;k<n;k++) if(filled[k]) pull(k);
      (function step(k){
        if(k>=n){ check(); return; }
        var want=w.charAt(k), ti=-1;
        for(var i=0;i<G.tiles.length;i++) if(G.tiles[i]===want && !tbtn[i].classList.contains('used')){ ti=i; break; }
        if(ti>=0) place(ti);
        setTimeout(function(){ step(k+1); },170);
      })(0);
    }
  };
};

/* ---------------- أكمل الكلمة ---------------- */
PUZZLES.missing=function(r,idx,area,foot,api){
  var G=genMissing(r,idx), w=G.word, n=w.length, done=false;
  var fill={}, next=0;
  var hint=EL('p','wtheme'); hint.textContent='الموضوع: '+G.theme;
  var row=EL('div','wslots'), cells=[];
  for(var i=0;i<n;i++)(function(i){
    var isHole=G.pos.indexOf(i)>=0;
    var s=EL('span','wslot'+(isHole?' hole':' fixed'));
    s.textContent=isHole?'':w.charAt(i);
    if(isHole) s.onclick=function(){ clearFrom(i); };
    row.appendChild(s); cells.push(s);
  })(i);
  var opts=EL('div','wtiles'), obtn=[];
  G.opts.forEach(function(ch,i){
    var b=btn('wtile',ch,function(){ put(i,ch); });
    opts.appendChild(b); obtn.push(b);
  });
  function put(oi,ch){
    if(done||next>=G.pos.length||obtn[oi].classList.contains('used')) return;
    var p=G.pos[next];
    fill[p]={ ch:ch, oi:oi };
    cells[p].textContent=ch; cells[p].classList.add('on');
    obtn[oi].classList.add('used');
    next++; beep(470,.05); check();
  }
  function clearFrom(p){
    if(done||!fill[p]) return;
    for(var k=G.pos.length-1;k>=0;k--){
      var q=G.pos[k];
      if(!fill[q]) continue;
      obtn[fill[q].oi].classList.remove('used');
      cells[q].textContent=''; cells[q].classList.remove('on');
      delete fill[q]; next=k;
      if(q===p) break;
    }
    beep(320,.05);
  }
  function check(){
    if(next<G.pos.length) return;
    var ok=G.pos.every(function(p){ return fill[p].ch===w.charAt(p); });
    if(ok){ done=true; api.win(3,'الكلمة: '+w); }
    else{ buzz(22); beep(190,.1); row.classList.add('shake'); toast('فمّا حرف غالط'); setTimeout(function(){ row.classList.remove('shake'); clearFrom(G.pos[0]); },450); }
  }
  area.append(hint,row,opts);
  return {
    hint:function(){
      if(next>=G.pos.length) return;
      var p=G.pos[next], want=w.charAt(p), oi=-1;
      for(var i=0;i<G.opts.length;i++) if(G.opts[i]===want && !obtn[i].classList.contains('used')){ oi=i; break; }
      if(oi<0) return;
      obtn[oi].classList.add('tip'); put(oi,want);
    },
    solve:function(){
      (function step(){
        if(next>=G.pos.length){ check(); return; }
        var p=G.pos[next], want=w.charAt(p), oi=-1;
        for(var i=0;i<G.opts.length;i++) if(G.opts[i]===want && !obtn[i].classList.contains('used')){ oi=i; break; }
        if(oi<0){ check(); return; }
        put(oi,want); setTimeout(step,180);
      })();
    }
  };
};

/* ---------------- بحث عن الكلمات ---------------- */
PUZZLES.wordsearch=function(r,idx,area,foot,api){
  var G=genWordSearch(r,idx), N=G.N, found={}, start=-1, done=false;
  var hint=EL('p','wtheme'); hint.textContent='الموضوع: '+G.theme;
  var grid=EL('div','wsgrid'), cells=[];
  grid.style.gridTemplateColumns='repeat('+N+',1fr)';
  grid.style.maxWidth=Math.min(N*52,360)+'px';
  for(var i=0;i<N*N;i++)(function(i){
    var b=btn('wscell',G.grid[i],function(){ tap(i); });
    grid.appendChild(b); cells.push(b);
  })(i);
  var list=EL('div','wlist');
  G.words.forEach(function(w){
    var c=EL('span','wchip'); c.textContent=w; c.dataset.w=w; list.appendChild(c);
  });
  function markFound(p){
    found[p.w]=1;
    for(var k=0;k<p.w.length;k++) cells[(p.y+p.dy*k)*N+(p.x+p.dx*k)].classList.add('found');
    var chip=list.querySelector('[data-w="'+p.w+'"]');
    if(chip) chip.classList.add('ok');
    beep(620,.1); buzz(14);
    if(Object.keys(found).length>=G.words.length && !done){
      done=true;
      api.win(3,'لقّيت '+G.words.length+' كلمات');
    }
  }
  function tap(i){
    if(done) return;
    if(start<0){ start=i; cells[i].classList.add('sel'); return; }
    if(start===i){ cells[i].classList.remove('sel'); start=-1; return; }
    var x1=start%N, y1=(start-x1)/N, x2=i%N, y2=(i-x2)/N;
    cells[start].classList.remove('sel');
    var dx=Math.sign(x2-x1), dy=Math.sign(y2-y1), len=Math.max(Math.abs(x2-x1),Math.abs(y2-y1))+1;
    var straight = (x1===x2)||(y1===y2)||(Math.abs(x2-x1)===Math.abs(y2-y1));
    var hitp=null;
    if(straight){
      G.places.forEach(function(p){
        if(found[p.w]) return;
        var ex=p.x+p.dx*(p.w.length-1), ey=p.y+p.dy*(p.w.length-1);
        if((p.x===x1&&p.y===y1&&ex===x2&&ey===y2)||(p.x===x2&&p.y===y2&&ex===x1&&ey===y1)) hitp=p;
      });
    }
    start=-1;
    if(hitp) markFound(hitp);
    else { beep(210,.07); buzz(16); toast('موش كلمة — جرّب من أوّل حرف لآخر حرف'); }
  }
  area.append(hint,grid);
  foot.appendChild(list);
  return {
    hint:function(){
      var left=G.places.filter(function(p){ return !found[p.w]; });
      if(!left.length) return;
      var p=left[0], c=cells[p.y*N+p.x];
      c.classList.add('tip');
      setTimeout(function(){ c.classList.remove('tip'); },2600);
      toast('كلمة «'+p.w+'» تبدا من الحرف المضوّي');
    },
    solve:function(){
      var left=G.places.filter(function(p){ return !found[p.w]; });
      (function step(k){
        if(k>=left.length) return;
        markFound(left[k]);
        setTimeout(function(){ step(k+1); },260);
      })(0);
    }
  };
};

addGames([
 {c:'words', k:'anagram',    n:'حروف مبعثرة',  ic:'g_anagram',    how:'الحروف مخلّطة. رتّبها باش تطلع الكلمة الصحيحة. التلميح يقولك الموضوع.'},
 {c:'words', k:'missing',    n:'أكمل الكلمة',  ic:'g_missing',    how:'فمّا حروف ناقصة في الكلمة. اختار الحرف الصحيح من اللي تحت، بالترتيب.'},
 {c:'words', k:'wordsearch', n:'لقّي الكلمات', ic:'g_wordsearch', how:'الكلمات مخبّية في الشبكة: أفقي، عمودي ولا مائل. انقر على أوّل حرف ومن بعد على آخر حرف.'}
]);
