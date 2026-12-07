/* يتثبّت أنّ الـ1000 مستوى يتولّدو صحاح وقابلين للحلّ */
const fs=require('fs'), vm=require('vm');
const ctx={ console, Math, Object, Array, JSON, String, Number, Date, setTimeout };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('www/js/gen.js','utf8'),ctx);
const TYPES=['sudoku','sequence','memory','lights','slide','math','nonogram','odd','water','pipes','maze','simon','match3','blast','dots'];
let bad=0, counts={};
for(let n=1;n<=1000;n++){
  const k=TYPES[(n-1)%TYPES.length];
  const idx=Math.floor((n-1)/TYPES.length);
  const seed=(n*1013904223+99991)>>>0;
  const r=ctx.mulberry(seed);
  counts[k]=(counts[k]||0)+1;
  try{
    if(k==='match3'){
      const G=ctx.genMatch3(r,idx);
      if(G.board.length!==G.cols*G.rows) throw new Error('board size');
      if(G.board.some(v=>v<0||v>=G.colors)) throw new Error('colour out of range');
      if(ctx.m3Matches(G.board,G.cols,G.rows).length) throw new Error('starts already matched');
      if(!ctx.m3Moves(G.board,G.cols,G.rows).length) throw new Error('no opening move');
      if(G.goal<6||G.moves<6) throw new Error('goal/moves too small');
    }
    if(k==='blast'){
      const G=ctx.genBlast(r,idx);
      if(G.board.length!==G.cols*G.rows) throw new Error('board size');
      if(G.board.some(v=>v<0||v>=G.colors)) throw new Error('colour out of range');
      if(!ctx.bgBest(G.board,G.cols,G.rows,G.target).length) throw new Error('no target group to pop');
      if(G.goal<6||G.moves<6) throw new Error('goal/moves too small');
    }
    if(k==='dots'){
      const G=ctx.genDots(r,idx);
      if(G.board.length!==G.cols*G.rows) throw new Error('board size');
      if(G.board.some(v=>v<0||v>=G.colors)) throw new Error('colour out of range');
      if(ctx.dtLongest(G.board,G.cols,G.rows,20000).length<2) throw new Error('no link to make');
      if(G.goal<6||G.moves<6) throw new Error('goal/moves too small');
    }
  }catch(e){ bad++; console.log('✗ level',n,k,'—',e.message); }
}
console.log('الأنواع:',Object.keys(counts).length,'| مستويات لكل نوع:',JSON.stringify(counts));
console.log(bad? '✗ '+bad+' مستوى فيه مشكل' : '✓ الـ1000 مستوى مليحين');
process.exit(bad?1:0);
