/* ============================================================
   نبيه — game shell + the twelve puzzle screens
   ============================================================ */
var PUZZLES={};
var cur=null;

function startLevel(g,n){
  if(typeof g==='number'){ n=g; g=(cur&&cur.g)||(mapGame||GAMES[0].k); }
  if(n>APP.total) n=APP.total;
  var info=levelInfo(g,n);
  cur={ info:info, g:g, n:n, hints:0, used:false, done:false, inst:null };
  S.last=g; mapGame=g; saveGame();
  var h=hud(true, openMap, '<b>'+info.type.n+' '+n+'</b><small>'+'صعوبة '+Math.max(1,Math.round(n/APP.total*10))+' / 10</small>');
  h.insertBefore(btn('iconbtn',Icon('restart'),function(){ startLevel(g,n); }), h.lastChild);
  var how=EL('div','howto'); how.innerHTML=Icon('info')+'<div>'+info.type.how+'</div>';
  var area=EL('div'); area.id='area';
  var foot=EL('div'); foot.id='foot';
  var tools=EL('div','tools');
  var bHint=btn('btn',Icon('bulb')+'<span>مساعدة</span><span class="pricetag">'+Icon('coin')+PRICE.hint+'</span>', askHint);
  var bSolve=btn('btn btn-gold',Icon('flag')+'<span>ورّيني الحلّ</span>', askSolve);
  tools.append(bHint,bSolve);
  render([h,how,area,foot,tools]);
  document.body.classList.add('playing');
  var api={ win:function(stars,msg){ finish(g,n,stars,msg); }, toast:toast, lose:function(m){ toast(m); } };
  cur.inst=PUZZLES[info.type.k](mulberry(info.seed), info.idx, $('#area'), $('#foot'), api)||{};
}
async function askHint(){
  if(!cur||!cur.inst||!cur.inst.hint){ toast('ما فماش مساعدة في هذا اللغز'); return; }
  var ok=await pay(PRICE.hint,'المساعدة');
  if(!ok) return;
  cur.hints++; cur.inst.hint();
}
function askSolve(){
  if(!cur||!cur.inst||!cur.inst.solve){ toast('هذا اللغز ما عندوش حلّ آلي'); return; }
  var p=EL('p','muted');
  p.textContent='تحبّ نوريك الحلّ؟ المستوى يتسكّر بنجمة وحدة برك.';
  var a=btn('btn btn-gold',Icon('adplay')+'<span>شوف إعلان — بلاش</span>', async function(){
    closeSheet();
    var ok=await Ads.rewarded();
    if(ok) doSolve(); else toast('الإعلان ما كملش');
  });
  var b=btn('btn',Icon('coin')+'<span>ادفع '+PRICE.solve+' عملة</span>', async function(){
    closeSheet();
    if(S.coins<PRICE.solve){ toast('العملات ما كافياش'); return; }
    addCoins(-PRICE.solve); doSolve();
  });
  var c=btn('btn btn-ghost','نكمّل نحاول', closeSheet);
  openSheet(sheet('محتاج الحلّ؟',[p],[a,b,c]));
}
function doSolve(){ cur.used=true; cur.inst.solve(); }

function finish(g,n,stars,msg){
  if(typeof g==='number'){ msg=stars; stars=n; n=g; g=(cur&&cur.g)||GAMES[0].k; }
  if(!cur||cur.done) return;
  cur.done=true;
  stars=cur.used?1:Math.max(1,Math.min(3,Math.round(stars)));
  var P=gp(g), first=!P.s[n];
  if((P.s[n]||0)<stars) P.s[n]=stars;
  if(P.u<=n) P.u=Math.min(APP.total,n+1);
  S.played++; S.sinceAd++;
  var pts=addCompScore(n,stars,first);
  var gain=first?(6+(stars-1)*2):2;
  S.coins+=gain; saveGame(); syncSoon();
  buzz(35); chime(); confetti();
  var st=EL('div','stars');
  for(var i=0;i<3;i++){ var w=EL('span'); w.innerHTML=IconFill('star'); var svg=w.firstChild;
    if(i<stars) svg.setAttribute('class','on'); st.appendChild(svg); }
  var rw=EL('div','reward'); rw.innerHTML=Icon('coin')+'<span>+'+gain+' عملة</span>'+
    (pts?'<span class="pts">'+Icon('cup')+'+'+pts+' نقطة</span>':'');
  var p=EL('p','muted',msg||('سكّرت المستوى '+n));
  var next=btn('btn btn-primary',Icon('play')+'<span>'+(n<APP.total?'المستوى الجاي':'كمّلت الـ1000! 🏆')+'</span>', async function(){
    closeSheet();
    await Ads.interstitial();
    if(n<APP.total) startLevel(g,n+1); else screenHome();
  });
  var map=btn('btn',Icon('grid')+'<span>المستويات</span>',function(){ closeSheet(); openMap(); });
  openSheet(sheet('برافو!',[st,rw,p],[next,map]));
  paintHUD();
}

