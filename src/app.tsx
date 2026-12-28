
import {useState,useEffect,useRef,useCallback} from "react";
import {Grid3X3,Puzzle,Users,Clock,Lightbulb,Undo2,Eraser,Pencil,RotateCcw,Check,Copy,Link2,X,Image as ImageIcon,ChevronDown,Sparkles,Shuffle,Wifi,Play,House} from "lucide-react";
import {newGame,reduceGame,conflicts,progress,goal,levels,normalizePuzzleImage,type PuzzleImage,type State,type Game,type Level,type Player,type Action} from "./game";

const API="https://berre-ve-ben-oyun-kosesi.leanamber34.chatgpt.site/api/room";
const puzzleChoices:{id:PuzzleImage;title:string;src:string;alt:string}[]=[
 {id:"coast",title:"Sahil kafesi",src:"./assets/puzzle.webp",alt:"Deniz kenarındaki Akdeniz kafesi"},
 {id:"lily-garden",title:"Lilyum bahçesi",src:"./assets/puzzle-lilies.webp",alt:"Lilyumların açtığı çiçek bahçesi"},
 {id:"alpine",title:"Alp gölü",src:"./assets/puzzle-alpine.webp",alt:"Dağların arasındaki turkuaz göl"},
];
const initial=newGame("sudoku","easy",1727000000000);
const playerName=(p:Player)=>p==="hamza"?"Hamza":"Berre";
const localKey="berre-ben-v1";
const formatTime=(v:number)=>`${String(Math.floor(v/60)).padStart(2,"0")}:${String(v%60).padStart(2,"0")}`;
type Room={code:string;version:number;actor:Player};
type Res={state:State;version:number;code?:string;error?:string};
function avatar(p:Player){return p==="hamza"?"H":"B"}
type XY = [number,number];
type Curve = {points:XY[]; color:string; delay:number};
const violet="#8a73b8", rose="#b9789c", plum="#7563a3";
const segment=(x1:number,y1:number,x2:number,y2:number):XY[]=>[[x1,y1],[x2,y2]];
const arc=(x:number,cy:number,rx:number,ry:number):XY[]=>Array.from({length:65},(_,i)=>{
  const t=Math.PI*i/64;return [x+rx*Math.sin(t),cy+ry*Math.cos(t)]
});
const letterCurves:Curve[]=[
  {points:segment(1,1.4,1,5.2),color:violet,delay:0},
  {points:arc(1,4.25,1.10,.95),color:violet,delay:.12},
  {points:arc(1,2.35,1.18,.95),color:violet,delay:.24},
  {points:segment(3.22,1.4,3.22,5.2),color:rose,delay:.55},
  {points:segment(3.22,5.2,4.92,5.2),color:rose,delay:.65},
  {points:segment(3.22,3.3,4.65,3.3),color:rose,delay:.74},
  {points:segment(3.22,1.4,4.92,1.4),color:rose,delay:.84},
  {points:segment(5.85,1.4,5.85,5.2),color:plum,delay:1.05},
  {points:arc(5.85,4.25,1.22,.95),color:plum,delay:1.15},
  {points:segment(5.85,3.3,7.4,1.4),color:plum,delay:1.25},
  {points:segment(8.4,1.4,8.4,5.2),color:violet,delay:1.55},
  {points:arc(8.4,4.25,1.22,.95),color:violet,delay:1.65},
  {points:segment(8.4,3.3,9.95,1.4),color:violet,delay:1.75},
  {points:segment(10.95,1.4,10.95,5.2),color:rose,delay:2.05},
  {points:segment(10.95,5.2,12.65,5.2),color:rose,delay:2.15},
  {points:segment(10.95,3.3,12.38,3.3),color:rose,delay:2.25},
  {points:segment(10.95,1.4,12.65,1.4),color:rose,delay:2.35},
];
const plotX=(x:number)=>34+x*58;
const plotY=(y:number)=>205-y*30;
const curvePoint=(p:XY)=>plotX(p[0])+","+plotY(p[1]);
const formulaGroups=[
  ["B","x=1","x=1+1.10sin t","y=4.25+0.95cos t","x=1+1.18sin t","y=2.35+0.95cos t"],
  ["E","x=3.22","y∈{1.4, 5.2}, x≤4.92","y=3.3, x≤4.65"],
  ["R","x=5.85","x=5.85+1.22sin t","y=4.25+0.95cos t","y=3.3−(1.9/1.55)(x−5.85)"],
  ["R","x=8.4","x=8.4+1.22sin t","y=4.25+0.95cos t","y=3.3−(1.9/1.55)(x−8.4)"],
  ["E","x=10.95","y∈{1.4, 5.2}, x≤12.65","y=3.3, x≤12.38"],
];
function MathHeader(){
  const [replay,setReplay]=useState(0);
  return <section className="math-hero" aria-label="BERRE yazısının matematiksel fonksiyon grafikleri">
    <header className="math-hero-top">
      <div className="math-title"><span className="math-badge">ƒ</span><div><strong>Fonksiyon grafikleri</strong><small>Γ = ⋃ Γᵢ &nbsp; · &nbsp; 0 ≤ t ≤ π</small></div></div>
      <button className="replay-graph" onClick={()=>setReplay(n=>n+1)}><RotateCcw size={15}/><span>Yeniden çiz</span></button>
    </header>
    <div className="math-paper" key={replay}>
      <svg className="berre-plot" viewBox="0 0 822 231" role="img" aria-label="Koordinat ekseni üzerinde çizgi ve parametrik elips eğrileriyle BERRE">
        {Array.from({length:14},(_,i)=><g key={"x-"+i}><line x1={plotX(i)} y1={14} x2={plotX(i)} y2={205} stroke="#e6dcec" strokeWidth="1"/><text x={plotX(i)} y={220} textAnchor="middle" className="axis-number">{i}</text></g>)}
        {Array.from({length:7},(_,i)=><g key={"y-"+i}><line x1={34} y1={plotY(i)} x2={798} y2={plotY(i)} stroke="#e6dcec" strokeWidth="1"/>{i>0&&<text x={23} y={plotY(i)+3.5} textAnchor="middle" className="axis-number">{i}</text>}</g>)}
        <path d="M 34 10 L 34 205 L 809 205 M 30 18 L 34 10 L 38 18 M 801 201 L 809 205 L 801 209" fill="none" stroke="#a38eaf" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
        <text x="24" y="12" className="axis-name">y</text><text x="812" y="198" className="axis-name">x</text>
        {letterCurves.map((c,i)=><polyline key={i} points={c.points.map(curvePoint).join(" ")} pathLength={1} fill="none" stroke={c.color} strokeWidth="6.2" strokeLinecap="round" strokeLinejoin="round" className="letter-curve" style={{animationDelay:c.delay+"s"}}/>)}
        {[1,3.22,5.85,8.4,10.95].map((x,i)=><circle key={i} cx={plotX(x)} cy={plotY(1.4)} r="3.2" fill="#fff" stroke={i%2===0?violet:rose} strokeWidth="1.5" className="curve-node" style={{animationDelay:(i*.54+.8)+"s"}}/>)}
      </svg>
      <div className="formula-strip">
        {formulaGroups.map(([letter,...equations],i)=><div className="formula-group" key={i} style={{animationDelay:(.35+i*.42)+"s"}} aria-label={letter+" denklemleri"}><span className="formula-label">{letter}<sub>{i+1}</sub></span><div>{equations.map(e=><span key={e}>{e}</span>)}</div></div>)}
      </div>
    </div>
  </section>
}
const lilies=[
  [3,64,27,-19,-26],[14,42,24,-7,33],[27,58,34,-28,-48],[39,36,25,-17,25],[48,44,29,-10,-30],[60,58,33,-22,36],[72,38,25,-12,-24],[83,66,31,-25,28],[94,49,29,-4,-35],[9,35,33,-31,20],[89,32,22,-15,-24],[32,34,31,-5,46]
];
function LilyRain(){
  return <div className="lily-rain" aria-hidden="true">{lilies.map(([x,size,duration,delay,rotation],i)=><span className="lily-drop" key={i} style={{left:x+"%",width:size+"px",animationDuration:duration+"s",animationDelay:delay+"s","--rotation":rotation+"deg","--drift":(i%2===0?1:-1)*(18+i*4)+"px"} as React.CSSProperties}><img src="./assets/lily.webp" alt="" draggable={false}/></span>)}</div>
}

