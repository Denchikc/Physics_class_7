const lab = {rubber:false, extra:false}
function resetLab(){
 lab.rubber=false
 lab.extra=false
 document.querySelector('#push').value=4
}

function frictionScene(scene,{label,line,arrow,ball,red,blue,gold,reduced}){
 const labVisible=['lab','surface'].includes(scene)
 document.querySelector('#labPanel').hidden=!labVisible
 document.querySelector('#pushPanel').hidden=scene!=='desk'
 const horizontal=(x,y,n,c)=>`<g transform="translate(${x} ${y}) rotate(-90)">${arrow(0,0,n,c)}</g>`
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/>`
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const move=(content,x,duration=3)=>reduced?content:`<g><animateTransform attributeName="transform" type="translate" from="0 0" to="${x} 0" dur="${duration}s" fill="freeze"/>${content}</g>`
 const floor=line('M16 188H624','#bc8752',8)
 const book=rect(240,146,160,38,blue)+line('M255 165H393','white',16)
 if(labVisible||scene==='tow'){
  for(const id of ['wood','rubber','extra']){
   const button=document.getElementById(id)
   button.setAttribute('aria-pressed',String(id==='extra'?lab.extra:id==='rubber'?lab.rubber:!lab.rubber))
   if(id==='extra') button.textContent=lab.extra?'Снять груз':'Добавить груз'
   button.onclick=()=>{
    if(id==='extra') lab.extra=!lab.extra
    else lab.rubber=id==='rubber'
    draw(scene)
   }
  }
  const force=scene==='tow'?2.4:(lab.extra?2:1)*(lab.rubber?3:2)
  const size=66+force*20
  const coil=Array.from({length:16},(_,i)=>'L'+(218+size*(i+1)/16)+' '+(i%2?166:144)).join('')
  const blocks=rect(42,126,134,58,'#d99658')+(lab.extra?rect(77,83,64,43,'#92aebf'):'')
  const gauge=line('M176 155H218','white')+rect(208,125,235,60,'#071723')+
    line('M218 155'+coil,blue,3)+line('M'+(218+size)+' 136v38',gold,5)+line('M443 155h60','white')
  return line('M14 189H626',lab.rubber?'#93a1b6':'#ce9254',10)+move(blocks+gauge,106)+
    label(320,54,'Динамометр   '+String(force).replace('.',',')+' Н',gold,36)+label(320,232,'Равномерно →',blue)
 }
 if(scene==='rollers'){
  const wheel=x=>`<g transform="translate(${x} 166)"><g>${reduced?'':'<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3s" fill="freeze"/>'}${circle(0,0,18,'#8dbcd5')+line('M0 0V-14','#102030',5)}</g></g>`
  const box=(x,y)=>`<g transform="translate(${x} ${y}) scale(.6)">${ball}</g>`+rect(x-53,y+6,106,38,'#ad6b40')
  return floor+label(160,47,'Скольжение',gold)+label(480,47,'Качение',blue)+move(box(100,140)+box(420,104)+wheel(390)+wheel(450),113)
 }
 if(scene==='bookslide') return floor+book+rect(240,108,160,38,gold)+arrow(320,32,68,red)+label(320,230,'Вторая книга сверху')
 if(scene==='desk'){
  const slider=document.querySelector('#push')
  slider.oninput=()=>draw(scene)
  const n=Number(slider.value)
  document.querySelector('#pushValue').textContent=n+' Н'
  const table=rect(220,85,200,23,'#d99658')+rect(238,104,22,80,'#d99658')+rect(380,104,22,80,'#d99658')
  const forces=n?horizontal(220,96,n*37,blue)+horizontal(249,183,-n*37,red):''
  return floor+table+forces+label(320,49,'Толчок   '+n+' Н →',blue)+label(320,232,'← Трение   '+n+' Н',red)
 }
 if(scene==='limit') return floor+book+horizontal(240,117,150,blue)+label(320,52,'Предел трения покоя',gold)+label(320,230,'5 Н')
 if(scene==='slope') return '<g transform="rotate(-17 320 158)">'+line('M68 158H572','#d99658',12)+rect(254,94,132,58,blue)+label(320,133,'Ластик','#102030',25)+'</g>'+label(460,219,'Вниз по склону',gold,25)+'<g transform="translate(314 198) rotate(73)">'+arrow(0,0,90,gold)+'</g>'
 if(scene==='sprint'){
  const shoe='<path d="M149 174L155 112L218 99L297 145Q345 148 340 174Z" fill="#66c8f6"/>'+line('M150 176H339','white',14)+line('M219 127l12 -16M239 138l12 -16','white')
  return floor+shoe+line('M603 44v75','white',8)+line('M513 108h90','#fc784e',8)+horizontal(310,60,162,gold)+label(175,65,'Старт вправо',gold)+label(320,231,'Подошва не скользит')
 }
 if(scene==='train'){
  const apple=circle(238,153,31,'#eb634a')+line('M238 123l8 -16','#8ad88b',8)
  return floor+label(320,52,'Разгон вагона →',blue)+move(reduced?apple:'<g><animateTransform attributeName="transform" type="rotate" from="0 238 153" to="-227 238 153" dur="3s" fill="freeze"/>'+apple+'</g>',-123)+rect(361,123,171,61,gold)+label(446,163,'Печенье','#102030')+label(320,231,'Вид из вагона')
 }
 if(scene==='grip') return '<g transform="translate(320 115) scale(1.8)">'+ball+'</g>'+rect(214,65,32,107,'#ffc096')+rect(394,65,32,107,'#ffc096')+horizontal(100,115,110,blue)+horizontal(540,115,-110,blue)+label(320,231,'Сжимаем с боков')
 if(scene==='tread'){
  let path=rect(33,178,574,22,blue)
  for(let i=0;i<35;i++) path+=circle(320+i*8,175-6*(i%2),4,gold)
  return path+label(160,67,'Лёд')+label(466,67,'Лёд и песок',gold)+line('M320 34v180','#71879b',2)
 }
 if(scene==='rollingBearing'){
  let balls=''
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4
   balls+=circle(150+65*Math.cos(angle),124+65*Math.sin(angle),22,blue)
  }
  const spin=reduced?'':'<animateTransform attributeName="transform" type="rotate" from="0 150 124" to="90 150 124" dur="5s" fill="freeze"/>'
  return circle(150,124,106,'#9aaec0')+circle(150,124,87,'#102030')+circle(150,124,43,'#9aaec0')+circle(150,124,25,'#102030')+
   '<g>'+spin+balls+'</g>'+label(440,65,'Два кольца')+label(440,137,'Между ними',blue)+label(440,176,'шарики',blue)
 }
 if(scene==='carGrip'){
  return floor+circle(170,110,74,'#070f16')+circle(170,110,53,'#a7bbca')+circle(170,110,31,'#2d4759')+
    line('M126 185h88',gold,8)+label(435,90,'Шина и дорога',gold)+label(435,142,'Торможение')
 }
 if(scene==='soles'){
  return ['Ботинок','Кроссовка','Туфля'].map((name,i)=>{
   const x=110+i*210
   let sole='<ellipse cx="'+x+'" cy="99" rx="51" ry="85" fill="#526a7d"/>'
   for(let y=46;y<=152;y+=[36,16,48][i]){
    sole+=line('M'+(x-29)+' '+y+'l29 11 29 -11',[gold,blue,'white'][i],[13,6,2][i])
   }
   return sole+label(x,223,name,'white',27)
  }).join('')
 }
 if(scene==='bearing') return circle(153,124,105,'#91a4ba')+circle(153,124,80,gold)+circle(153,124,68,'#293e54')+label(153,133,'Вал')+line('M228 124H307',gold)+label(455,133,'Слой масла',gold)+label(455,63,'Втулка','#bad1e8')+line('M222 61H316','#91a4ba')
}