/* ---------------- 1. sudoku ---------------- */
PUZZLES.sudoku=function(r,idx,area,foot,api){
  var G=genSudoku(r,idx), N=G.N, bw=G.bw, bh=G.bh;
  var cells=G.given.slice(), fixed=G.given.map(function(v){ return v!==0; });
  var sel=-1, divs=[], hints=0;
  var px = N===9?34 : N===6?46 : 60;
  var grid=EL('div','sud');
  grid.style.gridTemplateColumns='repeat('+N+','+px+'px)';
  grid.style.fontSize=(N===9?19:24)+'px';
  for(var i=0;i<N*N;i++)(function(i){
    var d=EL('div'); d.style.height=px+'px';
    var row=Math.floor(i/N), col=i%N;
    if((Math.floor(row/bh)+Math.floor(col/bw))%2===1) d.classList.add('alt');
    if(fixed[i]) d.classList.add('given');
    d.onclick=function(){ if(fixed[i]) return; sel=i; paint(); };
    divs.push(d); grid.appendChild(d);
  })(i);
  var pad=EL('div','pad');
  for(var v=1;v<=N;v++)(function(v){ pad.appendChild(btn('',String(v),function(){ put(v); })); })(v);
  pad.appendChild(btn('',Icon('erase'),function(){ put(0); }));
  function put(v){
    if(sel<0||fixed[sel]){ toast('اختار خانة فارغة قبل'); return; }
    cells[sel]=v; beep(v?520:300,.05); paint(); check();
  }
  function paint(){
    for(var i=0;i<N*N;i++){
      var d=divs[i]; d.textContent=cells[i]?String(cells[i]):'';
      d.classList.toggle('sel',i===sel);
      d.classList.toggle('bad',!!cells[i]&&!sudokuOk(cells,N,bw,bh,i,cells[i]));
    }
  }
  function check(){
    for(var i=0;i<N*N;i++) if(!cells[i]) return;
    for(i=0;i<N*N;i++) if(!sudokuOk(cells,N,bw,bh,i,cells[i])) return;
    api.win(hints===0?3:(hints<=2?2:1));
  }
  paint(); area.appendChild(grid); foot.appendChild(pad);
  return {
    hint:function(){
      hints++;
      var wrongs=[], empty=[], i;
      for(i=0;i<N*N;i++){ if(!fixed[i]&&cells[i]&&cells[i]!==G.sol[i]) wrongs.push(i); if(!cells[i]) empty.push(i); }
      if(wrongs.length){ wrongs.forEach(function(i){ cells[i]=0; }); toast('نقّيت الأرقام الغالطة'); paint(); return; }
      if(!empty.length) return;
      var k=empty[ri(r,empty.length)];
      cells[k]=G.sol[k]; fixed[k]=true; divs[k].classList.add('given'); sel=-1; paint(); check();
    },
    solve:function(){ cells=G.sol.slice(); fixed=cells.map(function(){ return true; });
      divs.forEach(function(d){ d.classList.add('given'); }); sel=-1; paint(); check(); }
  };
};

/* ---------------- 2. sequence ---------------- */
PUZZLES.sequence=function(r,idx,area,foot,api){
  var q=genSequence(r,idx), tries=0, hints=0;
  var seq=EL('div','seq');
  q.terms.forEach(function(t){ seq.appendChild(EL('span',null,String(t))); });
  seq.appendChild(EL('span','q','؟'));
  var opts=EL('div','opts');
  q.options.forEach(function(o){
    var b=EL('button',null,String(o));
    b.onclick=function(){
      if(b.disabled) return;
      if(o===q.answer){ beep(780,.14); api.win((tries===0&&hints===0)?3:(tries<=1?2:1)); }
      else { tries++; b.classList.add('wrong'); b.disabled=true; buzz(26); beep(190,.16,'square'); }
    };
    opts.appendChild(b);
  });
  area.appendChild(seq); foot.appendChild(opts);
  return {
    hint:function(){ hints++;
      var wrong=Array.prototype.filter.call(opts.children,function(b){ return !b.disabled && b.textContent!==String(q.answer); });
      if(wrong.length){ wrong[0].classList.add('wrong'); wrong[0].disabled=true; toast('نقّصتلك جواب غالط'); }
    },
    solve:function(){
      Array.prototype.forEach.call(opts.children,function(b){
        if(b.textContent===String(q.answer)){ b.style.boxShadow='0 0 0 4px var(--teal)'; }
      });
      setTimeout(function(){ api.win(1); },500);
    }
  };
};

/* ---------------- 3. memory ---------------- */
PUZZLES.memory=function(r,idx,area,foot,api){
  var M=genMemory(r,idx), cards=M.cards, n=cards.length, cols=n<=6?3:4;
  var wrap=EL('div','mem');
  wrap.style.gridTemplateColumns='repeat('+cols+',1fr)';
  wrap.style.width='100%'; wrap.style.maxWidth=(cols*86)+'px';
  var open=[], matched=0, moves=0, lock=false, hints=0, btns=[];
  cards.forEach(function(sym,i){
    var b=EL('button'); b.innerHTML=SymbolSVG(sym); b.setAttribute('aria-label','بطاقة');
    b.onclick=function(){ flip(i); }; btns.push(b); wrap.appendChild(b);
  });
  function flip(i){
    if(lock) return;
    var b=btns[i];
    if(b.classList.contains('gone')||b.classList.contains('up')) return;
    b.classList.add('up'); open.push(i); beep(540,.06);
    if(open.length===2){
      moves++;
      var a=open[0], c=open[1];
      if(cards[a]===cards[c]){
        open=[]; matched++;
        btns[a].classList.add('gone'); btns[c].classList.add('gone');
        beep(760,.1);
        if(matched===M.pairs){
          var p=M.pairs;
          api.win((hints===0&&moves<=Math.ceil(p*1.5))?3:(moves<=p*2.2?2:1),'بـ'+moves+' محاولة');
        }
      } else {
        lock=true;
        setTimeout(function(){ btns[a].classList.remove('up'); btns[c].classList.remove('up'); open=[]; lock=false; },720);
      }
    }
  }
  area.appendChild(wrap);
  return {
    hint:function(){ hints++; lock=true;
      var shown=btns.filter(function(b){ return !b.classList.contains('gone'); });
      shown.forEach(function(b){ b.classList.add('up'); }); open=[];
      setTimeout(function(){ shown.forEach(function(b){ b.classList.remove('up'); }); lock=false; },1100);
    },
    solve:function(){ btns.forEach(function(b){ b.classList.add('gone'); b.classList.remove('up'); });
      setTimeout(function(){ api.win(1); },400); }
  };
};

/* ---------------- 4. lights ---------------- */
PUZZLES.lights=function(r,idx,area,foot,api){
  var L=genLights(r,idx), n=L.n, b=L.board.slice(), needed={};
  L.needed.forEach(function(i){ needed[i]=1; });
  var best=L.needed.length, moves=0, hints=0, btns=[];
  var wrap=EL('div','lights');
  wrap.style.gridTemplateColumns='repeat('+n+',1fr)';
  wrap.style.width='100%'; wrap.style.maxWidth=(n*74)+'px';
  for(var i=0;i<n*n;i++)(function(i){
    var e=EL('button'); e.setAttribute('aria-label','ضوء'); e.onclick=function(){ press(i); }; btns.push(e); wrap.appendChild(e);
  })(i);
  function paint(){ btns.forEach(function(e,i){ e.classList.toggle('on',!!b[i]); e.classList.remove('tip'); }); }
  function press(i){
    lightsToggle(b,n,i);
    if(needed[i]) delete needed[i]; else needed[i]=1;
    moves++; beep(440,.05); paint();
    if(b.every(function(v){ return !v; }))
      api.win((hints===0&&moves<=best+1)?3:(moves<=best*2+2?2:1),'بـ'+moves+' نقرة');
  }
  paint(); area.appendChild(wrap);
  var info=EL('div','target'); info.innerHTML='أقلّ عدد نقرات <b>'+best+'</b>'; foot.appendChild(info);
  return {
    hint:function(){ hints++; var k=Object.keys(needed); if(k.length){ btns[+k[0]].classList.add('tip'); toast('اضغط على الخانة المحدّدة'); } },
    solve:function(){ var k=Object.keys(needed).map(Number); var i=0;
      (function step(){ if(i>=k.length){ return; } press(k[i++]); if(i<k.length) setTimeout(step,260); })(); }
  };
};

