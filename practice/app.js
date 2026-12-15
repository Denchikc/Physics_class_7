const $ = selector => document.querySelector(selector)
const audio = $('audio')
let chapter = 0, step = 0, sound = false
const current = () => lessons[chapter][1][step]
const last = () => step === lessons[chapter][1].length - 1
const finished = () => last() && chapter === lessons.length - 1

const firstWord = {
 "bounce": 0.2359,
 "support": 0.2359,
 "stretch": 0.1538,
 "law": 0.2527,
 "convert": 0.2088,
 "multiply": 0.1538,
 "reverse": 0.2527,
 "eraser": 0.2088,
 "gravity": 0.1538,
 "weight": 0.2527,
 "book": 0.2088,
 "flight": 0.1436,
 "mass": 0.2527,
 "tons": 0.2527,
 "apple": 0.2527,
 "rope": 0.2527,
 "balance": 0.2527,
 "final": 0.1538,
 "orbit": 0.2359,
 "courts": 0.2359,
 "moon": 0.2527,
 "equal": 0.1538,
 "station": 0.2359,
 "meter": 0.1538,
 "ticks": 0.2527,
 "readout": 0.2527,
 "weigh": 0.2359,
 "straight": 0.2527,
 "dial": 0.1538,
 "pair": 0.2527,
 "handscale": 0.2527,
 "calibrate": 0.2527,
 "team": 0.2527,
 "contest": 0.2359,
 "steady": 0.1538,
 "athlete": 0.2359,
 "lift": 0.2527,
 "netlift": 0.1538,
 "chute": 0.2527,
 "lower": 0.1538,
 "shoe": 0.2359,
 "oil": 0.2527,
 "rollers": 0.2359,
 "tow": 0.1538,
 "lab": 0.1538,
 "bookslide": 0.2359,
 "surface": 0.1436,
 "sprint": 0.2359,
 "desk": 0.2359,
 "limit": 0.2527,
 "slope": 0.1436,
 "train": 0.1436,
 "grip": 0.2359,
 "tread": 0.1949,
 "bearing": 0.2359,
 "rollingBearing": 0.1436,
 "carGrip": 0.2359,
 "soles": 0.2359
}
let cueFrame
function narrate(){
 audio.pause()
 cancelAnimationFrame(cueFrame)
 const svg = $('svg')
 svg.unpauseAnimations()
 if(!sound) return
 const scene = current()[0]
 svg.setCurrentTime(0)
 svg.pauseAnimations()
 const begin = () => {
  if(audio.currentTime < firstWord[scene] && !audio.ended){
   cueFrame = requestAnimationFrame(begin)
   return
  }
  svg.unpauseAnimations()
 }
 audio.src = 'audio/' + scene + '.mp3?v=sv2'
 audio.onplaying = () => {
  audio.onplaying = null
  begin()
 }
 audio.onerror = () => svg.unpauseAnimations()
 audio.play().catch(error => {
  if(error.name !== 'AbortError'){
   svg.unpauseAnimations()
   $('#feedback').textContent = 'Запись недоступна. Прочитай текст под рисунком.'
  }
 })
}
$('#voice').onclick = () => {
 sound = !sound
 $('#voice').setAttribute('aria-pressed',String(sound))
 $('#voice').textContent = sound ? 'Озвучка вкл' : 'Озвучка выкл'
 narrate()
}
$('#repeat').onclick = () => {draw(current()[0]); narrate()}
function show(c,s){
 chapter=c
 resetLab()
 $("details").open=false
 $("summary").textContent="Темы · "+(c+1)+". "+lessons[c][0]
 step=s
 const [scene,title,line,question,options] = current()
 const count = lessons[c][1].length
 $('nav').querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-current',String(i===c)))
 $('h1').textContent=title
 $('#step').textContent='Шаг '+(s+1)+' из '+count
 $('progress').max=count
 $('progress').value=s+1
 $('#line').textContent=line
 $('#question').textContent=question
 $('#feedback').textContent=''
 $('#choices').replaceChildren()
 $('form').hidden=Array.isArray(options)
 if(Array.isArray(options)){
  for(const option of options){
   const button=document.createElement('button')
   button.textContent=option
   button.onclick=()=>check(option)
   $('#choices').append(button)
  }
 }else{
  $('form input').value=''
  $('#unit').textContent=options
 }
 $('#prev').disabled=!s&&!c
 $('#next').hidden=true
 $('#help').hidden=$('#solve').hidden=false
 $('#next').textContent=finished()?'К урокам':last()?'Следующая тема →':'Дальше →'
 draw(scene)
 narrate()
 window.scrollTo(0,0)
}
function explain(prefix){
 $('#feedback').textContent=prefix+current()[7]
 $('#next').hidden=false
 $('#solve').hidden=$('#help').hidden=true
 $('#next').focus({preventScroll:true})
 $('#tools').scrollIntoView({block:'nearest'})
}
function retry(){
 $('#next').hidden=true
 $('#help').hidden=$('#solve').hidden=false
}
function check(answer){
 retry()
 if(answer===current()[5]) explain('Верно! ')
 else{
  const hint=current()[0]==='mass' && answer===3000?'В формулу нужна масса в килограммах. Раздели 300 на 1000.':
    current()[0]==='mass' && answer===0.3?'Масса в килограммах верна. Теперь умножь её на 10 Н/кг.':current()[6]
  $('#feedback').textContent=hint+' Попробуй ещё раз.'
  if(!$('form').hidden) $('form input').select()
 }
}
$('form').onsubmit=event=>{
 event.preventDefault()
 const value=$('form input').value.trim().replace(/\s/g,'').replace(',','.')
 if(!value){retry();$("#feedback").textContent="Введи число, даже если ответ равен нулю.";return}
 check(Number(value))
}
$('#help').onclick=()=>$('#feedback').textContent=current()[6]
$('#solve').onclick=()=>explain('Разберём вместе. ')
$('#next').onclick=()=>{
 if(finished()) location.href='../index.html'
 else if(last()) show(chapter+1,0)
 else show(chapter,step+1)
}
$('#prev').onclick=()=>step?show(chapter,step-1):show(chapter-1,lessons[chapter-1][1].length-1)
lessons.forEach(([title],i)=>{
 const button=document.createElement('button')
 button.textContent=(i+1)+'. '+title
 button.onclick=()=>show(i,0)
 $('nav').append(button)
})
show(0,0)