const confettiColors=["#d993b2","#b19ad0","#e8c694","#8dbda7","#edafc3","#bad4d9"];
function Celebration({stamp}:{stamp:string}){
  return <div key={stamp} className="completion-celebration" aria-hidden="true">
    {Array.from({length:42},(_,i)=><span className="celebration-lily" key={"flower"+i} style={{left:((i*37+11)%101)+"%",width:(30+(i*13)%53)+"px",animationDelay:((i%9)*.085)+"s",animationDuration:(3.3+(i%8)*.24)+"s","--fly":((i%2?1:-1)*(20+(i*17)%115))+"px","--spin":((i%2?1:-1)*(145+(i*31)%230))+"deg","--start":((i*53)%180-90)+"deg"} as React.CSSProperties}><img src="./assets/lily.webp" alt=""/></span>)}
    {Array.from({length:64},(_,i)=><span className={"celebration-confetti "+(i%3===0?"round":"")} key={"confetti"+i} style={{left:((i*43+7)%101)+"%",background:confettiColors[i%confettiColors.length],width:(5+i%7)+"px",height:(8+i%10)+"px",animationDelay:((i%12)*.055)+"s",animationDuration:(2.8+(i%9)*.22)+"s","--fly":((i%2?1:-1)*(18+(i*13)%105))+"px","--spin":((i%2?1:-1)*(360+(i*31)%420))+"deg","--start":((i*37)%180-90)+"deg"} as React.CSSProperties}/>)}
  </div>
}