/* ---------------- 5. slide ---------------- */
PUZZLES.slide=function(r,idx,area,foot,api){
  var P=genSlide(r,idx), n=P.n, tiles=P.tiles.slice(), blank=tiles.indexOf(0);
  var moves=0, hints=0, peek=false, btns=[];
  var wrap=EL('div','slide');
  wrap.style.gridTemplateColumns='repeat('+n+',1fr)';
  wrap.style.width='100%'; wrap.style.maxWidth=(n*80)+'px';
  wrap.style.fontSize=(n===5?17:21)+'px';
  for(var i=0;i<n*n;i++)(function(i){ var e=EL('button'); e.onclick=function(){ tap(i); }; btns.push(e); wrap.appendChild(e); })(i);
  function paint(){
    btns.forEach(function(e,i){
      var v=peek?((i+1)%(n*n)):tiles[i];
      e.textContent=v?String(v):''; e.classList.toggle('empty',!v); e.classList.toggle('goal',peek&&!!v);
    });
  }
  function tap(i){
    if(peek||!slideAdj(i,blank,n)) return;
    tiles[blank]=tiles[i]; tiles[i]=0; blank=i; moves++; beep(370,.05); paint();
    if(slideSolved(tiles)){ var base=n*n*3; api.win((hints===0&&moves<=base)?3:(moves<=base*2?2:1),'بـ'+moves+' حركة'); }
  }
  paint(); area.appendChild(wrap);
  return {
    hint:function(){ hints++; peek=true; paint(); toast('هذا هو الترتيب المطلوب');
      setTimeout(function(){ peek=false; paint(); },1700); },
    solve:function(){ tiles=range(n*n).map(function(i){ return (i+1)%(n*n); }); blank=n*n-1; paint();
      setTimeout(function(){ api.win(1); },400); }
  };
};

/* ---------------- 6. math ---------------- */
PUZZLES.math=function(r,idx,area,foot,api){
  var M=genMath(r,idx);
  var chosen=M.ops.map(function(){ return null; }), fixed=M.ops.map(function(){ return false; }), hints=0;
  var tgt=EL('div','target'); tgt.innerHTML='لازم يوصل لـ <b>'+M.target+'</b>';
  var eq=EL('div','eq');
  function build(){
    eq.innerHTML='';
    M.nums.forEach(function(v,i){
      if(i>0)(function(i){
        var b=EL('button','op'+(chosen[i-1]?'':' empty')+(fixed[i-1]?' fixed':''));
        b.textContent=chosen[i-1]||'?'; b.onclick=function(){ cycle(i-1); }; eq.appendChild(b);
      })(i);
      eq.appendChild(EL('span','num',String(v)));
    });
    var tail=EL('span','tail');
    tail.appendChild(EL('span','num','='));
    var full=chosen.every(function(c){ return !!c; });
    tail.appendChild(EL('span','num res', full?String(evalLTR(M.nums,chosen)):'?'));
    eq.appendChild(tail);
  }
  function cycle(i){
    if(fixed[i]) return;
    var a=M.allowed; chosen[i]=a[(a.indexOf(chosen[i])+1)%a.length];
    beep(480,.05); build(); check();
  }
  function check(){
    if(!chosen.every(function(c){ return !!c; })) return;
    if(evalLTR(M.nums,chosen)===M.target) api.win(hints===0?3:(hints===1?2:1));
  }
  build(); area.append(tgt,eq);
  var tip=EL('div','target'); tip.innerHTML='<span class="muted">اضغط على العلامة باش تبدّلها</span>'; foot.appendChild(tip);
  return {
    hint:function(){ hints++;
      for(var i=0;i<M.ops.length;i++) if(!fixed[i]&&chosen[i]!==M.ops[i]){ chosen[i]=M.ops[i]; fixed[i]=true; build(); check(); return; }
      for(i=0;i<M.ops.length;i++) if(!fixed[i]){ fixed[i]=true; build(); check(); return; }
    },
    solve:function(){ chosen=M.ops.slice(); fixed=M.ops.map(function(){ return true; }); build(); check(); }
  };
};

