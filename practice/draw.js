function draw(scene){
 const svg=document.querySelector('svg')
 const red='#ff8376',blue='#70d9ff',gold='#ffcc73'
 const label=(x,y,s,c='white',size=30)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="700" font-size="${size}">${s}</text>`
 const line=(d,c,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
 const arrow=(x,y,h,c)=>`<g transform="translate(${x} ${y}) scale(1 ${Math.sign(h)})"><circle r="6" fill="${c}"/>${line('M0 0V'+(Math.abs(h)-10),c,6)}<path transform="translate(0 ${Math.abs(h)})" d="M0 0L-11 -19H11Z" fill="${c}"/></g>`
 const ball=`<circle r="41" fill="url(#leather)"/>${line('M-41 0H41 M0 -41V41 M-26 -31Q-6 0 -26 31 M26 -31Q6 0 26 31','#632d20',3)}`
 const floor=line('M45 160H595','#c98c56',10)
 const spring=(x,h)=>line('M'+x+' 20v8'+Array.from({length:16},(_,i)=>'L'+(x+(i%2?15:-15))+' '+(28+i*(h-16)/15)).join(' ')+'L'+x+' '+(20+h),blue)
 const notes=(a,b,c)=>label(320,62,a,blue,32)+label(320,137,b,gold,40)+label(320,207,c,'white',31)
 const cards={
 law:['Сила упругости','Fупр = k · Δl','k   Н/м       Δl   м       F   Н'],
 multiply:['k = 200 Н/м   |   Δl = 0,03 м','Fупр = k · Δl','200 · 0,03 = ?'],
 reverse:['Fупр = 4 Н   |   Δl = 0,02 м','4 = k · 0,02','k = ?'],
 eraser:['k = 0,5 Н/см','1 мм = 0,1 см','Fупр = k · Δl'],
 book:['Книга в покое','Fтяж = 2 Н','P = ?'],
 mass:['600 г = 0,6 кг','Fтяж = g · m','10 · 0,6 = 6 Н'],
 tons:['3,1 т = ? кг','P = g · m','g = 10 Н/кг'],
 apple:['Яблоко на столе','P = 2 Н','m = P / g   |   g = 10 Н/кг'],
 final:['m = 200 г   |   k = 200 Н/м','Δl = ?','g = 10 Н/кг']
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let picture=''
 if(cards[scene]) picture=notes(...cards[scene])
 else if(scene==='stretch'||scene==='convert'){
  picture=line('M80 20H375','white')+spring(150,130)+spring(310,169)+line('M175 150H405M335 189H405',gold,2)+label(492,105,'10 см',blue)+label(492,199,'13 см',gold)+label(240,228,'Δl = |l − l₀|')
 }else if(scene==='rope'||scene==='balance'){
  picture=line('M62 20H222','white')+(scene==='rope'?line('M142 20V112',blue):spring(142,92))+
   '<rect x="103" y="112" width="78" height="56" rx="9" fill="#7493a8"/>'+arrow(142,112,-75,blue)+arrow(142,140,75,red)+label(413,72,scene==='rope'?'Нить тянет вверх':'Fупр = k · Δl',blue)+label(413,131,scene==='rope'?'m = 10 кг':'k · Δl = g · m',gold)+label(413,194,'Fтяж = g · m',red)
 }else if(scene==='flight'||scene==='bounce'){
  const flight=scene==='flight'
  const path=flight?'M70 172 Q325 -70 565 138':'M75 50 Q148 50 220 114 Q226 126 232 114 Q305 50 377 50'
  const impact='<animateTransform attributeName="transform" type="translate" values="75 50;220 114;226 120;232 114;377 50" keyTimes="0;.46;.5;.54;1" calcMode="spline" keySplines=".33 0 .67 .33;0 0 .5 1;.5 0 1 1;.33 .67 .67 1" dur="3s" fill="freeze"/>'
  const anim=!flight&&!reduced?impact:reduced?'':`<animateMotion dur="3s" path="${path}" keyTimes="0;0.5;1" keyPoints="0;0.5;1" calcMode="linear" fill="freeze"/>`
  picture=(flight?line('M619 43V140M510 140H619',gold,8):floor)+`<path d="${path}" stroke="#7996ad" stroke-dasharray="6 9" fill="none"/><g ${reduced?'transform="translate(220 114)"':''}>${anim}<g>${!flight&&!reduced?'<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1.15 .855;1 1;1 1" keyTimes="0;.46;.5;.54;1" dur="3s"/>':''}${ball}</g>${flight?arrow(0,0,67,red):''}</g>`+label(350,222,flight?'↓  Сила тяжести':'Сжатие и восстановление',flight?red:gold)
 }else if(['support','gravity','weight'].includes(scene)){
  picture=floor+'<g transform="translate(200 114)">'+ball+'</g>'
  if(scene==='weight')picture+=arrow(200,155,80,gold)+label(438,211,'P · на опору',gold)
  else picture+=arrow(200,114,80,red)+label(438,202,'Fтяж · на мяч',red)
  if(scene==='support'){
   const resting=x=>`<g transform="translate(${x} 114)">${ball}</g>`
   picture=floor+resting(150)+resting(490)+arrow(150,114,80,red)+arrow(490,155,-80,blue)
    +label(150,224,'Земля → мяч',red,26)+label(490,224,'Пол → мяч',blue,26)
    +label(150,46,'Fтяж',red)+label(490,46,'Fупр',blue)
  }
 }
 document.querySelector('#experiment').hidden=scene!=='law'
 if(scene==='law'){
  const slider=document.querySelector('#stiffness')
  const k=Number(slider.value)
  const delta=400/k
  const cm=delta.toLocaleString('ru',{maximumFractionDigits:2})
  const y=102+20*delta
  slider.oninput=()=>draw(scene)
  document.querySelector('#measure').textContent=k+' Н/м'
  picture=label(165,64,'Fупр = k · Δl',gold,36)+label(165,120,'Fупр = 4 Н',blue)+label(165,175,'k = 100 Н/м')+label(165,222,'Δl = 4 см')
  picture+=line('M340 15H595','white')+line('M350 102H590','#65829b',2)+spring(400,162)+spring(535,y-20)
  picture+='<g fill="#ffcc73"><rect x="376" y="182" width="48" height="31" rx="5"/><rect x="511" y="'+y+'" width="48" height="31" rx="5"/></g>'+label(535,240,cm+' см',blue,25)+label(400,240,'4 см',blue,25)
 }
 // Новые сцены
 document.querySelector('#loadPanel').hidden=scene!=='meter'
 if(scene==='orbit'){
  picture=label(320,36,'Земная группа',blue)+label(320,161,'Планеты-гиганты',gold)
  const planets=['Меркурий','Венера','Земля','Марс','Юпитер','Сатурн','Уран','Нептун']
  const colors=['#beb4af','#efb55d','#4bbbef','#ed7646','#e6a674','#f6d395','#93edd6','#698eff']
  planets.forEach((name,i)=>{
   const x=80+160*(i%4), y=i<4?73:196
   picture+='<circle cx="'+x+'" cy="'+y+'" r="'+[8,14,15,11,22,20,17,16][i]+'" fill="'+colors[i]+'"/>'
   if(i===5) picture+='<ellipse cx="240" cy="196" rx="34" ry="7" transform="rotate(-15 240 196)" fill="none" stroke="#ffe4ac" stroke-width="4"/>'
   picture+=label(x,y+43,name,'white',25)
  })
 }else if(scene==='courts'||scene==='equal'){
  const flying=scene==='courts'
  if(!flying) picture=label(320,38,'Одинаковый вес · m = P / g',gold)
  ;[['Земля',9.8],['Марс',3.8],['Луна',1.6]].forEach(([name,g],i)=>{
   const x=110+210*i
   if(flying){
    // При одинаковой начальной скорости и высота, и время полёта пропорциональны 1/g.
    const h=174/g
    const motion=reduced?'':'<animateTransform attributeName="transform" type="translate" values="0 0;0 -'+h+';0 0" dur="'+(8/g)+'s" calcMode="spline" keyTimes="0;.5;1" keySplines=".333 .667 .667 1;.333 0 .667 .333"/>'
    picture+=line('M'+x+' 138v-'+h,'#90aabc',2)+'<g transform="translate('+x+' 138)"><g>'+motion+'<g transform="translate(0 '+(reduced?-h:0)+') scale(.48)">'+ball+'</g></g></g>'
   }else{
    picture+=line('M'+x+' 58v53',blue)+label(x,141,'P',gold)+line('M'+(x-25)+' 58h50','white')
   }
   picture+=line('M'+(x-78)+' 160h156',gold)+label(x,197,name)+label(x,232,String(g).replace('.',',')+' Н/кг',blue,26)
  })
 }else if(scene==='moon'){
  picture=notes('m = 600 г = 0,6 кг','Fтяж = g · m','Луна     g = 1,6 Н/кг')
 }else if(scene==='station'){
  picture=label(320,40,'Свободное падение',blue)
  picture+=line('M120 99H520 M120 99L60 176H180Z M520 99L460 176H580Z M320 99L285 207H355Z','#97b3c6')
  picture+='<g transform="translate(120 134) scale(.62)">'+ball+'</g><rect x="490" y="119" width="60" height="41" rx="6" fill="#a9baca"/>'
  picture+=label(119,224,'Груз',gold)+label(520,224,'Гиря',gold)
 }else if(['meter','ticks','readout','weigh'].includes(scene)){
  const slider=document.querySelector('#load')
  const value={meter:Number(slider.value),ticks:1,readout:2.6,weigh:3.2}[scene]
  slider.oninput=()=>draw('meter')
  document.querySelector('#force').textContent=value.toLocaleString('ru')+' Н'
  const y=52+40*value
  picture=line('M42 20H166','white')+spring(104,y-20)+line('M104 '+y+'v21q0 13 12 3',blue)
  for(let n=0;n<=20;n++){
   const major=n%5===0
   picture+=line('M210 '+(52+8*n)+'h'+(major?36:18),major?'white':'#97b3c6',major?4:2)
   if(major) picture+=label(272,61+n*8,n/5)
  }
  picture+=line('M104 '+y+'H185',gold,5)+'<path d="M202 '+y+'l-19 -10v20Z" fill="'+gold+'"/>'
  picture+=label(272,29,'Н',blue,25)
  if(scene==='ticks'){
   picture+=label(465,55,'От 0 до 1 Н',blue)
   for(let i=0;i<=5;i++)picture+=line('M'+(340+50*i)+' 116v'+(i%5?26:42),'white',3)
   picture+=line('M340 116h250',gold)+label(340,100,'0')+label(590,100,'1')+label(465,204,'5 промежутков',gold,27)
  }else{
   picture+=label(465,96,scene==='meter'?'Нагрузка':scene==='weigh'?'g = 10 Н/кг':'Шаг шкалы',blue)
   picture+=label(465,156,scene==='meter'?value.toLocaleString('ru')+' Н':scene==='weigh'?'m = ?':'0,2 Н',gold,38)
  }
 }
 if(scene==='straight'||scene==='calibrate'){
  const start=scene==='straight'?1:0
  picture=label(320,42,start?'Вес груза · Н':'100 г → 1 Н',blue)
  for(let j=0;j<=10;j++){
   const x=70+j*50
   picture+=line('M'+x+' 105v'+(j%10?23:40),'white')
  }
  picture+=line('M70 105H570',blue)+label(70,182,start)+label(570,182,start+1)
  if(start) picture+=arrow(270,57,46,gold)
  else picture+=line('M70 194v14H570v-14',gold)+label(320,240,'2 см',gold)
 }else if(scene==='dial'){
  picture='<circle cx="161" cy="124" r="115" fill="#102333" stroke="#94b6cb" stroke-width="4"/>'
  for(let j=0;j<=40;j++){
   const angle=(j-20)*6
   picture+='<g transform="rotate('+angle+' 161 124)">'+line('M161 18v'+(j%5?8:18),'white',j%5?2:4)+'</g>'
   const a=angle*Math.PI/180
   if(j%5===0)picture+=label(161+71*Math.sin(a),132-71*Math.cos(a),j/5,'white',24)
  }
  picture+=arrow(161,124,-51,gold)+label(161,204,'Н',blue)+label(456,104,'От 0 до 8 Н',blue)+label(456,161,'P = ?',gold,38)
 }else if(scene==='pair'){
  picture=line('M55 20H585','white')+'<path d="M50 85H590" stroke="#95b3c9" stroke-width="3" stroke-dasharray="7 7"/>'
  for(let n=0;n<=2;n++){
   const x=120+200*n,h=65+n*30
   picture+=spring(x,h)+label(x,231,n*100+' г')
   for(let j=0;j<n;j++)picture+='<rect x="'+(x-20)+'" y="'+(20+h+27*j)+'" width="40" height="25" rx="4" fill="'+gold+'"/>'
  }
 }else if(scene==='handscale') picture=notes('Шкала безмена','0,5 кг → ? Н','1 кг → 10 Н')
 else if(['team','contest','steady'].includes(scene)){
  const [a,b]={team:[3,2],contest:[-5,2],steady:[-3,3]}[scene]
  const vec=(x,y,v,c)=>'<g transform="translate('+x+' '+y+') rotate(-90)">'+arrow(0,0,v*44,c)+'</g>'
  const wheels='<circle cx="286" cy="200" r="13" fill="#91adbf"/><circle cx="354" cy="200" r="13" fill="#91adbf"/>'
  const cart='<g transform="translate(320 145) scale(.76)">'+ball+'</g>'+line('M260 139L269 182H371L380 139',gold,8)+wheels
  const move=scene==='steady'&&!reduced?'<animateTransform attributeName="transform" type="translate" from="-100 0" to="100 0" dur="10s" fill="freeze"/>':''
  const durationNote=scene==="steady"?label(320,239,reduced?"Мгновение движения":"Наблюдаем 10 секунд",gold,22):""
  picture=durationNote+line('M30 216H610','#b68456',6)+'<g>'+move+cart
  if(scene==='team') picture+=vec(210,80,a,blue)+vec(342,80,b,red)+label(264,53,'3 Н',blue)+label(396,53,'2 Н',red)
  else picture+=vec(320,80,a,blue)+vec(320,80,b,red)+label(230,51,-a+' Н',blue)+label(391,51,b+' Н',red)
  picture+='</g>'
 }else if(scene==='athlete'){
  picture=notes('Мальчик и гиря','40 кг + 10 кг','P = g · (m₁ + m₂)')
 }else if(scene==='lift'||scene==='netlift'||scene==='lower'){
  const lower=scene==='lower', known=scene==='netlift'
  picture='<rect x="92" y="100" width="102" height="48" rx="6" fill="#627e92"/>'
  picture+=arrow(143,124,-102,blue)+arrow(143,124,lower?102:85,red)
  picture+=label(405,57,lower?'5 Н':known?'3000 Н':'3 кН',blue,36)
  picture+=label(405,135,lower?'Столик':'m = 250 кг')+label(405,213,lower?'5 Н':known?'2500 Н':'Fтяж = ?',red,36)
 }else if(scene==='chute'){
  picture='<path d="M57 78Q158 -40 259 78Z" fill="#f7b454"/>'+line('M57 78L158 146L259 78M158 78V171M136 128L158 146L180 128M142 193L158 171L174 193','white',5)
  picture+='<circle cx="158" cy="126" r="12" fill="white"/>'
  picture+=label(444,60,'↑  Fсопр = ?',blue)+label(444,134,'v постоянна')+label(444,209,'↓  900 Н',red)
 }else if(scene==='shoe'){
  const move=reduced?'':'<animateTransform attributeName="transform" type="translate" from="-125 0" to="122 0" dur="3s" calcMode="spline" keyTimes="0;1" keySplines=".33 .67 .67 1" fill="freeze"/>'
  picture=line('M25 183H615','#bb8555',10)+'<g>'+move
  picture+='<path d="M221 169L227 91Q260 113 288 78L355 127Q435 132 433 169Z" fill="#54b9e6"/>'
  picture+=line('M222 170H433','white',14)+line('M299 102l-12 16M320 115l-13 16M341 128l-14 15','white',6)
  picture+=label(320,49,'Скольжение →',gold)+'</g>'+label(320,230,'Паркет неподвижен')
 }else if(scene==='oil'){
  for(let i=0;i<2;i++){
   const teeth=Array.from({length:10},()=> 'l13 -12 13 12').join('')
   picture+='<g transform="translate('+(30+320*i)+' 0)">'
   if(i) picture+='<rect y="95" width="260" height="58" fill="#eaae46"/>'
   for(const y of [107-i*17,110+i*17]) picture+='<path d="M0 '+y+teeth+'v'+(y<110?-44:44)+'h-260Z" fill="'+(y<110?'#6b8a9e':'#90c5dc')+'"/>'
   picture+=label(130,215,i?'С маслом':'Без масла',i?gold:'white')+'</g>'
  }
 }
 picture=frictionScene(scene,{label,line,arrow,ball,red,blue,gold,reduced}) ?? picture
 svg.innerHTML='<defs><radialGradient id="leather" cx=".3" cy=".25" r=".8"><stop stop-color="#ffcb77"/><stop offset="1" stop-color="#de591d"/></radialGradient></defs>'+picture
 svg.setCurrentTime(0)
 svg.setAttribute('aria-label',document.querySelector('h1').textContent+' '+svg.textContent)
}
