export type Game = "sudoku"|"puzzle";
export type Level = "easy"|"medium"|"hard";
export type Player = "hamza"|"berre";
export type PuzzleImage = "coast"|"lily-garden"|"alpine";
export function normalizePuzzleImage(value:unknown):PuzzleImage{return value==="lily-garden"||value==="alpine"?value:"coast"}
export type Core = { board:number[]; owners:(Player|null)[]; notes:number[][]; moves:Record<Player,number>; hints:number; turn:Player; finished:number|null };
export type State = Core & { game:Game; level:Level; puzzleImage?:PuzzleImage; solution:number[]; givens:number[]; size:number; started:number; id:string; history:Core[] };
export type Action = {type:"new";game:Game;level:Level;puzzleImage?:PuzzleImage} | {type:"value";index:number;value:number;actor:Player;note?:boolean} | {type:"swap";a:number;b:number;actor:Player} | {type:"hint";index?:number;actor:Player} | {type:"undo"} | {type:"reset"};
export const levels = {easy:"Kolay",medium:"Orta",hard:"Zor"};
const other=(p:Player):Player=>p==="hamza"?"berre":"hamza";
function rng(seed:number){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function shuffle<T>(arr:T[],r:()=>number){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function solutions(b:number[],limit=2):number {
  let count=0;
  function visit(){
    if(count>=limit)return;
    let best=-1, opts:number[]=[];
    for(let i=0;i<81;i++) if(!b[i]){
      const r=Math.floor(i/9),c=i%9,used=new Set<number>();
      for(let k=0;k<9;k++){used.add(b[r*9+k]);used.add(b[k*9+c]);used.add(b[(Math.floor(r/3)*3+Math.floor(k/3))*9+Math.floor(c/3)*3+k%3])}
      const a=[1,2,3,4,5,6,7,8,9].filter(n=>!used.has(n));
      if(!a.length)return;
      if(best===-1||a.length<opts.length){best=i;opts=a;if(a.length===1)break}
    }
    if(best===-1){count++;return}
    for(const n of opts){b[best]=n;visit();b[best]=0;if(count>=limit)break}
  }
  visit(); return count
}
function sudoku(seed:number,level:Level){
  const r=rng(seed),g=[0,1,2],rows=shuffle(g,r).flatMap(a=>shuffle(g,r).map(b=>a*3+b)),cols=shuffle(g,r).flatMap(a=>shuffle(g,r).map(b=>a*3+b)),digits=shuffle([1,2,3,4,5,6,7,8,9],r);
  const solution=rows.flatMap(row=>cols.map(col=>digits[(row*3+Math.floor(row/3)+col)%9]));
  const givens=[...solution];const target={easy:42,medium:34,hard:27}[level];let left=81;
  for(const i of shuffle(Array.from({length:81},(_,i)=>i),r)){
    if(left<=target)break;const n=givens[i];givens[i]=0;
    if(solutions([...givens])===1)left--;else givens[i]=n;
  }
  return {solution,givens};
}
export function newGame(game:Game="sudoku",level:Level="easy",seed=Date.now(),picture:PuzzleImage="coast"):State{
  const size=game==="sudoku"?9:({easy:3,medium:4,hard:5}[level]);
  const length=size*size;
  const generated=game==="sudoku"?sudoku(seed,level):{solution:Array.from({length},(_,i)=>i),givens:[]};
  let board=game==="sudoku"?[...generated.givens]:shuffle(generated.solution,rng(seed));
  if(game==="puzzle"&&board.every((v,i)=>v===i))[board[0],board[1]]=[board[1],board[0]];
  return {game,level,size,puzzleImage:normalizePuzzleImage(picture),...generated,board,owners:Array(length).fill(null),notes:Array.from({length},()=>[]),moves:{hamza:0,berre:0},hints:3,turn:"hamza",started:seed,finished:null,id:seed.toString(36),history:[]};
}
function core(s:State):Core{return {board:s.board,owners:s.owners,notes:s.notes,moves:s.moves,hints:s.hints,turn:s.turn,finished:s.finished}}
export function reduceGame(s:State,a:Action):State{
  if(a.type==="new"){
    if(!["sudoku","puzzle"].includes(a.game)||!["easy","medium","hard"].includes(a.level))return s;
    return newGame(a.game,a.level,Date.now(),normalizePuzzleImage(a.puzzleImage??s.puzzleImage))
  }
  if(a.type==="reset")return newGame(s.game,s.level,Date.now(),normalizePuzzleImage(s.puzzleImage));
  if(a.type==="undo"){if(!s.history.length)return s;return {...s,...s.history[s.history.length-1],history:s.history.slice(0,-1)}}
  if(s.finished||!("actor" in a)||!["hamza","berre"].includes(a.actor))return s;
  const actor=a.actor, b=[...s.board],o=[...s.owners],n=s.notes.map(x=>[...x]);
  let hints=s.hints, changed=false;
  const valid=(i:number)=>Number.isInteger(i)&&i>=0&&i<b.length;
  if(a.type==="value"&&s.game==="sudoku"&&valid(a.index)&&!s.givens[a.index]&&Number.isInteger(a.value)&&a.value>=0&&a.value<=9){
    const i=a.index,v=a.value;
    if(a.note&&v&&b[i]===0){n[i]=n[i].includes(v)?n[i].filter(x=>x!==v):[...n[i],v].sort();changed=true}
    else if(!a.note||v===0){if(b[i]!==v||n[i].length){b[i]=v;n[i]=[];o[i]=v?actor:null;changed=true}}
  }
  if(a.type==="swap"&&s.game==="puzzle"&&valid(a.a)&&valid(a.b)&&a.a!==a.b){
    [b[a.a],b[a.b]]=[b[a.b],b[a.a]];o[a.a]=actor;o[a.b]=actor;changed=true
  }
  if(a.type==="hint"&&hints>0){
    if(s.game==="sudoku"){
      const i=a.index!==undefined&&valid(a.index)&&!s.givens[a.index]&&b[a.index]!==s.solution[a.index]?a.index:b.findIndex((v,i)=>v!==s.solution[i]);
      if(i>=0){b[i]=s.solution[i];n[i]=[];o[i]=actor;changed=true}
    }else{const i=b.findIndex((v,i)=>v!==i);if(i>=0){const j=b.indexOf(i);[b[i],b[j]]=[b[j],b[i]];o[i]=actor;o[j]=actor;changed=true}}
    if(changed)hints--;
  }
  if(!changed)return s;
  return {...s,board:b,owners:o,notes:n,hints,moves:{...s.moves,[actor]:s.moves[actor]+1},turn:other(actor),finished:b.every((v,i)=>v===s.solution[i])?Date.now():null,history:[...s.history.slice(-19),core(s)]}
}
export function conflicts(board:number[],i:number){const v=board[i];if(!v)return false;const r=Math.floor(i/9),c=i%9;return board.some((n,j)=>j!==i&&n===v&&(Math.floor(j/9)===r||j%9===c||(Math.floor(j/27)===Math.floor(i/27)&&Math.floor((j%9)/3)===Math.floor(c/3))))}
export function progress(s:State){return s.game==="sudoku"?s.board.filter((x,i)=>!s.givens[i]&&x===s.solution[i]).length:s.board.filter((x,i)=>x===i).length}
export function goal(s:State){return s.game==="sudoku"?s.givens.filter(x=>!x).length:s.board.length}
