/* ============================================================
   نبيه — level generators (pure, seeded, deterministic)
   every type scales with t = 0..1 (difficulty inside its track)
   ============================================================ */
function mulberry(seed){ var a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; var t=a;
  t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function ri(r,n){ return Math.floor(r()*n); }
function pick(r,a){ return a[ri(r,a.length)]; }
function range(n){ var a=[]; for(var i=0;i<n;i++) a.push(i); return a; }
function shuffled(r,a){ var b=a.slice(); for(var i=b.length-1;i>0;i--){ var j=ri(r,i+1); var t=b[i]; b[i]=b[j]; b[j]=t; } return b; }
function diff(idx){ return Math.min(1, idx/900); }  /* 1000 مستوى: الصعوبة تطلع بالشويّة */

/* ---------------- 1. sudoku ---------------- */
function sudokuOk(g,N,bw,bh,pos,v){
  if(!v) return true;
  var row=Math.floor(pos/N), col=pos%N, i, j, p;
  for(i=0;i<N;i++) if(i!==col && g[row*N+i]===v) return false;
  for(i=0;i<N;i++) if(i!==row && g[i*N+col]===v) return false;
  var br=Math.floor(row/bh)*bh, bc=Math.floor(col/bw)*bw;
  for(i=0;i<bh;i++) for(j=0;j<bw;j++){ p=(br+i)*N+(bc+j); if(p!==pos && g[p]===v) return false; }
  return true;
}
function sudokuFill(g,N,bw,bh,r){
  var pos=g.indexOf(0); if(pos<0) return g.slice();
  var cand=shuffled(r,range(N).map(function(i){ return i+1; }));
  for(var i=0;i<cand.length;i++){
    if(sudokuOk(g,N,bw,bh,pos,cand[i])){ g[pos]=cand[i];
      var res=sudokuFill(g,N,bw,bh,r); if(res) return res; g[pos]=0; }
  }
  return null;
}
function genSudoku(r,idx){
  var t=diff(idx), N,bw,bh;
  if(t<.30){ N=4; bw=2; bh=2; } else if(t<.68){ N=6; bw=3; bh=2; } else { N=9; bw=3; bh=3; }
  var sol=sudokuFill(new Array(N*N).fill(0),N,bw,bh,r);
  var frac = N===4 ? .35+.22*t : N===6 ? .40+.22*t : .45+.18*t;
  var given=sol.slice(), order=shuffled(r,range(N*N)), holes=Math.round(N*N*frac);
  for(var i=0;i<holes;i++) given[order[i]]=0;
  return { N:N, bw:bw, bh:bh, sol:sol, given:given };
}

/* ---------------- 2. sequence ---------------- */
function genSequence(r,idx){
  var t=diff(idx), pool;
  if(t<.18) pool=['add','sub'];
  else if(t<.40) pool=['add','sub','mul','addinc'];
  else if(t<.70) pool=['mul','addinc','alt','sq'];
  else pool=['fib','inter','alt','sq','addinc','mul'];
  var fam=pick(r,pool), terms=[], ans=0, i, v;
  if(fam==='add'){ var a1=1+ri(r,12), d1=2+ri(r,8); for(i=0;i<5;i++) terms.push(a1+d1*i); ans=a1+d1*5; }
  else if(fam==='sub'){ var d2=2+ri(r,9), a2=d2*6+1+ri(r,20); for(i=0;i<5;i++) terms.push(a2-d2*i); ans=a2-d2*5; }
  else if(fam==='mul'){ var a3=1+ri(r,4), q=2+ri(r,2); for(i=0;i<5;i++) terms.push(a3*Math.pow(q,i)); ans=a3*Math.pow(q,5); }
  else if(fam==='addinc'){ var a4=1+ri(r,8), d4=1+ri(r,4), e4=1+ri(r,3); v=a4; for(i=0;i<5;i++){ terms.push(v); v+=d4+e4*i; } ans=v; }
  else if(fam==='alt'){ var a5=3+ri(r,9), p5=2+ri(r,7), m5=1+ri(r,4); v=a5; for(i=0;i<6;i++){ terms.push(v); v+=(i%2===0?p5:-m5); } ans=v; }
  else if(fam==='sq'){ var k6=1+ri(r,5); for(i=0;i<5;i++) terms.push((k6+i)*(k6+i)); ans=(k6+5)*(k6+5); }
  else if(fam==='fib'){ var a7=1+ri(r,5), b7=a7+1+ri(r,5); for(i=0;i<5;i++){ terms.push(a7); var c7=a7+b7; a7=b7; b7=c7; } ans=a7; }
  else { var a8=1+ri(r,9), d8=1+ri(r,6), b8=10+ri(r,20), e8=2+ri(r,9);
         for(i=0;i<3;i++){ terms.push(a8+d8*i); terms.push(b8+e8*i); } ans=a8+d8*3; }
  var opts=[ans], cands=shuffled(r,[ans+1,ans-1,ans+2,ans-2,ans+3+ri(r,6),ans-(3+ri(r,6)),Math.round(ans*1.5)+1,ans+10,ans-10]);
  for(i=0;i<cands.length && opts.length<4;i++) if(cands[i]>0 && opts.indexOf(cands[i])<0) opts.push(cands[i]);
  var extra=1; while(opts.length<4){ if(opts.indexOf(ans+10+extra)<0) opts.push(ans+10+extra); extra++; }
  return { terms:terms, answer:ans, options:shuffled(r,opts) };
}

/* ---------------- 3. memory ---------------- */
function genMemory(r,idx){
  var steps=[3,4,4,6,6,8,8,10,10,12,12];
  var pairs=steps[Math.min(steps.length-1,Math.round(diff(idx)*10))];
  var syms=shuffled(r,range(14)).slice(0,pairs);
  return { pairs:pairs, cards:shuffled(r,syms.concat(syms)) };
}

/* ---------------- 4. lights out ---------------- */
function lightsToggle(b,n,i){
  var r0=Math.floor(i/n), c0=i%n, d=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
  for(var k=0;k<5;k++){ var rr=r0+d[k][0], cc=c0+d[k][1]; if(rr>=0&&rr<n&&cc>=0&&cc<n) b[rr*n+cc]^=1; }
}
function genLights(r,idx){
  var t=diff(idx), n = t<.33?3 : t<.70?4 : 5;
  var k=Math.max(2,Math.min(n*n-1, 2+Math.round(t*(n*n/2))));
  var board=new Array(n*n).fill(0), needed={};
  shuffled(r,range(n*n)).slice(0,k).forEach(function(c){ needed[c]=1; lightsToggle(board,n,c); });
  var guard=0;
  while(board.every(function(v){ return !v; }) && guard++<30){
    var c2=ri(r,n*n); if(needed[c2]) delete needed[c2]; else needed[c2]=1; lightsToggle(board,n,c2);
  }
  return { n:n, board:board, needed:Object.keys(needed).map(Number) };
}

/* ---------------- 5. sliding puzzle ---------------- */
function slideAdj(a,b,n){ var ra=Math.floor(a/n), ca=a%n, rb=Math.floor(b/n), cb=b%n; return Math.abs(ra-rb)+Math.abs(ca-cb)===1; }
function slideSolved(t){ for(var i=0;i<t.length;i++) if(t[i]!==(i+1)%t.length) return false; return true; }
function genSlide(r,idx){
  var t=diff(idx), n = t<.36?3 : t<.72?4 : 5;
  var tiles=range(n*n).map(function(i){ return (i+1)%(n*n); });
  var blank=n*n-1, last=-1, moves=40+Math.round(t*120);
  for(var m=0;m<moves;m++){
    var nb=range(n*n).filter(function(i){ return slideAdj(i,blank,n) && i!==last; });
    var k=nb[ri(r,nb.length)];
    tiles[blank]=tiles[k]; tiles[k]=0; last=blank; blank=k;
  }
  if(slideSolved(tiles)){
    var nb2=range(n*n).filter(function(i){ return slideAdj(i,blank,n); })[0];
    tiles[blank]=tiles[nb2]; tiles[nb2]=0;
  }
  return { n:n, tiles:tiles };
}

/* ---------------- 6. math target ---------------- */
function evalLTR(nums,ops){
  var v=nums[0];
  for(var i=0;i<ops.length;i++){ var x=nums[i+1]; v = ops[i]==='+'? v+x : ops[i]==='-'? v-x : v*x; }
  return v;
}
function genMath(r,idx){
  var t=diff(idx), count = t<.30?3 : t<.65?4 : 5;
  var allowed = t<.20?['+','-'] : ['+','-','×'];
  var maxN=4+Math.round(t*8);
  for(var tryN=0;tryN<400;tryN++){
    var nums=[], ops=[], ok=true, v, i;
    for(i=0;i<count;i++) nums.push(1+ri(r,maxN));
    v=nums[0];
    for(i=1;i<count;i++){
      var op=pick(r,allowed); ops.push(op);
      v = op==='+'? v+nums[i] : op==='-'? v-nums[i] : v*nums[i];
      if(v<1||v>400){ ok=false; break; }
    }
    if(ok && v>=2) return { nums:nums, ops:ops, allowed:allowed, target:v };
  }
  return { nums:[2,3,4], ops:['+','+'], allowed:['+','-'], target:9 };
}

/* ---------------- 7. nonogram ---------------- */
function clueOf(line){ var out=[], c=0;
  for(var i=0;i<line.length;i++){ if(line[i]) c++; else if(c){ out.push(c); c=0; } }
  if(c) out.push(c); return out.length?out:[0];
}
function genNonogram(r,idx){
  var t=diff(idx), n = t<.26?5 : t<.52?6 : t<.80?7 : 8;
  var dens=.62-.12*t, sol, i, j;
  for(var tries=0;tries<60;tries++){
    sol=range(n*n).map(function(){ return r()<dens?1:0; });
    var bad=false;
    for(i=0;i<n && !bad;i++){ var rs=0, cs=0;
      for(j=0;j<n;j++){ rs+=sol[i*n+j]; cs+=sol[j*n+i]; }
      if(!rs||!cs) bad=true; }
    if(!bad) break;
  }
  for(i=0;i<n;i++){ var rs2=0; for(j=0;j<n;j++) rs2+=sol[i*n+j]; if(!rs2) sol[i*n+ri(r,n)]=1; }
  for(j=0;j<n;j++){ var cs2=0; for(i=0;i<n;i++) cs2+=sol[i*n+j]; if(!cs2) sol[ri(r,n)*n+j]=1; }
  var rowClues=[], colClues=[];
  for(i=0;i<n;i++){ var lr=[]; for(j=0;j<n;j++) lr.push(sol[i*n+j]); rowClues.push(clueOf(lr)); }
  for(j=0;j<n;j++){ var lc=[]; for(i=0;i<n;i++) lc.push(sol[i*n+j]); colClues.push(clueOf(lc)); }
  return { n:n, sol:sol, rowClues:rowClues, colClues:colClues };
}

/* ---------------- 8. odd one out ---------------- */
function genOdd(r,idx){
  var t=diff(idx), counts=[4,4,6,6,6,8,8,9,9,9,9];
  var count=counts[Math.min(counts.length-1,Math.round(t*10))];
  var props = t<.20 ? ['shape','color','size'] : ['shape','color','size','rot','dots'];
  var prop=pick(r,props), shapes=['circle','square','triangle','diamond','pentagon'], hues=[8,32,95,170,205,262,320];
  var baseShape = prop==='rot' ? pick(r,['triangle','pentagon','square']) : pick(r,shapes);
  var base={ shape:baseShape, hue:pick(r,hues), size:1, rot:0, dots:(prop==='dots'?2+ri(r,2):1+ri(r,3)) };
  var odd={ shape:base.shape, hue:base.hue, size:base.size, rot:base.rot, dots:base.dots };
  if(prop==='shape'){ var s; do{ s=pick(r,shapes); }while(s===base.shape); odd.shape=s; }
  else if(prop==='color'){ var dh=Math.round(70-40*t); odd.hue=(base.hue+(r()<.5?dh:360-dh))%360; }
  else if(prop==='size'){ var ds=.30-.15*t; odd.size=1+(r()<.5?ds:-ds); }
  else if(prop==='rot'){ odd.rot=Math.round(45-25*t); }
  else { odd.dots=base.dots+(r()<.5?1:-1); if(odd.dots<1) odd.dots=base.dots+1; }
  var oddIdx=ri(r,count), items=[];
  for(var i=0;i<count;i++) items.push(i===oddIdx?odd:base);
  return { items:items, odd:oddIdx };
}

/* ---------------- 9. water sort ---------------- */
var WS_CAP=4;
function wsTop(t){ return t.length? t[t.length-1] : -1; }
function wsUniform(t){ for(var i=1;i<t.length;i++) if(t[i]!==t[0]) return false; return true; }
function wsSolved(tubes){
  for(var i=0;i<tubes.length;i++){ var t=tubes[i];
    if(t.length===0) continue;
    if(t.length!==WS_CAP || !wsUniform(t)) return false; }
  return true;
}
function wsPour(tubes,a,b){
  var from=tubes[a], to=tubes[b];
  if(!from.length) return 0;
  if(to.length>=WS_CAP) return 0;
  var col=wsTop(from);
  if(to.length && wsTop(to)!==col) return 0;
  var cnt=0, i;
  for(i=from.length-1;i>=0 && from[i]===col;i--) cnt++;
  cnt=Math.min(cnt, WS_CAP-to.length);
  for(i=0;i<cnt;i++){ to.push(from.pop()); }
  return cnt;
}
function wsKey(tubes){ return tubes.map(function(t){ return t.join(','); }).sort().join('|'); }
function wsSolvable(tubes,limit){
  var start=tubes.map(function(t){ return t.slice(); });
  var stack=[start], seen={}, steps=0, n=tubes.length;
  seen[wsKey(start)]=1;
  while(stack.length){
    if(++steps>limit) return false;
    var cur=stack.pop();
    if(wsSolved(cur)) return true;
    for(var a=0;a<n;a++){
      if(!cur[a].length) continue;
      if(cur[a].length===WS_CAP && wsUniform(cur[a])) continue;
      for(var b=0;b<n;b++){
        if(a===b) continue;
        if(cur[b].length>=WS_CAP) continue;
        if(cur[b].length && wsTop(cur[b])!==wsTop(cur[a])) continue;
        if(!cur[b].length && wsUniform(cur[a])) continue;
        var nx=cur.map(function(t){ return t.slice(); });
        if(!wsPour(nx,a,b)) continue;
        var k=wsKey(nx);
        if(!seen[k]){ seen[k]=1; stack.push(nx); }
      }
    }
  }
  return false;
}
function genWater(r,idx){
  var t=diff(idx);
  var colors=Math.min(8, 3+Math.round(t*5));
  var empties = colors<=4?2:2;
  var tubes, tries;
  for(tries=0;tries<60;tries++){
    var units=[]; for(var c=0;c<colors;c++) for(var k=0;k<WS_CAP;k++) units.push(c);
    units=shuffled(r,units);
    tubes=[];
    for(var i=0;i<colors;i++) tubes.push(units.slice(i*WS_CAP,(i+1)*WS_CAP));
    for(i=0;i<empties;i++) tubes.push([]);
    if(wsSolved(tubes)) continue;
    if(wsSolvable(tubes,40000)) break;
  }
  return { colors:colors, tubes:tubes, cap:WS_CAP };
}

/* ---------------- 10. pipes ---------------- */
var DIR=[{b:1,dr:-1,dc:0,o:4},{b:2,dr:0,dc:1,o:8},{b:4,dr:1,dc:0,o:1},{b:8,dr:0,dc:-1,o:2}];
function rotCW(m){ return ((m<<1)|(m>>3))&15; }
function pipesSolved(mask,n){
  for(var i=0;i<n*n;i++){
    var row=Math.floor(i/n), col=i%n;
    for(var d=0;d<4;d++){
      if(!(mask[i]&DIR[d].b)) continue;
      var rr=row+DIR[d].dr, cc=col+DIR[d].dc;
      if(rr<0||rr>=n||cc<0||cc>=n) return false;
      if(!(mask[rr*n+cc]&DIR[d].o)) return false;
    }
  }
  return true;
}
function genPipes(r,idx){
  var t=diff(idx), n = t<.25?3 : t<.55?4 : t<.82?5 : 6;
  var mask=new Array(n*n).fill(0), seen=new Array(n*n).fill(false);
  var stack=[ri(r,n*n)]; seen[stack[0]]=true;
  while(stack.length){
    var cur=stack[stack.length-1], row=Math.floor(cur/n), col=cur%n, opts=[];
    for(var d=0;d<4;d++){
      var rr=row+DIR[d].dr, cc=col+DIR[d].dc;
      if(rr<0||rr>=n||cc<0||cc>=n) continue;
      if(seen[rr*n+cc]) continue;
      opts.push(d);
    }
    if(!opts.length){ stack.pop(); continue; }
    var dd=opts[ri(r,opts.length)];
    var nxt=(row+DIR[dd].dr)*n+(col+DIR[dd].dc);
    mask[cur]|=DIR[dd].b; mask[nxt]|=DIR[dd].o;
    seen[nxt]=true; stack.push(nxt);
  }
  var sol=mask.slice(), start=mask.slice(), spin=0;
  for(var i=0;i<n*n;i++){
    var k=ri(r,4); spin+=k;
    for(var q=0;q<k;q++) start[i]=rotCW(start[i]);
  }
  if(pipesSolved(start,n)){ start[0]=rotCW(start[0]); }
  return { n:n, mask:start, sol:sol };
}

/* ---------------- 11. maze ---------------- */
function genMaze(r,idx){
  var t=diff(idx), n = t<.22?5 : t<.48?6 : t<.72?8 : 10;
  var open=new Array(n*n).fill(0), seen=new Array(n*n).fill(false);
  var stack=[0]; seen[0]=true;
  while(stack.length){
    var cur=stack[stack.length-1], row=Math.floor(cur/n), col=cur%n, opts=[];
    for(var d=0;d<4;d++){
      var rr=row+DIR[d].dr, cc=col+DIR[d].dc;
      if(rr<0||rr>=n||cc<0||cc>=n||seen[rr*n+cc]) continue;
      opts.push(d);
    }
    if(!opts.length){ stack.pop(); continue; }
    var dd=opts[ri(r,opts.length)], nxt=(row+DIR[dd].dr)*n+(col+DIR[dd].dc);
    open[cur]|=DIR[dd].b; open[nxt]|=DIR[dd].o;
    seen[nxt]=true; stack.push(nxt);
  }
  var goal=n*n-1, dist=new Array(n*n).fill(-1), q=[goal]; dist[goal]=0;
  while(q.length){
    var c=q.shift(), rw=Math.floor(c/n), cl=c%n;
    for(var d2=0;d2<4;d2++){
      if(!(open[c]&DIR[d2].b)) continue;
      var r2=rw+DIR[d2].dr, c2=cl+DIR[d2].dc, id=r2*n+c2;
      if(r2<0||r2>=n||c2<0||c2>=n||dist[id]>=0) continue;
      dist[id]=dist[c]+1; q.push(id);
    }
  }
  return { n:n, open:open, start:0, goal:goal, dist:dist, best:dist[0] };
}

/* ---------------- 12. simon ---------------- */
function genSimon(r,idx){
  var t=diff(idx), pads = t<.30?4 : t<.70?5 : 6;
  var len=3+Math.round(t*9), seq=[];
  for(var i=0;i<len;i++) seq.push(ri(r,pads));
  return { pads:pads, seq:seq };
}

/* ---------------- 13. match-3 (تطابق ثلاثة) ---------------- */
function m3Matches(b,cols,rows){
  var hit={},x,y,i,run,c,out=[];
  for(y=0;y<rows;y++){ run=1;
    for(x=1;x<=cols;x++){
      c = x<cols ? b[y*cols+x] : -2;
      if(c>=0 && c===b[y*cols+x-1]) run++;
      else { if(run>=3) for(i=1;i<=run;i++) hit[y*cols+x-i]=1; run=1; }
    }
  }
  for(x=0;x<cols;x++){ run=1;
    for(y=1;y<=rows;y++){
      c = y<rows ? b[y*cols+x] : -2;
      if(c>=0 && c===b[(y-1)*cols+x]) run++;
      else { if(run>=3) for(i=1;i<=run;i++) hit[(y-i)*cols+x]=1; run=1; }
    }
  }
  for(var k in hit) out.push(+k);
  return out;
}
function m3Swap(b,i,j){ var t=b[i]; b[i]=b[j]; b[j]=t; }
function m3Moves(b,cols,rows){
  var out=[],x,y,i,j;
  for(y=0;y<rows;y++) for(x=0;x<cols;x++){
    i=y*cols+x;
    if(x+1<cols){ j=i+1; m3Swap(b,i,j); if(m3Matches(b,cols,rows).length) out.push([i,j]); m3Swap(b,i,j); }
    if(y+1<rows){ j=i+cols; m3Swap(b,i,j); if(m3Matches(b,cols,rows).length) out.push([i,j]); m3Swap(b,i,j); }
  }
  return out;
}
function m3Drop(b,cols,rows,r,colors){
  for(var x=0;x<cols;x++){
    var w=rows-1,y;
    for(y=rows-1;y>=0;y--) if(b[y*cols+x]>=0){ var v=b[y*cols+x]; b[y*cols+x]=-1; b[w*cols+x]=v; w--; }
    for(;w>=0;w--) b[w*cols+x]=ri(r,colors);
  }
}
function m3Board(r,cols,rows,colors){
  var b=new Array(cols*rows),i,g,tries=0;
  do{
    for(i=0;i<b.length;i++) b[i]=ri(r,colors);
    for(g=0;g<60;g++){
      var m=m3Matches(b,cols,rows);
      if(!m.length) break;
      for(i=0;i<m.length;i++) b[m[i]]=ri(r,colors);
    }
    tries++;
  } while(tries<80 && (m3Matches(b,cols,rows).length>0 || m3Moves(b,cols,rows).length===0));
  return b;
}
function genMatch3(r,idx){
  var t=diff(idx);
  var cols=6, rows = t<.35?6 : t<.7?7 : 8;
  var colors=Math.min(6, 4+Math.round(t*2));
  var goal=26+Math.round(t*34);
  var moves=Math.max(14, Math.round(goal/3.2)+8);
  return { cols:cols, rows:rows, colors:colors, goal:goal, moves:moves, board:m3Board(r,cols,rows,colors) };
}

/* ---------------- 14. blast (الفرقعة) ---------------- */
function bgGroup(b,cols,rows,i){
  var c=b[i]; if(c==null||c<0) return [];
  var seen={}, st=[i], out=[], k,x,y,nb,j,q;
  seen[i]=1;
  while(st.length){
    k=st.pop(); out.push(k);
    x=k%cols; y=(k-x)/cols; nb=[];
    if(x>0) nb.push(k-1);
    if(x+1<cols) nb.push(k+1);
    if(y>0) nb.push(k-cols);
    if(y+1<rows) nb.push(k+cols);
    for(q=0;q<nb.length;q++){ j=nb[q]; if(!seen[j] && b[j]===c){ seen[j]=1; st.push(j); } }
  }
  return out;
}
function bgBest(b,cols,rows,color){
  var seen={}, best=[], i, g;
  for(i=0;i<b.length;i++){
    if(seen[i] || b[i]<0) continue;
    if(color!=null && b[i]!==color){ seen[i]=1; continue; }
    g=bgGroup(b,cols,rows,i);
    for(var q=0;q<g.length;q++) seen[g[q]]=1;
    if(g.length>=2 && g.length>best.length) best=g;
  }
  return best;
}
/* التعبئة تميل شويّة للّون المطلوب، كيما ألعاب المطابقة المعروفة، باش اللعبة تبقى عادلة */
function bgDrop(b,cols,rows,r,colors,target){
  for(var x=0;x<cols;x++){
    var w=rows-1,y,v;
    for(y=rows-1;y>=0;y--) if(b[y*cols+x]>=0){ v=b[y*cols+x]; b[y*cols+x]=-1; b[w*cols+x]=v; w--; }
    for(;w>=0;w--) b[w*cols+x]= (r()<0.4? target : ri(r,colors));
  }
}
function genBlast(r,idx){
  var t=diff(idx);
  var cols = 7, rows = t<.35?7 : t<.7?8 : 9;   /* 7 أعمدة باش الخانة تبقى كبيرة للصبع */
  var colors=Math.min(6, 4+Math.round(t*2));
  var b=new Array(cols*rows), i;
  for(i=0;i<b.length;i++) b[i]=ri(r,colors);
  var target=ri(r,colors);
  var n=0; for(i=0;i<b.length;i++) if(b[i]===target) n++;
  if(n<6){ for(i=0;i<6;i++) b[ri(r,b.length)]=target; }
  if(!bgBest(b,cols,rows,target).length){ b[1]=target; b[0]=target; }
  var goal=16+Math.round(t*24);
  var moves=Math.max(16, Math.round(goal/1.15)+9);
  return { cols:cols, rows:rows, colors:colors, target:target, goal:goal, moves:moves, board:b };
}

/* ---------------- 15. dots (ربط النقاط) ---------------- */
function dtNeighbor(cols,rows,a,b){
  var ax=a%cols, ay=(a-ax)/cols, bx=b%cols, by=(b-bx)/cols;
  return Math.abs(ax-bx)+Math.abs(ay-by)===1;
}
function dtLongest(b,cols,rows,cap){
  var best=[], steps=0, limit=cap||30000;
  function walk(path,seen){
    if(steps++>limit) return;
    if(path.length>best.length) best=path.slice();
    var k=path[path.length-1], x=k%cols, y=(k-x)/cols, nb=[],q,j;
    if(x>0) nb.push(k-1);
    if(x+1<cols) nb.push(k+1);
    if(y>0) nb.push(k-cols);
    if(y+1<rows) nb.push(k+cols);
    for(q=0;q<nb.length;q++){
      j=nb[q];
      if(seen[j] || b[j]!==b[k]) continue;
      seen[j]=1; path.push(j); walk(path,seen); path.pop(); seen[j]=0;
    }
  }
  for(var i=0;i<b.length;i++){
    if(b[i]<0) continue;
    var seen={}; seen[i]=1; walk([i],seen);
    if(best.length>=6) break;
  }
  return best;
}
/* كي ما تبقاش حتى نقطتين جنب بعضهم، نخلطو اللوحة من جديد */
function dtReroll(b,cols,rows,r,colors){
  var tries=0,i;
  do{
    for(i=0;i<b.length;i++) b[i]=ri(r,colors);
    tries++;
  } while(tries<40 && dtLongest(b,cols,rows,8000).length<2);
  return b;
}
function genDots(r,idx){
  var t=diff(idx);
  var n = t<.4?6:7;
  var colors=Math.min(6, 4+Math.round(t*2));
  var b=new Array(n*n), i;
  for(i=0;i<b.length;i++) b[i]=ri(r,colors);
  if(dtLongest(b,n,n,8000).length<2){ b[1]=b[0]; }
  var goal=20+Math.round(t*24);
  var moves=Math.max(15, Math.round(goal/1.55)+9);
  return { cols:n, rows:n, colors:colors, goal:goal, moves:moves, board:b };
}
