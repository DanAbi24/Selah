import questions from './questions.json'
import splits from './splits.json'
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Sunrise,BookOpen,Bookmark,Check,ChevronRight,ChevronLeft,RotateCcw,NotebookPen,Flame,Route,Volume2,Square,Clock3,X} from 'lucide-react'
import readings from './readings.json'

const content=[
 ['In the beginning','What did God call the light?','Day','Heaven','Morning','light','land','water','God speaks|Light appears|Light and darkness are divided','What part of your life could use a little more light today?'],
 ['A day of rest','What did God do on the seventh day?','Rested from his work','Divided the waters','Called the light Day','seventh','third','sixth','Creation is finished|God rests|The day is blessed','What would it mean to make space for rest this week?'],
 ['A sign in the clouds','Who is included in the covenant?','Every living creature','Only Noah','Only future leaders','cloud','sea','garden','God describes a sign|The bow appears in the cloud|God remembers the covenant','What visible reminder helps you remember a promise?'],
 ['The call of Abram','Who went with Abram?','Lot','Moses','Noah','blessing','king','prophet','God calls Abram|God promises a blessing|Abram leaves Haran','What would help you take a first step into uncertainty?'],
 ['On holy ground','What puzzled Moses about the bush?','It burned without being consumed','It grew overnight','It blocked the road','shoes','staff','cloak','Moses sees the flame|God calls his name|Moses hides his face','What might you notice if you paused today?'],
 ['At the sea','What did God tell the people to do?','Go forward','Return to Egypt','Build a boat','peace','ground','breath','Moses says to stand still|God says to go forward|Moses is told to raise his rod','How do you decide when to wait and when to act?'],
 ['Ruth stays','How did Ruth respond when asked to return?','She chose to stay','She returned home','She asked for more time','people','family','servants','Orpah says goodbye|Ruth is urged to return|Ruth promises to go along','Who might need your steady presence?'],
 ['The shepherd','What brings comfort in the valley?','The shepherd’s rod and staff','A strong gate','A full harvest','shepherd','shelter','guide','Green pastures|The shadowed valley|A prepared table','Where have you felt cared for lately?'],
 ['A place of refuge','Why does the writer say “we will not fear”?','God is present in trouble','The sea is quiet','The mountains stand still','strength','wisdom','reward','God is called a refuge|The mountains move|The waters roar','What helps you feel grounded during change?'],
 ['A path of trust','What does the passage warn against relying on?','Your own understanding','A neighbour’s kindness','A teacher’s advice','heart','might','strength','Trust in the Lord|Acknowledge him|Depart from evil','Where could you invite another perspective today?'],
 ['Light on a hill','Where is the lit candle placed?','On a candlestick','Under a basket','Outside the gate','works','words','plans','Salt of the earth|A city on a hill|A candle on its stand','What small act of kindness could someone see today?'],
 ['Peace in the storm','Where was Jesus when the storm began?','Asleep on a pillow','Standing on shore','At the front of the ship','still','strong','ready','Waves fill the ship|The disciples wake Jesus|The wind ceases','What fear would you like to name honestly?'],
 ['A neighbour’s mercy','Who stopped to tend the wounded man?','A Samaritan','A priest','A Levite','compassion','doubt','fear','A traveller is attacked|His wounds are bound|He is taken to an inn','Whose need could you meet in a practical way?'],
 ['Love one another','What is described as the greatest expression of love?','Giving one’s life for friends','Receiving public praise','Winning an argument','love','follow','teach','Continue in love|Joy made full|Giving one’s life for friends','How might you show a friend that they matter?']
]
const pages=['Today','Study path','Review','Journal','Saved']
const icons=[Sunrise,Route,RotateCcw,NotebookPen,Bookmark]
const key='selah.study.1'
const dateId=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const dateText=(d:number,options:Intl.DateTimeFormatOptions)=>new Date(d*86400000).toLocaleDateString('en-GB',{...options,timeZone:'UTC'})
type Data={avatar?:number,version?:number,start:number,done:number[],dates:number[],saved:number[],missed:string[],notes:Record<string,string>,resume?:{i:number,step:number,score:number}}
function initial():Data{
 try{const raw=localStorage.getItem(key);if(raw){
 const old=JSON.parse(raw)
 if(old.version===2)return old
 const missed=old.missed.map((id:string)=>{
  const [i,k]=id.split('-').map(Number)
  return i+'-'+(k===1?3:k===2?2:0)
 })
 return {...old,version:2,missed,resume:old.resume?{i:old.resume.i,step:0,score:0}:undefined}
}}catch{}
 return {version:2,start:dateId(),done:[],dates:[],saved:[],notes:{},missed:[]}
}
function reference(i:number,single=false){
 const r=readings[i]
 return r.book+' '+r.chapter+':'+(single?r.focus:r.start+'–'+(r.start+r.lines.length-1))
}
const verse=(i:number)=>readings[i].lines[readings[i].focus-readings[i].start]
const companions=['Moses’ serpent','Noah’s dove','Daniel’s lion','Elijah’s raven','Jonah’s great fish','Abraham’s ram']
const origins=['Exodus 4:2–4','Genesis 8:11','Daniel 6:22','1 Kings 17:6','Jonah 1:17','Genesis 22:13']
function Avatar({index,active=false}:{index:number,active?:boolean}){
 return <span aria-hidden="true" className={'portrait animal'+index+(active?' alive':'')}>
 {index===0&&<svg viewBox="0 0 100 100"><path d="M47 105L47 21Q47 -3 36 12L31 27" fill="none" stroke="#6b391d" strokeWidth="5" strokeLinecap="round"/></svg>}
 <i style={{backgroundPosition:(index%3)*50+'% '+Math.floor(index/3)*100+'%'}}/></span>
}
function Exercise({id,advance,avatar,reviewing=false}:{id:string,advance:(ok:boolean)=>void,avatar:number,reviewing?:boolean}){
 const [i,k]=id.split('-').map(Number)
 const recall=k===3,r=readings[i],c=content[i]
 const edges=[0,...splits[i],r.lines.length]
 const lines=r.lines.slice(edges[k],edges[k+1])
 const first=r.start+edges[k],last=first+lines.length-1
 const label=recall?reference(i,true):r.book+' '+r.chapter+':'+first+(first===last?'':'–'+last)
 const question=questions[i].slice(k*4,k*4+4)
 const correct=recall?c[5]:question[1]
 const [choices]=useState(()=>{
  const options=recall?c.slice(5,8):question.slice(1)
  for(let n=options.length-1;n>0;n--){
   const m=Math.floor(Math.random()*(n+1))
   ;[options[n],options[m]]=[options[m],options[n]]
  }
  return options
 })
 const [picked,pick]=useState('')
 const checked=Boolean(picked)
 const [ready,show]=useState(recall)
 const [playing,play]=useState(false)
 const [failed,fail]=useState(false)
 const [elapsed,time]=useState(0)
 const [duration,length]=useState(0)
 const [fallback,original]=useState(false)
 const response=React.useRef<HTMLDivElement>(null)
 const clock=(seconds:number)=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
 useEffect(()=>{
  if(checked)response.current?.scrollIntoView({block:'nearest',behavior:'smooth'})
 },[checked])
 const audio=React.useRef<HTMLAudioElement>(null)
 useEffect(()=>{
  const player=audio.current
  if(!player)return
  player.play().catch(()=>play(false))
  return ()=>player.pause()
 },[fallback])
 const ok=picked===correct
 const blank=verse(i).split(new RegExp('\\b'+correct+'\\b','i'))
 return <>
 <div className="speaker"><Avatar index={avatar} active={playing}/><div><small>{recall?'Verse recall':reviewing?'Listen again':'Listen · Part '+(k+1)+' of 3'}</small><h3>{label} · KJV</h3></div></div>
 {!recall&&<>
 <audio ref={audio} preload="auto" src={(fallback?'audio/':'narration/')+id+'.mp3'}
  onPlaying={()=>play(true)} onPause={()=>play(false)}
  onLoadedMetadata={e=>length(e.currentTarget.duration||0)}
  onTimeUpdate={e=>time(e.currentTarget.currentTime)}
  onEnded={()=>{play(false);show(true)}}
  onError={()=>{if(!fallback)original(true);else{fail(true);show(true)}}}/>
 {!failed&&<div className="player">
 <button className="listenButton" onClick={()=>{
  const player=audio.current!
  if(!player.paused){player.pause();return}
  if(player.ended)player.currentTime=0
  player.play().catch(()=>play(false))
 }}>{playing?<Square/>:<Volume2/>}{playing?'Pause':audio.current?.ended?'Replay':elapsed?'Resume':'Listen'}</button>
 <input type="range" min="0" max={duration||1} step=".1" value={elapsed} aria-label="Reading position" onChange={e=>{audio.current!.currentTime=Number(e.target.value)}}/>
 <span>{clock(Math.max(0,duration-elapsed))}</span></div>}
 {failed&&<p>Read the passage below while audio is unavailable.</p>}
 {!ready&&<div className="readingNow"><p>The question appears after the reading.</p>
 <button className="textLink" onClick={()=>{audio.current?.pause();show(true)}}>Go to question</button></div>}
 </>}
 {ready&&<div className="reveal">
 <h2>{recall?'Which word completes the verse?':question[0]}</h2>
 {recall&&<blockquote>{blank[0]}<mark>{picked||'　　　 '}</mark>{blank.slice(1).join(correct)}</blockquote>}
 <div className="answers">{choices.map((word,n)=><button disabled={checked} key={word}
 className={checked?(word===correct?'right':picked===word?'wrong':''):''}
 aria-pressed={picked===word} onClick={()=>{audio.current?.pause();pick(word)}}>
 <b>{checked&&word===correct?<Check/>:checked&&word===picked?<X/>:String.fromCharCode(65+n)}</b>{word}</button>)}</div>
 {checked&&<div ref={response} className="response">
 <div role="status" className={ok?'feedback':'feedback retry'}><b>{ok?'That’s right.':'Correct answer · '+correct}</b>
 {!ok&&<p>Saved for review.</p>}</div>
 <button className="primary" onClick={()=>advance(ok)}>{reviewing?'Continue':k<2?'Next reading':k===2?'Complete the verse':'Reflect'}<ChevronRight/></button>
 </div>}
 </div>}
 {!recall&&<details open={failed}><summary>Read along</summary><div className="passage">{lines.map((line,n)=><p key={n}><sup>{first+n}</sup>{line}</p>)}</div></details>}
 </>
}
function App(){
 const [data,set]=useState(initial)
 const [today,day]=useState(dateId)
 const [page,go]=useState(0)
 const [session,start]=useState<Data['resume']>()
 const [queue,review]=useState<string[]>([])
 const [choosing,choose]=useState(data.avatar===undefined)
 const [preview,select]=useState(data.avatar??0)
 const avatar=data.avatar??0
 const [warning,warn]=useState(false)
 const [noteId,note]=useState<number|null>(null)
 const [summary,finish]=useState('')
 const daily=((today-data.start)%14+14)%14
 const current=session?.i??daily
 const step=session?.step??0
 const reading=readings[current]
 
 const complete=data.dates.includes(today)
 let streak=0
 while(data.dates.includes(today-streak-(complete?0:1)))streak++
 useEffect(()=>{const t=setInterval(()=>day(dateId()),15000);return()=>clearInterval(t)},[])
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{warn(true)}},[data])

 function navigate(n:number){go(n);start(undefined);review([]);finish('');note(null);window.scrollTo(0,0)}
 function launch(i:number){
  navigate(0)
  const run=data.resume?.i===i?data.resume:{i,step:0,score:0}
  set({...data,resume:run});start(run)
 }
 function advance(ok:boolean){
  window.scrollTo(0,0)
  const id=queue[0]||current+'-'+step
  const missed=data.missed.filter(x=>x!==id)
  if(!ok&&!missed.includes(id))missed.push(id)
  if(queue.length){
   set({...data,missed});review(queue.slice(1))
   if(queue.length===1)finish(missed.length?'Review finished. Revisit the remaining questions when you’re ready.':'You’ve cleared your review queue.')
   return
  }
  if(!session)return
  const next={...session,step:step+1,score:session.score+Number(ok)}
  start(next);set({...data,missed,resume:next})
 }
 function completeStudy(){
  if(!session)return
  const dates=[...new Set([...data.dates,dateId()])]
  const done=[...new Set([...data.done,current])]
  set({...data,dates,done,resume:undefined})
  finish(content[current][0]+' · '+session.score+' of 4 correct')
  start(undefined);window.scrollTo(0,0)
 }
 function save(i:number){
  const active=data.saved.includes(i)
  return <button className="icon" aria-label={active?'Remove saved verse':'Save verse'} aria-pressed={active} onClick={()=>set({...data,saved:active?data.saved.filter(x=>x!==i):[i,...data.saved]})}><Bookmark fill={active?'currentColor':'none'}/></button>
 }
 function journal(i:number){
  const id=today+'-'+i
  return <><small>{reference(i)}</small><h2>{content[i][9]}</h2>
  <textarea aria-label="Personal reflection" value={data.notes[id]||''} onChange={e=>set({...data,notes:{...data.notes,[id]:e.target.value}})} placeholder="Write a reflection, prayer or question…"/>
  <p>Optional · Saved on this browser as you type.</p></>
 }
 function path(list:number[]){
  return <div className="path">{list.map(i=><button key={i} onClick={()=>launch(i)}>
  <span className={data.done.includes(i)?'disc done':'disc'}>{data.done.includes(i)?<Check/>:i+1}</span>
  <div><b>{content[i][0]}</b><span>{reference(i)}</span></div>
  {data.resume?.i===i?'Resume':null}<ChevronRight/></button>)}</div>
 }
 function progress(){
  const monday=today-(new Date(today*86400000).getUTCDay()+6)%7
  return <aside><section className="card"><div className="between"><h3>This week</h3><Flame color="#cb6936"/></div>
  <div className="week">{Array.from({length:7},(_,j)=>monday+j).map(d=><div key={d}>{dateText(d,{weekday:'short'}).slice(0,1)}<span title={dateText(d,{dateStyle:'medium'})} className={'day '+(d===today?'now ':'')+(data.dates.includes(d)?'done':'')}>{data.dates.includes(d)?<Check/>:dateText(d,{day:'numeric'})}</span></div>)}</div>
  <div className="stats"><div><b>{streak}</b> day streak</div><div><b>{data.done.length}/14</b> lessons</div></div></section>
  <section className="card quote"><div className="between"><small>Verse of the day</small>{save(daily)}</div><blockquote>“{verse(daily)}”</blockquote><b>{reference(daily,true)} · KJV</b></section>
  {data.missed.length>0&&<button className="card between" onClick={()=>navigate(2)}><RotateCcw/>{data.missed.length} to review<ChevronRight/></button>}</aside>
 }
 const notes=Object.entries(data.notes).filter(([,v])=>v.trim()).sort(([a],[b])=>b.localeCompare(a))
 const studying=session||queue.length>0||summary
 if(choosing)return <main className="chooser wrap">
 <div className="brand"><BookOpen/> Selah</div>
 <h1>Choose your companion</h1><p>Tap a companion to preview it. You can switch at any time.</p>
 <div className="choices">{companions.map((name,i)=><button key={name} aria-pressed={preview===i} onClick={()=>select(i)}>
 <Avatar index={i} active={preview===i}/><b>{name}</b><span>{origins[i]}</span>{preview===i&&<Check/>}</button>)}</div>
 <button className="primary" onClick={()=>{set({...data,avatar:preview});choose(false)}}>Continue with {companions[preview]}</button>
 </main>
 return <>
 <header><div className="wrap between"><button className="brand" onClick={()=>navigate(0)}><BookOpen/>Selah</button><nav>{pages.map((name,i)=>{const Icon=icons[i];return <button key={name} aria-current={page===i?'page':undefined} onClick={()=>navigate(i)}><Icon/>{name}</button>})}</nav><div className="between"><span className="fire"><Flame/>{streak} {streak===1?'day':'days'}</span><button className="avatarButton" aria-label="Change companion" onClick={()=>{select(avatar);choose(true)}}><Avatar index={avatar}/></button></div></div></header>
 {warning&&<p role="alert">Browser storage unavailable. Progress is temporary.</p>}
 <main className="wrap">
 {studying?<section className="lesson card">
 <div className="between"><button onClick={()=>navigate(queue.length?2:0)}><X/> Close</button>{session&&<span>Step {step+1} of 5</span>}</div>
 {session&&<progress value={step+1} max="5"/>}
 {summary?<div className="summary"><Avatar index={avatar} active/><h2>{summary}</h2><p>{data.missed.length?data.missed.length===1?'One question is ready for review.':data.missed.length+' questions are ready for review.':'Your progress is saved on this device.'}</p><button className="primary" onClick={()=>navigate(data.missed.length?2:0)}>{data.missed.length?'Open review':'Back to Today'}</button></div>
 :queue.length?<><h3>Review · {queue.length} left</h3><Exercise avatar={avatar} reviewing key={queue[0]} id={queue[0]} advance={advance}/></>
 :step<4?<Exercise key={current+'-'+step} avatar={avatar} id={current+'-'+step} advance={advance}/>
 :<>{journal(current)}<button className="primary" onClick={completeStudy}>Finish lesson</button></>}
 </section>:<>
 <small>{dateText(today,{weekday:'long',day:'numeric',month:'long'})}</small>
 <h1>{['Today’s study','Your study path','Review','Your journal','Saved verses'][page]}</h1>
 <div className="layout"><div>
 {page===0&&<>
 <section className="hero"><small>Daily reading · {reference(daily)}</small><h2>{content[daily][0]}</h2>
 <div className="details"><Clock3/> 3 min <span/> Listen & answer</div>
 <button className="primary" onClick={()=>launch(daily)}>{data.resume?.i===daily?'Resume lesson':data.done.includes(daily)?'Revisit lesson':'Start lesson'}<ChevronRight/></button></section>
 {data.resume&&data.resume.i!==daily&&<button className="resume" onClick={()=>launch(data.resume!.i)}>Resume {content[data.resume.i][0]}<ChevronRight/></button>}
 <div className="between sectionTitle"><h3>Study path</h3><button onClick={()=>navigate(1)}>All lessons <ChevronRight/></button></div>
 {path([daily,(daily+1)%14,(daily+2)%14])}</>}
 {page===1&&<>{['Beginnings & promises','Wisdom & the words of Jesus'].map((name,i)=><section key={name}><h3>{name}</h3>{path(Array.from({length:7},(_,j)=>i*7+j))}</section>)}</>}
 {page===2&&<section className="card"><RotateCcw/><h2>{data.missed.length?data.missed.length===1?'One question to revisit':data.missed.length+' questions to revisit':'Your review queue is clear'}</h2><p>Missed questions stay here until you answer them correctly.</p><button className="primary" onClick={()=>data.missed.length?review([...data.missed]):launch(daily)}>{data.missed.length?'Start review':'Practise today’s reading'}</button></section>}
 {page===3&&<><section className="card">{noteId===null?<><h3>Today’s reflection</h3><p>{content[daily][9]}</p><button className="primary" onClick={()=>note(daily)}>Write a reflection</button></>:<>{journal(noteId)}<button className="primary" onClick={()=>note(null)}>Done</button></>}</section>
 {notes.map(([k,v])=><section className="card entry" key={k}><small>{dateText(+k.split('-')[0],{dateStyle:'medium'})} · {reference(+k.split('-')[1])}</small><p>{v}</p></section>)}</>}
 {page===4&&(!data.saved.length?<div className="card"><Bookmark/><h2>Keep a verse close</h2><p>Use the bookmark on a daily verse to save it here.</p></div>:data.saved.map(i=><section className="card" key={i}><div className="between"><b>{reference(i,true)}</b>{save(i)}</div><blockquote>{verse(i)}</blockquote><button onClick={()=>launch(i)}>Read in context <ChevronRight/></button></section>))}
 </div>{progress()}</div></>}
 <footer>King James Version · Nigerian English narration by Ezinne (synthetic) · <a href="https://github.com/thiagobodruk/bible">Scripture source</a> · Progress stays in this browser</footer>
 </main></>
}
createRoot(document.getElementById('root')!).render(<App/>)
