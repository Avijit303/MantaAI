// Seven proximity channels plus relative bearing. Train a tiny 8-10-1 network
// against a steering heuristic, using a seeded stream for repeatable runs.
function train(){
 let seed=123
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const neurons=Array.from({length:10},()=>Array.from({length:9},()=>rand()-.5))
 const out=neurons.map(()=>rand()-.5)
 const hidden=out.slice()
 function predict(x){
  let y=0
  for(let i=0;i<10;i++){
   let w=neurons[i],v=w[8]
   for(let j=0;j<8;j++)v+=x[j]*w[j]
   hidden[i]=Math.tanh(v)
   y+=hidden[i]*out[i]
  }
  return Math.tanh(y)
 }
 for(let n=0;n<32000;n++){
  const x=Array.from({length:7},()=>rand()<.55?0:rand())
  const bearing=rand()*2-1
  x.push(bearing)
  const clear=x[0]*.45+x[1]+x[2]*1.65-x[4]*1.65-x[5]-x[6]*.45
  const target=Math.tanh(2*bearing*(1-x[3])+clear*2+x[3]*1.35)
  const y=predict(x),d=.035*(target-y)*(1-y*y)
  for(let i=0;i<10;i++){
   let h=hidden[i],delta=d*out[i]*(1-h*h)
   out[i]+=d*h
   for(let j=0;j<8;j++)neurons[i][j]+=delta*x[j]
   neurons[i][8]+=delta
  }
 }
 return predict
}
if(typeof module!='undefined')module.exports=train