/* ---------------- 7. nonogram ---------------- */
PUZZLES.nonogram=function(r,idx,area,foot,api){
  var P=genNonogram(r,idx), n=P.n;
  var st=new Array(n*n).fill(0), mode=1, hints=0, tds=[];
  var px = n<=5?42 : n===6?38 : n===7?34 : 30;
  var tbl=document.createElement('table'); tbl.className='nono';
  var head=document.createElement('tr'); head.appendChild(document.createElement('td'));
  for(var j=0;j<n;j++){
    var tdc=document.createElement('td'); tdc.className='clue cclue';
    tdc.innerHTML='<i>'+P.colClues[j].join('</i><br><i>')+'</i>'; head.appendChild(tdc);
  }
  tbl.appendChild(head);
  for(var i=0;i<n;i++){
    var tr=document.createElement('tr');
    var rc=document.createElement('td'); rc.className='clue rowc';
    rc.innerHTML='<i>'+P.rowClues[i].join('</i><i>')+'</i>'; tr.appendChild(rc);
    for(j=0;j<n;j++)(function(k){
      var td=document.createElement('td'); td.className='nc';
      td.style.width=px+'px'; td.style.height=px+'px';
      td.onclick=function(){ st[k]=(st[k]===mode?0:mode); beep(mode===1?520:290,.04); paintCell(k); check(); };
      tds[k]=td; tr.appendChild(td);
    })(i*n+j);
    tbl.appendChild(tr);
  }
  function paintCell(k){ tds[k].classList.toggle('f',st[k]===1); tds[k].textContent=st[k]===2?'✕':''; }
  function check(){
    var rc=[], cc=[], i, j, line;
    for(i=0;i<n;i++){ line=[]; for(j=0;j<n;j++) line.push(st[i*n+j]===1?1:0); rc.push(clueOf(line)); }
    for(j=0;j<n;j++){ line=[]; for(i=0;i<n;i++) line.push(st[i*n+j]===1?1:0); cc.push(clueOf(line)); }
    if(JSON.stringify(rc)===JSON.stringify(P.rowClues)&&JSON.stringify(cc)===JSON.stringify(P.colClues))
      api.win(hints===0?3:(hints<=2?2:1));
  }
  var wrap=EL('div','nonoWrap'); wrap.appendChild(tbl); area.appendChild(wrap);
  var bar=EL('div','pad'); bar.style.gridTemplateColumns='1fr 1fr';
  var b1=btn('on',Icon('paint')+'<span style="font-size:15px">لوّن</span>',null);
  var b2=btn('',Icon('close')+'<span style="font-size:15px">علّم</span>',null);
  b1.onclick=function(){ mode=1; b1.classList.add('on'); b2.classList.remove('on'); };
  b2.onclick=function(){ mode=2; b2.classList.add('on'); b1.classList.remove('on'); };
  bar.append(b1,b2); foot.appendChild(bar);
  return {
    hint:function(){ hints++;
      for(var k=0;k<n*n;k++){ var want=P.sol[k]===1?1:2; if(st[k]!==want){ st[k]=want; paintCell(k); check(); return; } } },
    solve:function(){ for(var k=0;k<n*n;k++){ st[k]=P.sol[k]===1?1:2; paintCell(k); } check(); }
  };
};

/* ---------------- 8. odd one out ---------------- */
function shapeSVG(it){
  var c='hsl('+it.hue+', 62%, 52%)', body='';
  if(it.shape==='circle') body='<circle cx="50" cy="50" r="35" fill="'+c+'"/>';
  else if(it.shape==='square') body='<rect x="16" y="16" width="68" height="68" rx="9" fill="'+c+'"/>';
  else if(it.shape==='triangle') body='<polygon points="50,12 88,86 12,86" fill="'+c+'"/>';
  else if(it.shape==='diamond') body='<polygon points="50,10 90,50 50,90 10,50" fill="'+c+'"/>';
  else body='<polygon points="50,10 90,40 74,88 26,88 10,40" fill="'+c+'"/>';
  var dots='';
  for(var i=0;i<it.dots;i++){
    var dx=50+(i-(it.dots-1)/2)*15;
    dots+='<circle cx="'+dx+'" cy="52" r="5" fill="#fff" opacity=".92"/>';
  }
  return '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g transform="rotate('+it.rot+
         ' 50 50) translate(50 50) scale('+it.size+') translate(-50 -50)">'+body+dots+'</g></svg>';
}
PUZZLES.odd=function(r,idx,area,foot,api){
  var O=genOdd(r,idx), count=O.items.length;
  var cols = count<=4?2 : count===6?3 : count===8?4 : 3;
  var wrap=EL('div','odd');
  wrap.style.gridTemplateColumns='repeat('+cols+',1fr)';
  wrap.style.width='100%'; wrap.style.maxWidth=(cols*118)+'px';
  var tries=0, hints=0, btns=[];
  O.items.forEach(function(it,i){
    var b=EL('button'); b.innerHTML=shapeSVG(it); b.setAttribute('aria-label','شكل '+(i+1));
    b.onclick=function(){
      if(b.disabled) return;
      if(i===O.odd){ beep(780,.14); api.win((tries===0&&hints===0)?3:(tries<=1?2:1)); }
      else { tries++; buzz(26); beep(190,.16,'square'); b.classList.add('shake');
             setTimeout(function(){ b.classList.remove('shake'); },340); }
    };
    btns.push(b); wrap.appendChild(b);
  });
  area.appendChild(wrap);
  return {
    hint:function(){ hints++;
      var others=btns.filter(function(b,i){ return i!==O.odd && !b.disabled; });
      var kill=Math.max(1,Math.floor(others.length/2));
      for(var i=0;i<kill;i++){ others[i].disabled=true; others[i].classList.add('off'); }
      toast('نقّصتلك شكرة من الاحتمالات');
    },
    solve:function(){ btns[O.odd].style.boxShadow='0 0 0 5px var(--teal)'; setTimeout(function(){ api.win(1); },600); }
  };
};

