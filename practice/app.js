const $ = selector => document.querySelector(selector)
const audio = $('audio')
let chapter = 0, step = 0, sound = false
const current = () => lessons[chapter][1][step]
const last = () => step === lessons[chapter][1].length - 1
const finished = () => last() && chapter === lessons.length - 1

function narrate(){
 audio.pause()
 if(!sound) return
 audio.src = 'audio/' + current()[0] + '.mp3'
 audio.play().catch(error => {
  if(error.name !== 'AbortError') $('#feedback').textContent = 'Запись недоступна. Прочитай текст под рисунком.'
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
