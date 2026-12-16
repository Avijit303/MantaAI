const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
c.scale(2,2)
const W=900,H=560,brain=train(),pi=Math.PI,{sin,cos,hypot}=Math
const layouts=[[[105,90,49],[360,145,58],[523,396,75],[740,475,38],[798,213,55],[205,468,44],[573,54,32]],[],[[320,55,87],[330,196,57],[330,470,95],[600,110,89],[615,378,78],[610,505,64]]]
const bars=Array.from({length:7},()=>$('bars').appendChild(document.createElement('i')))
let x,y,a,t=0,mode=true,paused=false,goal,rocks,count,trail,keys={},phase=0
function reset(){
 x=185;y=320;a=-.24;goal=[680,245];count=0;trail=[];rocks=layouts[$('scene').selectedIndex]
 pause(false)
}
function pause(v){paused=v;$('pause').textContent=v?'Resume':'Pause';$('live').textContent=v?'Ⅱ  Paused':'●  Live'}
function control(v){
 mode=v
 $('auto').classList.toggle('on',v);$('manual').classList.toggle('on',!v)
 $('hint').textContent=v?'Seven virtual sonar beams feed the steering network. Brighter, taller bars mean closer obstacles.':'Hold A / D or ← / → to turn. On touchscreens, hold either side of the tank to steer. Forward thrust stays on.'
}
$('auto').onclick=()=>control(true);$('manual').onclick=()=>control(false)
$('pause').onclick=()=>pause(!paused);$('reset').onclick=$('scene').onchange=reset
onkeydown=e=>keys[e.code]=true
onkeyup=e=>keys[e.code]=false
onblur=()=>keys={}
function valid(X,Y){return X>30&&Y>30&&X<W-30&&Y<H-30&&rocks.every(([u,v,r])=>hypot(X-u,Y-v)>r+38)}
canvas.onpointerdown=e=>{
 let b=canvas.getBoundingClientRect(),X=(e.clientX-b.left)*W/b.width,Y=(e.clientY-b.top)*H/b.height
 if(!mode){canvas.setPointerCapture(e.pointerId);keys.touch=X<W/2?-1:1}
 else if(valid(X,Y))goal=[X,Y]
}
canvas.onpointerup=canvas.onpointercancel=()=>keys.touch=0
function sonar(angle){
 let dx=cos(angle),dy=sin(angle),d=154
 for(let [u,v,r] of rocks){
  let p=(u-x)*dx+(v-y)*dy,q=(u-x)*dy-(v-y)*dx
  if(p>0&&Math.abs(q)<r+17)d=Math.min(d,p-Math.sqrt((r+17)**2-q*q))
 }
 d=Math.min(d,((dx>0?W-20:20)-x)/dx,((dy>0?H-20:20)-y)/dy)
 return Math.max(0,d)
}
function step(dt){
 let scans=bars.map((_,i)=>sonar(a+(i-3)*.34))
 let data=scans.map(d=>1-d/154),b=Math.atan2(goal[1]-y,goal[0]-x)-a
 data.push(Math.max(-1,Math.min(1,Math.atan2(sin(b),cos(b)))))
 let power=+$('thrust').value
 if(!paused){
 t+=dt;phase+=dt*(2+power*.06)
 // When the path is clear, avoid being repelled by walls behind a beacon.
 const dx=goal[0]-x,dy=goal[1]-y
 const clear=rocks.every(([u,v,r])=>{
  const k=Math.max(0,Math.min(1,((u-x)*dx+(v-y)*dy)/(dx*dx+dy*dy||1)))
  return hypot(x+k*dx-u,y+k*dy-v)>r+24
 })
 const input=clear?data.map((v,i)=>i===7?v:v*.09):data
 let turn=mode?brain(input):keys.touch||Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA))
 a+=dt*turn*3.1
 let speed=power*1.36*(mode?(1-.72*input[3])*(1-.5*Math.abs(input[7])):1)
 x+=dt*speed*cos(a);y+=dt*speed*sin(a)
 for(let [u,v,r] of rocks){
 let d=hypot(x-u,y-v)
 if(d<r+20){x=u+(x-u)*(r+20)/d;y=v+(y-v)*(r+20)/d}
 }
 x=Math.max(24,Math.min(W-24,x));y=Math.max(24,Math.min(H-24,y))
 if(!trail.length||hypot(x-trail[0][0],y-trail[0][1])>3)trail.unshift([x,y])
 trail.length=Math.min(60,trail.length)
 if(hypot(x-goal[0],y-goal[1])<31){
 count++
 do{goal=[Math.random()*W,Math.random()*H]}while(!valid(...goal)||hypot(x-goal[0],y-goal[1])<300)
 }
 }
 $('dist').textContent=(hypot(x-goal[0],y-goal[1])/50).toFixed(1)+' m'
 $('hits').textContent=count;$('power').textContent=power+'%'
 $('status').textContent=paused?'PAUSED':!mode?'MANUAL':Math.max(...data.slice(1,6))>.56?'AVOIDING':'SEEKING'
 bars.forEach((bar,i)=>{bar.style.height=4+data[i]*44+'px';bar.style.opacity=.35+.65*data[i]})
 draw(scans)
}
function circle(x,y,r,color,fill=true){
 c.beginPath();c.arc(x,y,r,0,2*pi)
 if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
}
function draw(scans){
 let sea=c.createRadialGradient(345,190,20,390,180,630)
 sea.addColorStop(0,'#15505a');sea.addColorStop(1,'#051d2b')
 c.fillStyle=sea;c.fillRect(0,0,W,H)
 for(let i=0;i<900;i++)circle(25+i%30*30,15+Math.floor(i/30)*30,.9,'#9bcfdd30')
 for(let i=0;i<130;i++)circle((i*319.9+t*5)%W,(i*i*23.4+sin(t+i)*6)%H,.4+i%3*.45,'#cff9ff66')
 for(let [u,v,r] of rocks){
  circle(u,v,r+12,'#62bdba21',false)
  for(let n=0;n<5;n++){
   c.beginPath()
   for(let i=0;i<=80;i++){
    let q=i*pi/40,R=r*(1-.15*n)*(.98+.08*cos(q*4+u)+.06*sin(q*7+v))
    c.lineTo(u+cos(q)*R-n*2,v+sin(q)*R-n*2)
   }
   c.fillStyle=['#0b2933','#113740','#19434b','#24545b','#30646b'][n];c.fill()
   c.strokeStyle='#81c5c448';c.stroke()
  }
  for(let i=0;i<15;i++)circle(u+cos(i*23)*r*.72,v+sin(i*23)*r*.72,2+i%4,'#75bcaa88',false)
 }
 trail.forEach(([u,v],i)=>circle(u,v,2,'rgba(135,248,211,'+(1-i/60)*.5+')'))
 let [gx,gy]=goal
 circle(gx,gy,26+sin(t*4)*4,'#ffd68144',false);circle(gx,gy,17,'#ffd681',false);circle(gx,gy,7,'#ffd681')
 c.save();c.translate(x,y);c.rotate(a)
 if($('rays').checked)scans.forEach((d,i)=>{
 let q=(i-3)*.34,U=d*cos(q),V=d*sin(q)
 c.beginPath();c.moveTo(0,0);c.lineTo(U,V);c.strokeStyle=d<80?'#ffad88aa':'#88ffdf55';c.stroke()
 circle(U,V,2.6,d<80?'#ffad88':'#94f6d9')
 })
 c.beginPath();c.moveTo(-20,0);c.bezierCurveTo(-49,0,-66,13*sin(phase),-99,8*sin(phase-1.2));c.strokeStyle='#91dfd0';c.lineWidth=2;c.stroke()
 for(let sign of [-1,1]){
  c.save();c.scale(1,sign)
  let span=57+9*sin(phase),tip=-16+8*cos(phase)
  let wing=c.createLinearGradient(0,0,0,span)
  wing.addColorStop(0,'#218a90');wing.addColorStop(.56,'#7bdece');wing.addColorStop(1,'#d0ffea')
  c.beginPath();c.moveTo(31,0);c.bezierCurveTo(35,21,4,span-13,tip,span)
  c.bezierCurveTo(tip-7,span-20,-6,25,-36,3);c.closePath()
  c.fillStyle=wing;c.fill();c.strokeStyle='#acffeb';c.stroke()
  c.lineWidth=1
  for(let j=0;j<6;j++){
   c.beginPath();c.moveTo(22-j*8,4);c.quadraticCurveTo(14-j*5,20,tip+5,span-9-j*3)
   c.strokeStyle='#12596699';c.stroke()
  }
  c.restore()
 }
 c.fillStyle='#092835';c.beginPath();c.ellipse(1,0,32,12,0,0,2*pi);c.fill()
 circle(16,0,6,'#8ffff1');circle(16,0,3,'#efffff')
 for(let i=0;i<4;i++){c.fillStyle='#60cfc8';c.fillRect(-i*5,-5,2,10)}
 c.restore()
}
reset()
let previous=performance.now()
function frame(now){step(Math.min(.05,(now-previous)/1000));previous=now;requestAnimationFrame(frame)}
requestAnimationFrame(frame)