/* ---------------- 9. water sort ---------------- */
var WS_COLORS=['#6D3BF5','#F5A524','#0E9F6E','#EC4899','#2B8FE0','#E24C41','#84CC16','#0EA5A5'];
function wsSolution(tubes,limit){
  var start=tubes.map(function(t){ return t.slice(); });
  var stack=[{s:start,p:[]}], seen={}, steps=0, n=tubes.length;
  seen[wsKey(start)]=1;
  while(stack.length){
    if(++steps>limit) return null;
    var cur=stack.pop();
    if(wsSolved(cur.s)) return cur.p;
    for(var a=0;a<n;a++){
      if(!cur.s[a].length) continue;
      if(cur.s[a].length===WS_CAP&&wsUniform(cur.s[a])) continue;
      for(var b=0;b<n;b++){
        if(a===b||cur.s[b].length>=WS_CAP) continue;
        if(cur.s[b].length&&wsTop(cur.s[b])!==wsTop(cur.s[a])) continue;
        if(!cur.s[b].length&&wsUniform(cur.s[a])) continue;
        var nx=cur.s.map(function(t){ return t.slice(); });
        if(!wsPour(nx,a,b)) continue;
        var k=wsKey(nx);
        if(!seen[k]){ seen[k]=1; stack.push({ s:nx, p:cur.p.concat([[a,b]]) }); }
      }
    }
  }
  return null;
}
PUZZLES.water=function(r,idx,area,foot,api){
  var W=genWater(r,idx), tubes=W.tubes.map(function(t){ return t.slice(); });
  var sel=-1, moves=0, hints=0, els=[];
  var wrap=EL('div','tubes');
  tubes.forEach(function(t,i){
    var e=EL('div','tube'); e.setAttribute('role','button'); e.setAttribute('aria-label','أنبوب '+(i+1));
    e.onclick=function(){ tap(i); }; els.push(e); wrap.appendChild(e);
  });
  function paint(){
    tubes.forEach(function(t,i){
      var e=els[i]; e.innerHTML='';
      for(var k=0;k<WS_CAP;k++){
        var u=EL('i');
        if(k<t.length) u.style.background=WS_COLORS[t[k]%WS_COLORS.length];
        else u.className='empty';
        e.appendChild(u);
      }
      e.classList.toggle('sel',i===sel);
    });
  }
  function tap(i){
    if(sel<0){ if(!tubes[i].length){ return; } sel=i; beep(500,.05); paint(); return; }
    if(sel===i){ sel=-1; paint(); return; }
    var moved=wsPour(tubes,sel,i);
    if(!moved){ buzz(20); beep(200,.12,'square'); els[i].classList.add('shake');
      setTimeout(function(){ els[i].classList.remove('shake'); },340); sel=-1; paint(); return; }
    moves++; sel=-1; beep(620,.07); paint();
    if(wsSolved(tubes)){
      var par=W.colors*3;
      api.win((hints===0&&moves<=par)?3:(moves<=par*1.8?2:1),'بـ'+moves+' صبّة');
    }
  }
  paint(); area.appendChild(wrap);
  return {
    hint:function(){ hints++;
      var sol=wsSolution(tubes,40000);
      if(!sol||!sol.length){ toast('ما لقيتش حركة — جرّب «من جديد»'); return; }
      sel=sol[0][0]; paint(); tap(sol[0][1]);
    },
    solve:function(){
      var sol=wsSolution(tubes,60000);
      if(!sol){ toast('ما نجمتش نلقى الحلّ، عاود المستوى'); return; }
      var i=0;
      (function step(){
        if(i>=sol.length) return;
        wsPour(tubes,sol[i][0],sol[i][1]); i++; beep(600,.06); paint();
        if(i<sol.length) setTimeout(step,260);
        else if(wsSolved(tubes)) api.win(1);
      })();
    }
  };
};

/* ---------------- 10. pipes ---------------- */
function pipeSVG(mask){
  var s='<svg viewBox="0 0 40 40" aria-hidden="true">';
  var bits=[[1,'M20 20 L20 2'],[2,'M20 20 L38 20'],[4,'M20 20 L20 38'],[8,'M20 20 L2 20']];
  var count=0; bits.forEach(function(b){ if(mask&b[0]) count++; });
  bits.forEach(function(b){
    if(mask&b[0]) s+='<path d="'+b[1]+'" stroke="#6D3BF5" stroke-width="8" stroke-linecap="round" fill="none"/>';
  });
  if(count===1) s+='<circle cx="20" cy="20" r="9" fill="#F5A524"/>';
  else s+='<circle cx="20" cy="20" r="6" fill="#6D3BF5"/>';
  return s+'</svg>';
}
PUZZLES.pipes=function(r,idx,area,foot,api){
  var P=genPipes(r,idx), n=P.n, mask=P.mask.slice(), taps=0, hints=0, btns=[];
  var wrap=EL('div','pipes');
  wrap.style.gridTemplateColumns='repeat('+n+',1fr)';
  wrap.style.width='100%'; wrap.style.maxWidth=(n*58)+'px';
  for(var i=0;i<n*n;i++)(function(i){
    var b=EL('button'); b.setAttribute('aria-label','قطعة'); b.onclick=function(){ rotate(i); };
    btns.push(b); wrap.appendChild(b);
  })(i);
  function paint(){ btns.forEach(function(b,i){ b.innerHTML=pipeSVG(mask[i]); }); }
  function rotate(i){
    mask[i]=rotCW(mask[i]); taps++; beep(430,.05); paint();
    if(pipesSolved(mask,n)){
      wrap.classList.add('done');
      api.win((hints===0&&taps<=n*n*1.6)?3:(taps<=n*n*3?2:1),'بـ'+taps+' دورة');
    }
  }
  paint(); area.appendChild(wrap);
  return {
    hint:function(){ hints++;
      for(var i=0;i<n*n;i++) if(mask[i]!==P.sol[i]){ mask[i]=P.sol[i]; paint();
        btns[i].style.background='#E8FBF3';
        if(pipesSolved(mask,n)) api.win(1); return; }
    },
    solve:function(){ mask=P.sol.slice(); paint(); wrap.classList.add('done');
      setTimeout(function(){ api.win(1); },400); }
  };
};

