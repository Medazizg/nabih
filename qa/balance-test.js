/* يلعب الألعاب الجديدة آلياً باش يتثبّت أنّ الهدف يتوصلّو قبل ما تخلص الحركات */
const fs=require('fs'), vm=require('vm');
const ctx={ console, Math, Object, Array, JSON, String, Number };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('www/js/gen.js','utf8'),ctx);
function gseed(k,n){ let h=2166136261>>>0; const s=k+'#'+n; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h>>>0; }

function playM3(G,r){
  let b=G.board.slice(), got=0, left=G.moves;
  while(left>0 && got<G.goal){
    let mv=ctx.m3Moves(b,G.cols,G.rows);
    if(!mv.length){ b=ctx.m3Board(r,G.cols,G.rows,G.colors); continue; }
    let best=mv[0], bn=0;
    for(const m of mv){ ctx.m3Swap(b,m[0],m[1]); const n=ctx.m3Matches(b,G.cols,G.rows).length; ctx.m3Swap(b,m[0],m[1]); if(n>bn){bn=n;best=m;} }
    ctx.m3Swap(b,best[0],best[1]); left--;
    for(let g=0;g<40;g++){
      const mm=ctx.m3Matches(b,G.cols,G.rows);
      if(!mm.length) break;
      got+=mm.length; mm.forEach(i=>b[i]=-1); ctx.m3Drop(b,G.cols,G.rows,r,G.colors);
    }
  }
  return {got,left};
}
function playBlast(G,r){
  let b=G.board.slice(), got=0, left=G.moves;
  while(left>0 && got<G.goal){
    let g=ctx.bgBest(b,G.cols,G.rows,G.target);
    if(!g.length) g=ctx.bgBest(b,G.cols,G.rows,null);
    if(!g.length) break;
    g.forEach(i=>{ if(b[i]===G.target) got++; b[i]=-1; });
    ctx.bgDrop(b,G.cols,G.rows,r,G.colors,G.target); left--;
  }
  return {got,left};
}
function playDots(G,r){
  let b=G.board.slice(), got=0, left=G.moves;
  while(left>0 && got<G.goal){
    let p=ctx.dtLongest(b,G.cols,G.rows,20000);
    if(p.length<2){ ctx.dtReroll(b,G.cols,G.rows,r,G.colors); p=ctx.dtLongest(b,G.cols,G.rows,20000); if(p.length<2) break; }
    got+=p.length; p.forEach(i=>b[i]=-1);
    ctx.m3Drop(b,G.cols,G.rows,r,G.colors); left--;
  }
  return {got,left};
}
let fails=[], stat={};
for(const k of ['match3','blast','dots'])
for(let n=1;n<=1000;n+=5){
  const idx=n-1;
  const r=ctx.mulberry(gseed(k,n));
  const G = k==='match3'? ctx.genMatch3(r,idx) : k==='blast'? ctx.genBlast(r,idx) : ctx.genDots(r,idx);
  const res = k==='match3'? playM3(G,r) : k==='blast'? playBlast(G,r) : playDots(G,r);
  stat[k]=stat[k]||{n:0,spare:0,min:99};
  stat[k].n++;
  if(res.got<G.goal) fails.push(n+' '+k+' → '+res.got+'/'+G.goal+' في '+G.moves+' حركة');
  else { stat[k].spare+=res.left; stat[k].min=Math.min(stat[k].min,res.left); }
}
for(const k in stat) console.log(k,'| معدّل الحركات الباقية:',(stat[k].spare/stat[k].n).toFixed(1),'| أقلّ:',stat[k].min);
if(fails.length){ console.log('✗ ما وصلوش للهدف:',fails.length); fails.slice(0,12).forEach(f=>console.log('  ',f)); }
else console.log('✓ كل المستويات الجديدة يتحلّو قبل ما تخلص الحركات');
process.exit(fails.length?1:0);
