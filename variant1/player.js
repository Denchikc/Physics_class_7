const el=id=>document.getElementById(id)
const video=document.querySelector('video')
const form=document.querySelector('form')
const items=[
 ['Путь','км',[15],'Велосипедист едет со скоростью 18 км/ч. Сколько он проедет за 20 минут?','20 минут — треть часа. За это время велосипедист проедет 18 : 3 = 6 км.'],
 ['Ускорение','м/с²',[10],'Тело массой 3 кг притягивается с силой 12 Н. Чему равно g?','g = 12 : 3 = 4 м/с².'],
 ['Пружина','Н/м',[500],'Стр. 92, упр. 15 № 5. Жёсткость ластика 0,5 Н/см. Найди силу при сжатии на 1 мм.','1 мм = 0,1 см. Fупр = 0,5 · 0,1 = 0,05 Н.'],
 ['Две силы','Н',[11],'Стр. 106, упр. 19 № 2. Кабину массой 250 кг тянут вверх с силой 3 кН. Найди равнодействующую при g = 10 Н/кг.','3000 − 2500 = 500 Н вверх.'],
 ['Вес','Н',[60,58.8],'Стр. 96, упр. 16 № 4. Найди вес тела массой 5,8 кг в покое на горизонтальной опоре. Возьми g = 10 Н/кг.','P = 10 · 5,8 = 58 Н.']
]
let active=-1,passed=false
const buttons=items.map(([name],i)=>{
 const b=document.createElement('button')
 b.textContent=(i+1)+'. '+name
 b.onclick=()=>go(i)
 document.querySelector('nav').append(b)
 return b
})
function display(i){
 const c=chapters[i]
 passed=false
 active=i
 buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
 el('task').textContent=c.task
 el('prompt').textContent=c.question
 el('gate').hidden=true
 el('reveal').textContent=''
 el('unit').textContent=items[i][1]
 el('dir').hidden=i!==3
 el('extra').textContent=items[i][3]
 el('key').textContent=items[i][4]
 el('independent').textContent=c.task+(i===4?' В решении укажи выбранное g.':'')
 el('status').textContent=''
 form.reset()
 for(const panel of document.querySelectorAll('details')) panel.open=false
}
function play(){
 video.play().catch(e=>{if(e.name!=='AbortError')el('caption').textContent='Нажми ▶ на видео. Если оно не открывается, скачай MP4.'})
}
function go(i){
 display(i)
 video.currentTime=chapters[i].start
 play()
}
function update(){
 const t=video.currentTime
 let i=chapters.findLastIndex(c=>t>=c.start-.002)
 if(i!==active)display(i)
 const c=chapters[i]
 el('caption').textContent=audioText.findLast(entry=>entry[0]<=t)?.[1]||''
 if(t<c.pause-.1)passed=false
 if(!video.paused&&!video.seeking&&!passed&&t>=c.pause&&t<c.pause+2.4&&el('auto').checked){
  passed=true
  video.pause()
  el('gate').hidden=false
  el('gate').scrollIntoView({block:'nearest'})
 }
}
video.ontimeupdate=update
video.onplay=()=>{el('gate').hidden=true}
video.onseeking=()=>{el('gate').hidden=true}
el('again').onclick=()=>go(active)
el('hint').onclick=()=>{el('reveal').textContent=chapters[active].hint}
el('resume').onclick=()=>{
 el('reveal').textContent=chapters[active].answer
 video.currentTime=chapters[active].pause+2.45
 play()
}
el('try').ontoggle=()=>{if(el('try').open)video.pause()}
form.onsubmit=e=>{
 e.preventDefault()
 const raw=form.querySelector('input').value.trim().replace(',','.')
 const n=Number(raw)
 const c=chapters[active]
 const ok=items[active][2].includes(n)
 el('status').textContent=!ok?answerHints[active]:active===3&&el('dir').value!=='Вправо'?'Число верное. В какую сторону тянет более сильный игрок?':
 active===4?'Верно при g = '+(n===60?'10':'9,8')+' Н/кг.':'Верно! '+solutions[active]
}
const answerHints=[
 'Умножь скорость в метрах в секунду на время в секундах. Раздели путь в метрах на 1000.',
 'Найди силу на один килограмм. Раздели 80 Н на 8 кг.',
 'Проверь единицы. Раздели 20 Н на удлинение в метрах.',
 'Стрелки направлены в разные стороны. Вычти меньшую силу из большей.',
 'Умножь массу 6 кг на 10 Н/кг или на 9,8 Н/кг.'
]
const solutions=['36 км/ч = 10 м/с. 10 · 1500 = 15 000 м = 15 км.','80 : 8 = 10 м/с².','20 : 0,04 = 500 Н/м.','18 − 7 = 11 Н вправо.','P = gm. При g = 10 Н/кг получаем 60 Н, при 9,8 Н/кг — 58,8 Н.']
el('explain').onclick=()=>el('status').textContent=solutions[active]
display(0)
// На простом локальном HTTP-сервере без Range перемотка требует загрузки файла целиком.
async function loadVideo(){
 const src=video.dataset.src
 if(/^https?:$/.test(location.protocol)){
  try{
   const r=await fetch(src,{method:'HEAD'})
   if(r.ok&&r.headers.get('accept-ranges')!=='bytes'){
    const response=await fetch(src)
    if(response.ok){
     video.src=URL.createObjectURL(await response.blob())
     return
    }
   }
  }catch{} // Браузер попробует открыть файл напрямую.
 }
 video.src=src
}
buttons.forEach(b=>b.disabled=true)
el('again').disabled=true
loadVideo().finally(()=>{
 buttons.forEach(b=>b.disabled=false)
 el('again').disabled=false
})