/* ---------------- 11. maze ---------------- */
PUZZLES.maze=function(r,idx,area,foot,api){
  var M=genMaze(r,idx), n=M.n, pos=M.start, moves=0, hints=0, tip=-1;
  var cs=Math.min(40, Math.floor(300/n)), pad=6, size=n*cs+pad*2;
  var box=EL('div','maze'); box.style.width=size+'px';
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 '+size+' '+size); svg.setAttribute('width',size); svg.setAttribute('height',size);
  box.appendChild(svg);
  function draw(){
    var p='', i, row, col, x, y;
    var s='<rect x="'+(pad+(n-1)*cs+cs*.18)+'" y="'+(pad+(n-1)*cs+cs*.18)+'" width="'+(cs*.64)+'" height="'+(cs*.64)+
          '" rx="6" fill="#35D39A"/>';
    if(tip>=0){ var tr=Math.floor(tip/n), tc=tip%n;
      s+='<rect x="'+(pad+tc*cs+cs*.25)+'" y="'+(pad+tr*cs+cs*.25)+'" width="'+(cs*.5)+'" height="'+(cs*.5)+'" rx="5" fill="#F5A524" opacity=".75"/>'; }
    for(i=0;i<n*n;i++){
      row=Math.floor(i/n); col=i%n; x=pad+col*cs; y=pad+row*cs;
      if(!(M.open[i]&1)) p+='M'+x+' '+y+'h'+cs;
      if(!(M.open[i]&8)) p+='M'+x+' '+y+'v'+cs;
      if(row===n-1&&!(M.open[i]&4)) p+='M'+x+' '+(y+cs)+'h'+cs;
      if(col===n-1&&!(M.open[i]&2)) p+='M'+(x+cs)+' '+y+'v'+cs;
    }
    var pr=Math.floor(pos/n), pc=pos%n;
    s+='<path d="'+p+'" stroke="#6D3BF5" stroke-width="3" stroke-linecap="round" fill="none"/>';
    s+='<circle cx="'+(pad+pc*cs+cs/2)+'" cy="'+(pad+pr*cs+cs/2)+'" r="'+(cs*.3)+'" fill="#EC4899"/>';
    svg.innerHTML=s;
  }
  function move(d){
    if(!(M.open[pos]&DIR[d].b)) { buzz(15); beep(200,.08,'square'); return; }
    var row=Math.floor(pos/n)+DIR[d].dr, col=pos%n+DIR[d].dc;
    pos=row*n+col; moves++; tip=-1; beep(420+moves%5*20,.04); draw();
    if(pos===M.goal){
      var best=M.best;
      api.win((hints===0&&moves<=Math.ceil(best*1.25))?3:(moves<=best*2?2:1),'بـ'+moves+' حركة (الأقصر '+best+')');
    }
  }
  var mw=EL('div','mazeWrap'); mw.appendChild(box); area.appendChild(mw);
  var dpad=EL('div','dpad');
  function pb(d,ic){ return btn('',Icon(ic),function(){ move(d); }); }
  dpad.appendChild(EL('div','sp')); dpad.appendChild(pb(0,'up')); dpad.appendChild(EL('div','sp'));
  dpad.appendChild(pb(3,'left')); dpad.appendChild(pb(2,'down')); dpad.appendChild(pb(1,'right'));
  foot.appendChild(dpad);
  var keys=function(e){
    var m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3};
    if(m[e.key]!==undefined){ e.preventDefault(); move(m[e.key]); }
  };
  addEventListener('keydown',keys);
  var sx=0, sy=0;
  box.addEventListener('touchstart',function(e){ sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
  box.addEventListener('touchend',function(e){
    var dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24) return;
    move(Math.abs(dx)>Math.abs(dy) ? (dx>0?1:3) : (dy>0?2:0));
  },{passive:true});
  draw();
  return {
    hint:function(){ hints++;
      for(var d=0;d<4;d++){
        if(!(M.open[pos]&DIR[d].b)) continue;
        var id=(Math.floor(pos/n)+DIR[d].dr)*n+(pos%n+DIR[d].dc);
        if(M.dist[id]===M.dist[pos]-1){ tip=id; draw(); return; }
      }
    },
    solve:function(){
      (function step(){
        if(pos===M.goal) return;
        for(var d=0;d<4;d++){
          if(!(M.open[pos]&DIR[d].b)) continue;
          var id=(Math.floor(pos/n)+DIR[d].dr)*n+(pos%n+DIR[d].dc);
          if(M.dist[id]===M.dist[pos]-1){ move(d); break; }
        }
        if(pos!==M.goal) setTimeout(step,160);
      })();
    }
  };
};

/* ---------------- 12. simon ---------------- */
PUZZLES.simon=function(r,idx,area,foot,api){
  var G=genSimon(r,idx), pads=G.pads, seq=G.seq;
  var round=1, step=0, errors=0, hints=0, lock=true, btns=[];
  var TONES=[392,494,587,659,784,880];
  var cols = pads<=4?2:3;
  var wrap=EL('div','simon');
  wrap.style.gridTemplateColumns='repeat('+cols+',1fr)';
  wrap.style.width='100%'; wrap.style.maxWidth=(cols*110)+'px';
  for(var i=0;i<pads;i++)(function(i){
    var b=EL('button','s'+i); b.setAttribute('aria-label','لون '+(i+1));
    b.onclick=function(){ tap(i); }; btns.push(b); wrap.appendChild(b);
  })(i);
  var info=EL('div','target');
  function setInfo(t){ info.innerHTML=t; }
  function lit(i,ms){
    btns[i].classList.add('lit'); beep(TONES[i%TONES.length],.22,'triangle',.08);
    setTimeout(function(){ btns[i].classList.remove('lit'); }, ms||260);
  }
  function play(){
    lock=true; wrap.classList.add('watching'); step=0;
    setInfo('شوف مليح… <b>'+round+' / '+seq.length+'</b>');
    var i=0;
    (function next(){
      if(i>=round){ setTimeout(function(){ lock=false; wrap.classList.remove('watching');
        setInfo('دورك! <b>'+round+' / '+seq.length+'</b>'); },320); return; }
      lit(seq[i]); i++; setTimeout(next,520);
    })();
  }
  function tap(i){
    if(lock) return;
    lit(i,180);
    if(seq[step]===i){
      step++;
      if(step>=round){
        if(round>=seq.length){ api.win((errors===0&&hints===0)?3:(errors<=2?2:1),'تسلسل من '+seq.length+' ألوان'); return; }
        round++; setTimeout(play,620);
      }
    } else {
      errors++; buzz(30); beep(160,.3,'square');
      setInfo('<span style="color:var(--red)">غالط! نعاودو…</span>');
      setTimeout(play,900);
    }
  }
  area.appendChild(wrap); foot.appendChild(info);
  setTimeout(play,500);
  return {
    hint:function(){ hints++; play(); },
    solve:function(){ lock=true; api.win(1); }
  };
};

/* ============================================================
   ألعاب الألوان: تطابق ثلاثة · الفرقعة · ربط النقاط
   ============================================================ */