export default function Home(){
  const [game,setGame]=useState<State>(initial);
  const [room,setRoom]=useState<Room|null>(null);
  const [actor,setActor]=useState<Player>("hamza");
  const [selected,setSelected]=useState<number|null>(null);
  const [notes,setNotes]=useState(false);
  const [modal,setModal]=useState<"room"|"preview"|null>(null);
  const [code,setCode]=useState("");
  const [msg,setMsg]=useState("");
  const [err,setErr]=useState("");
  const [now,setNow]=useState(1727000000000);
  const [online,setOnline]=useState(false);
  const [busy,setBusy]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [celebration,setCelebration]=useState("");
  const lastCompleted=useRef("");
  const pictureId=normalizePuzzleImage(game.puzzleImage);
  const picture=puzzleChoices.find(p=>p.id===pictureId)!;
  const PUZZLE=picture.src;
  const gameRef=useRef(game),roomRef=useRef<Room|null>(null),busyRef=useRef(false),drag=useRef<number|null>(null),messageTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const active=room?room.actor:game.turn;
  const updateGame=(next:State)=>{gameRef.current=next;setGame(next)};
  const updateRoom=(next:Room|null)=>{roomRef.current=next;setRoom(next)};
  const toast=(value:string)=>{setMsg(value);if(messageTimer.current)clearTimeout(messageTimer.current);messageTimer.current=setTimeout(()=>setMsg(""),3400)};
  useEffect(()=>{
    setNow(Date.now());
    try{
      const saved=JSON.parse(localStorage.getItem(localKey)||"null");
      if(saved?.game?.board?.length&&saved.game.history){updateGame(saved.game);if(saved.room?.code){updateRoom(saved.room);setActor(saved.room.actor)}}
      else updateGame(newGame("sudoku","easy"));
    }catch{updateGame(newGame("sudoku","easy"))}
    const incoming=new URLSearchParams(window.location.search).get("oda");
    if(incoming){setCode(incoming.toUpperCase().slice(0,8));setActor("berre");setModal("room")}
    setLoaded(true);
    const timer=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(timer)
  },[]);
  useEffect(()=>{if(loaded)localStorage.setItem(localKey,JSON.stringify({game,room}))},[game,room,loaded]);
  useEffect(()=>{
    if(!loaded||!game.finished){setCelebration("");return}
    const stamp=game.id+"-"+game.finished;
    if(lastCompleted.current===stamp)return;
    lastCompleted.current=stamp;
    setCelebration(stamp);
    const timer=setTimeout(()=>setCelebration(""),6200);
    return ()=>clearTimeout(timer)
  },[loaded,game.id,game.finished]);
  useEffect(()=>{
    if(!room?.code){setOnline(false);return}
    let gone=false;
    const sync=async()=>{
      if(busyRef.current)return;
      try{
        const r=await fetch(API+"?code="+room.code,{cache:"no-store"});
        if(!r.ok)throw Error("Oda bağlantısı yok");
        const data=await r.json() as Res;
        if(!gone&&!busyRef.current&&roomRef.current?.code===room.code){
          setOnline(true);
          if(data.version>=(roomRef.current?.version??0)){
            if(data.state.id!==gameRef.current.id){setSelected(null);setNotes(false)}
            updateGame(data.state);updateRoom({...roomRef.current,version:data.version})
          }
        }
      }catch{if(!gone)setOnline(false)}
    };
    sync();const timer=setInterval(sync,1700);return ()=>{gone=true;clearInterval(timer)}
  },[room?.code]);
  const dispatch=useCallback(async (action:Action)=>{
    if(busyRef.current)return;
    const currentRoom=roomRef.current;
    if(!currentRoom){const next=reduceGame(gameRef.current,action);updateGame(next);return}
    busyRef.current=true;setBusy(true);
    try{
      const res=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"move",code:currentRoom.code,version:currentRoom.version,action})});
      const data=await res.json() as Res;
      if(!res.ok&&res.status!==409)throw Error(data.error||"Bağlantı hatası.");
      if(roomRef.current?.code!==currentRoom.code)return;
      updateGame(data.state);updateRoom({...currentRoom,version:data.version});setOnline(true);
      if(res.status===409)toast("Diğer oyuncu hamle yaptı. Tekrar deneyebilirsin.");
    }catch(e){toast(e instanceof Error?e.message:"Bağlantı koptu.");setOnline(false)}
    finally{busyRef.current=false;setBusy(false)}
  },[]);
  const change=(g:Game,l:Level=game.level,puzzleImage:PuzzleImage=pictureId)=>{setSelected(null);setNotes(false);setMsg("");dispatch({type:"new",game:g,level:l,puzzleImage})};
  const input=(v:number)=>{if(selected===null||game.game!=="sudoku"||game.givens[selected]||game.finished)return;dispatch({type:"value",index:selected,value:v,actor:active,note:v!==0&&notes})};
  const puzzleClick=(i:number)=>{if(game.finished)return;if(selected===null){setSelected(i);return}if(i===selected){setSelected(null);return}dispatch({type:"swap",a:selected,b:i,actor:active});setSelected(null)};
  useEffect(()=>{
    const listener=(e:KeyboardEvent)=>{
      if(modal||["INPUT","TEXTAREA","SELECT","BUTTON"].includes((e.target as HTMLElement)?.tagName)&&((e.target as HTMLElement)?.tagName!=="BUTTON"))return;
      if(game.game==="sudoku"){
        if(/^[1-9]$/.test(e.key)){input(Number(e.key));e.preventDefault()}
        if(["Backspace","Delete","0"].includes(e.key)){input(0);e.preventDefault()}
        if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)){setSelected(x=>Math.max(0,Math.min(80,(x??0)+({ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key]||0))));e.preventDefault()}
      }
    };window.addEventListener("keydown",listener);return()=>window.removeEventListener("keydown",listener)
  },[selected,notes,game,active,modal]);
  const check=()=>{
    if(game.game==="puzzle"){toast(`${progress(game)} / ${goal(game)} parça doğru yerde.`);return}
    const incorrect=game.board.filter((v,i)=>v!==0&&v!==game.solution[i]).length;
    toast(incorrect?`${incorrect} hücreyi tekrar gözden geçirelim.`:"Dolu hücrelerin hepsi doğru!")
  };
  const roomRequest=async(create:boolean)=>{
    if(busyRef.current)return;
    setErr("");busyRef.current=true;setBusy(true);
    try{
      const cleaned=code.trim().toUpperCase();
      if(!create&&!/^[A-Z0-9]{8}$/.test(cleaned))throw Error("8 karakterli oda kodunu gir.");
      const res=create?await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"create",game:game.game,level:game.level,puzzleImage:pictureId})}):await fetch(API+"?code="+encodeURIComponent(cleaned),{cache:"no-store"});
      const data=await res.json() as Res;
      if(!res.ok)throw Error(data.error||"Odaya bağlanılamadı.");
      updateGame(data.state);updateRoom({code:data.code||cleaned,actor,version:data.version});setOnline(true);setSelected(null);setNotes(false);setModal(null);setCode("");toast(create?"Odanız hazır! Kodu Berre ile paylaş.":"Ortak oyun odasına katıldın.")
    }catch(e){setErr(e instanceof Error?e.message:"Bağlantı hatası.")}
    finally{busyRef.current=false;setBusy(false)}
  };
  const copyInvite=async()=>{
    if(!room)return;
    const link=new URL("?oda="+room.code,window.location.href).href;
    try{await navigator.clipboard.writeText(link);toast("Davet bağlantısı kopyalandı!")}catch{setCode(room.code);setModal("room");toast("Oda kodunu paylaşabilirsin.")}
  };
  const leave=()=>{updateRoom(null);setOnline(false);setModal(null);toast("Aynı cihaz moduna döndün.")};
  const complete=progress(game),total=goal(game),pct=Math.round(complete/total*100);
  const seconds=Math.max(0,Math.floor(((game.finished||now)-game.started)/1000));
  const remaining=(v:number)=>9-game.board.filter(x=>x===v).length;
  const currentTitle=game.game==="sudoku"?"Sudoku":"Puzzle";
  return <div className="site">
    <LilyRain/>
    {celebration&&<Celebration stamp={celebration}/>}
    <header className="topbar">
      <div className="mark"><div className="logo"><span className="brand-function">ƒ</span></div><div><b>Hamza ve Berre</b><span>Sudoku · Puzzle</span></div></div>
      <div className="header-right"><button className="room-btn" onClick={()=>{setModal("room");setErr("");setCode(room?.code||"")}}><Users size={18}/><span>{room?"Oda: "+room.code:"Birlikte oyna"}</span></button></div>
    </header>
    <main>
      <MathHeader/>
      <nav className="game-tabs" aria-label="Oyun seç">
        <button className={"game-tab sudoku-tab "+(game.game==="sudoku"?"chosen":"")} onClick={()=>game.game!=="sudoku"&&change("sudoku")}><span className="game-icon sudoku-icon"><Grid3X3 size={27}/></span><span className="tab-copy"><b>Sudoku</b><small>Sayıların uyumu</small></span><span className="tab-indicator">{game.game==="sudoku"?<Check size={16}/>:<Play size={15}/>}</span></button>
        <button className={"game-tab puzzle-tab "+(game.game==="puzzle"?"chosen":"")} onClick={()=>game.game!=="puzzle"&&change("puzzle")}><span className="game-icon puzzle-icon"><Puzzle size={27}/></span><span className="tab-copy"><b>Puzzle</b><small>Parçaları birleştir</small></span><span className="tab-indicator">{game.game==="puzzle"?<Check size={16}/>:<Play size={15}/>}</span></button>
      </nav>
      <section className="play-layout">
        <div className="game-card">
          <div className="card-header"><div><h2>{currentTitle}</h2><span>{game.game==="sudoku"?"Her satır, sütun ve 3×3 kutuda 1–9.":"İki parçayı seçerek yerlerini değiştir."}</span></div><div className="timer"><Clock size={17}/>{formatTime(seconds)}</div></div>
          {game.game==="puzzle"&&<section className="picture-picker" aria-label="Puzzle resmi seç">
            <div className="picture-picker-label">Puzzle seç</div>
            <div className="picture-options">{puzzleChoices.map(option=><button key={option.id} disabled={busy} aria-pressed={pictureId===option.id} className={"picture-option "+(pictureId===option.id?"picture-selected":"")} onClick={()=>pictureId!==option.id&&change("puzzle",game.level,option.id)}><span className="picture-thumb"><img src={option.src} alt=""/>{pictureId===option.id&&<span className="picture-check"><Check size={13}/></span>}</span><span className="picture-option-label">{option.title}</span></button>)}</div>
          </section>}
          <div className="board-area">
            {game.game==="sudoku"?<div className="sudoku-board" role="grid" aria-label="Sudoku tahtası">
              {game.board.map((v,i)=>{
                const sr=selected===null?-1:Math.floor(selected/9),sc=selected===null?-1:selected%9,related=selected!==null&&(Math.floor(i/9)===sr||i%9===sc||(Math.floor(i/27)===Math.floor(selected/27)&&Math.floor(i%9/3)===Math.floor(sc/3)));
                const same=selected!==null&&v!==0&&v===game.board[selected];
                return <button key={i} role="gridcell" aria-label={`${Math.floor(i/9)+1}. satır ${i%9+1}. sütun ${v||"boş"}`} className={["cell",game.givens[i]?"given":"",game.owners[i]||"",related?"related":"",same?"same":"",selected===i?"selected":"",conflicts(game.board,i)?"conflict":"",(i%9===2||i%9===5)?"right-line":"",(Math.floor(i/9)===2||Math.floor(i/9)===5)?"bottom-line":""].join(" ")} onClick={()=>setSelected(i)}>{v||<span className="cell-notes">{Array.from({length:9},(_,j)=><span key={j}>{game.notes[i]?.includes(j+1)?j+1:""}</span>)}</span>}</button>
              })}
            </div>:<div className="puzzle-board" style={{gridTemplateColumns:`repeat(${game.size},minmax(0,1fr))`,gridTemplateRows:`repeat(${game.size},minmax(0,1fr))`}} aria-label="Puzzle tahtası">
              {game.board.map((v,i)=><button key={i} draggable={!game.finished} onDragStart={e=>{drag.current=i;e.dataTransfer.setData("text/plain",String(i));e.dataTransfer.effectAllowed="move";setSelected(i)}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const a=drag.current;if(a!==null&&a!==i)dispatch({type:"swap",a,b:i,actor:active});drag.current=null;setSelected(null)}} onDragEnd={()=>{drag.current=null;setSelected(null)}} className={`tile ${selected===i?"picked":""} ${v===i?"correct":""}`} aria-label={`Parça ${i+1}${v===i?", doğru yerde":""}`} style={{backgroundImage:"url("+PUZZLE+")",backgroundSize:`${game.size*100}% ${game.size*100}%`,backgroundPosition:`${v%game.size/(game.size-1)*100}% ${Math.floor(v/game.size)/(game.size-1)*100}%`}} onClick={()=>puzzleClick(i)}>{v===i&&<span className="tile-check"><Check size={12}/></span>}</button>)}
            </div>}
            {game.finished&&<div className="win-banner"><Sparkles size={22}/><div><b>Tebrikler!</b><span>Birlikte tamamladınız.</span></div><button onClick={()=>change(game.game)}>Tekrar oyna</button></div>}
          </div>
          {game.game==="sudoku"?<><div className="number-pad">{Array.from({length:9},(_,i)=><button key={i} onClick={()=>input(i+1)} className={selected!==null&&game.board[selected]===i+1?"num-active":""} disabled={!!game.finished||busy}><b>{i+1}</b><small>{Math.max(0,remaining(i+1))}</small></button>)}</div>
          <div className="action-row"><button onClick={()=>dispatch({type:"undo"})} disabled={!game.history.length||busy}><Undo2 size={19}/> Geri al</button><button onClick={()=>input(0)} disabled={busy}><Eraser size={19}/> Sil</button><button className={notes?"active-tool":""} onClick={()=>setNotes(x=>!x)} aria-pressed={notes}><Pencil size={18}/> Not{notes?" açık":""}</button><button onClick={()=>dispatch({type:"hint",index:selected??undefined,actor:active})} disabled={!game.hints||!!game.finished||busy}><Lightbulb size={19}/> İpucu <span className="tiny-count">{game.hints}</span></button></div></>:
          <div className="action-row puzzle-actions"><button onClick={()=>setModal("preview")}><ImageIcon size={19}/> Resmi gör</button><button onClick={()=>dispatch({type:"undo"})} disabled={!game.history.length||busy}><Undo2 size={19}/> Geri al</button><button onClick={()=>dispatch({type:"hint",actor:active})} disabled={!game.hints||!!game.finished||busy}><Lightbulb size={19}/> İpucu <span className="tiny-count">{game.hints}</span></button></div>}
          <div className="card-footer"><span>{game.game==="sudoku"?"Bir hücre seç, sonra sayıya dokun.":"Dokunarak seç veya parçayı sürükle."}</span><button className="check-btn" onClick={check}><Check size={18}/> Kontrol et</button></div>
        </div>
        <aside className="sidebar">
          <section className="side-card settings"><h3>Oyun ayarları</h3><label>Zorluk</label><div className="levels">{(["easy","medium","hard"] as Level[]).map(l=><button key={l} className={game.level===l?"active-level":""} onClick={()=>l!==game.level&&change(game.game,l)}>{levels[l]}</button>)}</div><p className="level-caption">{game.game==="sudoku"?({easy:"Rahat bir başlangıç.",medium:"Biraz daha düşünme zamanı.",hard:"Gerçek bir beyin jimnastiği."}[game.level]):`${game.size} × ${game.size} · ${total} parça`}</p><button className="new-game" onClick={()=>change(game.game)}><RotateCcw size={17}/> Yeni oyun</button></section>
          <section className="side-card players"><div className="side-head"><h3>Oyuncular</h3><span className={"mode "+(room&&online?"connected":"")}><span/>{room?(online?"Ortak oda":"Bağlanıyor"):"Sıralı oyun"}</span></div>
            {(["hamza","berre"] as Player[]).map(p=><div className={"player "+(active===p?"player-active":"")} key={p}><div className={"avatar "+p}>{avatar(p)}</div><div className="player-info"><b>{playerName(p)} {room?.actor===p&&<small>(sen)</small>}</b><small>{game.moves[p]} hamle</small></div>{!room&&active===p&&<span className="turn-chip">Sıra sende</span>}{room?.actor===p&&<span className="turn-chip">Sen</span>}</div>)}
            <div className="shared-message"><Users size={15}/>{room?"Ortak oyun tahtası.":"Sırayla aynı cihazda oynayın."}</div>
            {room?<button className="invite" onClick={copyInvite}><Copy size={16}/> Daveti kopyala</button>:<button className="invite" onClick={()=>{setModal("room");setErr("")}}><Link2 size={16}/> Ayrı cihazdan bağlan</button>}
          </section>
          <section className="side-card progress-card"><div className="side-head"><h3>Oyun ilerlemesi</h3><b>{pct}%</b></div><div className="progress-track"><div style={{width:pct+"%"}}/></div><p>{complete} / {total} {game.game==="sudoku"?"doğru hücre":"doğru parça"}</p>{game.game==="puzzle"&&<button className="photo-preview" onClick={()=>setModal("preview")}><img src={PUZZLE} alt={picture.alt}/><span><ImageIcon size={16}/> Hedef resim</span></button>}</section>
        </aside>
      </section>
      <footer>Hamza ve Berre</footer>
    </main>
    {msg&&<div role="status" className="toast"><Check size={18}/>{msg}</div>}
    {modal&&<div className="modal-overlay" onClick={()=>setModal(null)}><section className="modal" role="dialog" aria-modal="true" aria-label={modal==="room"?"Ortak oyun odası":"Puzzle resmi"} onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setModal(null)} aria-label="Kapat"><X size={22}/></button>
      {modal==="preview"?<><h2>Hedef resim</h2><img className="full-preview" src={PUZZLE} alt={picture.alt}/><button className="primary" onClick={()=>setModal(null)}>Oyuna dön</button></>:<>
      <div className="modal-icon"><Users size={24}/></div><h2>Birlikte oyna</h2>
      {room?<><p>Oda kodunuz</p><div className="room-code">{room.code}</div><p className="modal-copy">Davet bağlantısını diğer oyuncuya gönder.</p><button className="primary" onClick={copyInvite}><Copy size={17}/> Daveti kopyala</button><button className="secondary" onClick={()=>{const next=room.actor==="hamza"?"berre":"hamza";updateRoom({...room,actor:next});setActor(next);toast(playerName(next)+" olarak oynuyorsun.")}}>Oyuncuyu değiştir</button><button className="leave" onClick={leave}>Odadan ayrıl</button></>:<><p>Ayrı cihazlardan aynı bulmacayı çözmek için bir oda oluştur veya mevcut odaya katıl.</p><label>Kim olarak oynayacaksın?</label><div className="actor-select">{(["hamza","berre"] as Player[]).map(p=><button key={p} className={actor===p?"actor-chosen":""} onClick={()=>setActor(p)}><span className={"mini "+p}>{avatar(p)}</span>{playerName(p)}</button>)}</div><button className="primary" onClick={()=>roomRequest(true)} disabled={busy}><Users size={18}/> Yeni oda oluştur</button><div className="or"><span/>veya<span/></div><label>Oda kodu</label><div className="join-row"><input aria-label="Oda kodu" value={code} onChange={e=>setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8))} placeholder="Örn. A1B2C3D4" maxLength={8}/><button className="secondary" onClick={()=>roomRequest(false)} disabled={busy}>Katıl</button></div>{err&&<p className="error" role="alert">{err}</p>}<p className="small-help">Aynı cihazda oynuyorsanız oda açmanız gerekmez.</p></>}
      </>}
    </section></div>}
  </div>
}
