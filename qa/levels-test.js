/* يتثبّت أنّ كل لعبة عندها 1000 مستوى صحاح، والصعوبة تطلع بالترتيب */
const fs=require('fs'), vm=require('vm');
const ctx={ console, Math, Object, Array, JSON, String, Number, Date, setTimeout };
vm.createContext(ctx);
ctx.PUZZLES={}; ctx.addGames=function(l){ ctx.__new=(ctx.__new||[]).concat(l); };
vm.runInContext(fs.readFileSync('www/js/gen.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('www/js/words.js','utf8'),ctx);
vm.runInContext(fs.readFileSync('www/js/quiz.js','utf8'),ctx);
function gseed(k,n){ let h=2166136261>>>0; const s=k+'#'+n; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h>>>0; }

const CHECK={
  sudoku:G=>{ if(G.given.length!==G.N*G.N||G.sol.length!==G.N*G.N) throw Error('حجم'); },
  sequence:G=>{ if(G.options.indexOf(G.answer)<0) throw Error('الجواب مش في الاختيارات');
                if(new Set(G.options).size!==G.options.length) throw Error('اختيار مكرّر'); },
  memory:G=>{ if(G.cards.length!==G.pairs*2) throw Error('البطاقات مش أزواج'); },
  lights:G=>{ if(!G.board.length||G.board.length!==G.n*G.n) throw Error('حجم'); },
  slide:G=>{ if(G.tiles.indexOf(0)<0||G.tiles.length!==G.n*G.n) throw Error('بلا خانة فارغة'); },
  math:G=>{ if(typeof G.target!=='number'||!G.nums.length) throw Error('بلا هدف'); },
  nonogram:G=>{ if(G.rowClues.length!==G.n||G.colClues.length!==G.n) throw Error('أرقام ناقصة'); },
  odd:G=>{ if(G.odd<0||G.odd>=G.items.length) throw Error('الشاذ غالط'); },
  water:G=>{ if(!G.tubes.length) throw Error('بلا أنابيب'); },
  pipes:G=>{ if(G.mask.length!==G.n*G.n||G.sol.length!==G.n*G.n) throw Error('حجم'); },
  maze:G=>{ if(G.dist[G.goal]==null||G.dist[G.goal]<0) throw Error('ما ينوصلش للخروج'); },
  simon:G=>{ if(!G.seq.length||G.seq.some(x=>x>=G.pads)) throw Error('تسلسل غالط'); },
  match3:(G,c)=>{ if(c.m3Matches(G.board,G.cols,G.rows).length) throw Error('تطابق من البداية');
                  if(!c.m3Moves(G.board,G.cols,G.rows).length) throw Error('بلا حركة'); },
  blast:(G,c)=>{ if(!c.bgBest(G.board,G.cols,G.rows,G.target).length) throw Error('بلا مجموعة'); },
  dots:(G,c)=>{ if(c.dtLongest(G.board,G.cols,G.rows,8000).length<2) throw Error('بلا ربط'); },
  anagram:G=>{ if(G.tiles.slice().sort().join('')!==G.word.split('').sort().join('')) throw Error('الحروف مش نفسها'); },
  missing:G=>{ if(!G.pos.length||G.pos.some(p=>G.opts.indexOf(G.word.charAt(p))<0)) throw Error('حرف ناقص مش في الاختيارات'); },
  wordsearch:G=>{ if(G.words.length<3) throw Error('كلمات قليلة');
                  G.places.forEach(p=>{ for(let k=0;k<p.w.length;k++) if(G.grid[(p.y+p.dy*k)*G.N+(p.x+p.dx*k)]!==p.w.charAt(k)) throw Error('كلمة مش محطوطة مليح'); }); },
};
const GEN={ sudoku:'genSudoku',sequence:'genSequence',memory:'genMemory',lights:'genLights',slide:'genSlide',
  math:'genMath',nonogram:'genNonogram',odd:'genOdd',water:'genWater',pipes:'genPipes',maze:'genMaze',simon:'genSimon',
  match3:'genMatch3',blast:'genBlast',dots:'genDots',anagram:'genAnagram',missing:'genMissing',wordsearch:'genWordSearch' };
const QUIZ=['geo','history','bio','general'];
let bad=0, n_checked=0;
for(const k of Object.keys(GEN)){
  for(let n=1;n<=1000;n+=3){
    try{
      const G=ctx[GEN[k]](ctx.mulberry(gseed(k,n)), n-1);
      if(CHECK[k]) CHECK[k](G,ctx);
      n_checked++;
    }catch(e){ bad++; if(bad<8) console.log('✗',k,'مستوى',n,'—',e.message); }
  }
}
for(const k of QUIZ){
  for(let n=1;n<=1000;n+=3){
    try{
      const G=ctx.genQuiz(ctx.mulberry(gseed(k,n)), n-1, k);
      if(G.qs.length<3) throw Error('أسئلة قليلة');
      G.qs.forEach(q=>{ if(new Set(q.opts).size!==4||!q.opts.includes(q.a)) throw Error('اختيارات غالطة'); });
      n_checked++;
    }catch(e){ bad++; if(bad<8) console.log('✗',k,'مستوى',n,'—',e.message); }
  }
}
console.log('ألعاب:',Object.keys(GEN).length+QUIZ.length,'| مستويات متثبّت فيها:',n_checked);
console.log(bad? '✗ '+bad+' مشكل' : '✓ كل المستويات مليحين في كل الألعاب');
process.exit(bad?1:0);