function gemSVG(c){
  if(c==null||c<0) return '';
  var s=SYMBOLS[c%SYMBOLS.length];
  return '<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"><path d="'+s.d+'" fill="'+s.c+'"/></svg>';
}
function gemsGrid(cols,n,onTap){
  var wrap=EL('div','gems'), cells=[], i;
  wrap.style.gridTemplateColumns='repeat('+cols+',1fr)';
  wrap.style.maxWidth=Math.min(cols*62,382)+'px';
  for(i=0;i<n;i++)(function(i){
    var e=EL('button'); e.setAttribute('aria-label','قطعة'); e.dataset.i=i;
    e.onclick=function(){ onTap(i); };
    cells.push(e); wrap.appendChild(e);
  })(i);
  return { wrap:wrap, cells:cells };
}
function goalBar(){
  var b=EL('div','goalbar');
  b.innerHTML='<div class="gpart"><span class="glabel">الهدف</span><b class="gval"></b></div>'+
              '<div class="gbarwrap"><i class="gfill"></i></div>'+
              '<div class="gpart"><span class="glabel">حركات</span><b class="gmoves"></b></div>';
  return b;
}
function paintGoal(bar,got,goal,left,icon){
  bar.querySelector('.gval').innerHTML=(icon||'')+'<span>'+Math.min(got,goal)+' / '+goal+'</span>';
  bar.querySelector('.gmoves').textContent=left;
  bar.querySelector('.gfill').style.width=Math.min(100,Math.round(got/goal*100))+'%';
  bar.classList.toggle('low',left<=3);
}
function movesStars(used,allowed){ var k=1-used/allowed; return k>=.34?3:(k>=.1?2:1); }
function outOfMoves(){
  var p=EL('p','muted','خلصت الحركات. عاود المستوى ولا شوف الحلّ.');
  var a=btn('btn btn-primary',Icon('restart')+'<span>عاود</span>',function(){ closeSheet(); startLevel(cur.g,cur.n); });
  var b=btn('btn btn-gold',Icon('flag')+'<span>ورّيني الحلّ</span>',function(){ closeSheet(); askSolve(); });
  var c=btn('btn btn-ghost','المستويات',function(){ closeSheet(); openMap(); });
  openSheet(sheet('قربت!',[p],[a,b,c]));
}

/* ---------------- 13. تطابق ثلاثة ---------------- */
PUZZLES.match3=function(r,idx,area,foot,api){
  var G=genMatch3(r,idx), cols=G.cols, rows=G.rows, C=G.colors;
  var b=G.board.slice(), left=G.moves, got=0, hints=0, busy=false, sel=-1, over=false;
  var g=gemsGrid(cols,cols*rows,tap), cells=g.cells;
  var bar=goalBar();
  function paint(){
    for(var i=0;i<b.length;i++){
      var e=cells[i];
      e.innerHTML=gemSVG(b[i]);
      e.classList.toggle('sel',i===sel);
      e.classList.remove('tip');
      e.classList.toggle('gone',b[i]<0);
    }
    paintGoal(bar,got,G.goal,left,'');
  }
  function adj(i,j){
    var x=i%cols, y=(i-x)/cols, x2=j%cols, y2=(j-x2)/cols;
    return Math.abs(x-x2)+Math.abs(y-y2)===1;
  }
  function tap(i){
    if(busy||over) return;
    if(sel<0 || !adj(sel,i)){ sel=(sel===i?-1:i); beep(380,.04); paint(); return; }
    swap(sel,i,true);
  }
  function swap(i,j,count){
    m3Swap(b,i,j);
    if(!m3Matches(b,cols,rows).length){
      m3Swap(b,i,j); sel=-1; buzz(18); beep(200,.06); paint();
      toast('البدلة هذي ما تجمّعش ثلاثة'); return;
    }
    sel=-1; if(count) left--;
    busy=true; paint(); setTimeout(resolve,120);
  }
  function resolve(){
    var m=m3Matches(b,cols,rows), i;
    if(!m.length){
      busy=false;
      if(!m3Moves(b,cols,rows).length){ b=m3Board(r,cols,rows,C); toast('ما بقاتش حركات — خلطنا من جديد'); paint(); }
      check(); return;
    }
    got+=m.length;
    for(i=0;i<m.length;i++) b[m[i]]=-1;
    beep(520+Math.min(380,m.length*45),.09); buzz(12); paint();
    setTimeout(function(){ m3Drop(b,cols,rows,r,C); paint(); setTimeout(resolve,150); },170);
  }
  function check(){
    if(over) return;
    if(got>=G.goal){ over=true; api.win(movesStars(G.moves-left,G.moves),'جمّعت '+got+' قطعة'); return; }
    if(left<=0){ over=true; setTimeout(outOfMoves,350); }
  }
  paint(); area.appendChild(g.wrap); foot.appendChild(bar);
  return {
    hint:function(){
      hints++;
      var mv=m3Moves(b,cols,rows);
      if(!mv.length){ toast('ما فماش حركة'); return; }
      cells[mv[0][0]].classList.add('tip'); cells[mv[0][1]].classList.add('tip');
      toast('بدّل بين الزوز المحدّدين');
    },
    solve:function(){
      left=999; over=false;
      (function step(){
        if(got>=G.goal){ check(); return; }
        if(busy){ setTimeout(step,160); return; }
        var mv=m3Moves(b,cols,rows);
        if(!mv.length){ b=m3Board(r,cols,rows,C); paint(); setTimeout(step,200); return; }
        var best=mv[0], bestN=0;
        for(var q=0;q<mv.length;q++){
          m3Swap(b,mv[q][0],mv[q][1]);
          var n=m3Matches(b,cols,rows).length;
          m3Swap(b,mv[q][0],mv[q][1]);
          if(n>bestN){ bestN=n; best=mv[q]; }
        }
        swap(best[0],best[1],false);
        setTimeout(step,240);
      })();
    }
  };
};

/* ---------------- 14. الفرقعة ---------------- */
PUZZLES.blast=function(r,idx,area,foot,api){
  var G=genBlast(r,idx), cols=G.cols, rows=G.rows, C=G.colors, T=G.target;
  var b=G.board.slice(), left=G.moves, got=0, hints=0, busy=false, over=false;
  var g=gemsGrid(cols,cols*rows,tap), cells=g.cells;
  var bar=goalBar();
  function paint(){
    for(var i=0;i<b.length;i++){
      var e=cells[i];
      e.innerHTML=gemSVG(b[i]);
      e.classList.remove('tip');
      e.classList.toggle('gone',b[i]<0);
      e.classList.toggle('isgoal',b[i]===T);
    }
    paintGoal(bar,got,G.goal,left,'<i class="gicon">'+gemSVG(T)+'</i>');
  }
  function pop(group,count){
    var i,n=0;
    for(i=0;i<group.length;i++){ if(b[group[i]]===T) n++; b[group[i]]=-1; }
    got+=n; if(count) left--;
    busy=true; beep(460+Math.min(360,group.length*34),.09); buzz(14); paint();
    setTimeout(function(){ bgDrop(b,cols,rows,r,C,T); paint(); busy=false; check(); },180);
  }
  function tap(i){
    if(busy||over) return;
    var group=bgGroup(b,cols,rows,i);
    if(group.length<2){ buzz(18); beep(200,.06); toast('لازم زوز قطع ولا أكثر من نفس اللون، جنب بعضهم'); return; }
    pop(group,true);
  }
  function check(){
    if(over) return;
    if(got>=G.goal){ over=true; api.win(movesStars(G.moves-left,G.moves),'فرقعت '+got+' قطعة'); return; }
    if(left<=0){ over=true; setTimeout(outOfMoves,350); }
  }
  paint(); area.appendChild(g.wrap); foot.appendChild(bar);
  return {
    hint:function(){
      hints++;
      var best=bgBest(b,cols,rows,T);
      if(!best.length) best=bgBest(b,cols,rows,null);
      if(!best.length){ toast('ما فماش مجموعة'); return; }
      best.forEach(function(i){ cells[i].classList.add('tip'); });
      toast('اضغط على المجموعة المحدّدة');
    },
    solve:function(){
      left=999; over=false;
      var guard=0;
      (function step(){
        if(got>=G.goal || guard++>400){ check(); return; }
        if(busy){ setTimeout(step,150); return; }
        var best=bgBest(b,cols,rows,T);
        if(!best.length) best=bgBest(b,cols,rows,null);
        if(!best.length){ check(); return; }
        pop(best,false);
        setTimeout(step,230);
      })();
    }
  };
};

/* ---------------- 15. ربط النقاط ---------------- */
PUZZLES.dots=function(r,idx,area,foot,api){
  var G=genDots(r,idx), cols=G.cols, rows=G.rows, C=G.colors;
  var b=G.board.slice(), left=G.moves, got=0, hints=0, busy=false, over=false;
  var path=[], loop=false, down=false, moved=false;
  var g=gemsGrid(cols,cols*rows,tapCell), cells=g.cells, wrap=g.wrap;
  wrap.classList.add('dots');
  var bar=goalBar();
  function paint(){
    for(var i=0;i<b.length;i++){
      var e=cells[i];
      e.innerHTML=gemSVG(b[i]);
      e.classList.remove('tip');
      e.classList.toggle('gone',b[i]<0);
      e.classList.toggle('inpath',path.indexOf(i)>=0);
    }
    wrap.classList.toggle('looped',loop);
    paintGoal(bar,got,G.goal,left,'');
  }
  function extend(j){
    if(busy||over||b[j]<0) return;
    if(!path.length){ path=[j]; loop=false; beep(420,.04); paint(); return; }
    var last=path[path.length-1];
    if(j===last) return;
    if(b[j]!==b[last]){ path=[j]; loop=false; beep(300,.04); paint(); return; }
    if(!dtNeighbor(cols,rows,last,j)){ path=[j]; loop=false; paint(); return; }
    if(path.length>1 && j===path[path.length-2]){ path.pop(); beep(360,.04); paint(); return; }
    if(path.indexOf(j)>=0){ loop=true; beep(880,.1); paint(); return; }
    path.push(j); beep(420+path.length*34,.04); buzz(8); paint();
  }
  function commit(){
    if(busy||over) return;
    if(path.length<2){ return; }
    var color=b[path[0]], kill={}, i;
    if(loop){ for(i=0;i<b.length;i++) if(b[i]===color) kill[i]=1; }
    else for(i=0;i<path.length;i++) kill[path[i]]=1;
    var ks=Object.keys(kill).map(Number);
    got+=ks.length; left--;
    for(i=0;i<ks.length;i++) b[ks[i]]=-1;
    path=[]; loop=false; busy=true;
    beep(620,.1); buzz(16); paint();
    setTimeout(function(){
      m3Drop(b,cols,rows,r,C);
      if(dtLongest(b,cols,rows,8000).length<2){ dtReroll(b,cols,rows,r,C); toast('ما بقاتش نقاط جنب بعضهم — خلطنا من جديد'); }
      paint(); busy=false; check();
    },180);
  }
  function tapCell(i){
    if(moved) return;
    if(path.length>=2 && i===path[path.length-1]){ commit(); return; }
    extend(i);
  }
  function cellAt(ev){
    var t=ev.touches&&ev.touches[0];
    var el=document.elementFromPoint(t?t.clientX:ev.clientX, t?t.clientY:ev.clientY);
    if(!el) return -1;
    el=el.closest? el.closest('button[data-i]') : null;
    return el? +el.dataset.i : -1;
  }
  wrap.addEventListener('pointerdown',function(ev){
    down=true; moved=false;
    var i=cellAt(ev); if(i<0) return;
    if(!path.length) extend(i);
  });
  wrap.addEventListener('pointermove',function(ev){
    if(!down) return;
    var i=cellAt(ev); if(i<0) return;
    if(!path.length || i!==path[path.length-1]){ moved=true; extend(i); }
  });
  function up(){ if(down && moved) commit(); down=false; setTimeout(function(){ moved=false; },0); }
  wrap.addEventListener('pointerup',up);
  wrap.addEventListener('pointercancel',function(){ down=false; moved=false; });
  function check(){
    if(over) return;
    if(got>=G.goal){ over=true; api.win(movesStars(G.moves-left,G.moves),'مسحت '+got+' نقطة'); return; }
    if(left<=0){ over=true; setTimeout(outOfMoves,350); }
  }
  paint(); area.appendChild(wrap); foot.appendChild(bar);
  var tipNote=EL('p','muted'); tipNote.style.cssText='font-size:13px;text-align:center;margin-top:10px';
  tipNote.textContent='اسحب صبعك على النقاط، ولا انقر عليهم وحدة وحدة ومن بعد عاود انقر على الأخيرة.';
  foot.appendChild(tipNote);
  return {
    hint:function(){
      hints++;
      var best=dtLongest(b,cols,rows,20000);
      if(best.length<2){ toast('ما فماش نقطتين جنب بعضهم'); return; }
      best.forEach(function(i){ cells[i].classList.add('tip'); });
      toast('اربط النقاط المحدّدة');
    },
    solve:function(){
      left=999; over=false;
      var guard=0;
      (function step(){
        if(got>=G.goal || guard++>400){ check(); return; }
        if(busy){ setTimeout(step,150); return; }
        var best=dtLongest(b,cols,rows,20000);
        if(best.length<2){ check(); return; }
        path=best; loop=false; paint();
        setTimeout(function(){ left++; commit(); setTimeout(step,240); },260);
      })();
    }
  };
};
