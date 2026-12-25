const {home,point,check,course,sweep,tween,stack,refreshBarSupport,slide,collision,updateSwitches}=require('../physics.js')
const assert=require('node:assert/strict')
const line=(x,z,X,Z)=>({x,z,X,Z})
function test(...rails){return check(home(),{rails})}
assert.deepEqual(test(line(-5,0,1,0)).s,[-2.8,1])
assert.deepEqual(test(line(-5,0,-4,0),line(4,0,5,0),line(1,1,1,3)).s,[])
assert.equal(test(line(-1,1,0,0),line(0,0,1,1)).s.length,1)
assert.equal(check({...home(),z:4.5},course(1)).fail,'Not enough support')
assert.equal(sweep(home(),{...home(),z:9},course(1)).status.fail,'Not enough support')
const bend=course(2)
assert.equal(sweep(home(),{...home(),z:9},bend).status.fail,check({...home(),c:2},course(0)).fail)
assert.equal(sweep(home(),{...home(),c:1.7},bend).status.fail,check({...home(),c:2},course(0)).fail)
// The two outer clusters cannot share a pole. Both bridges must
// touch the offset raft, with opposite slopes even after shifting weight.
const low=[],middle=[],high=[]
for(const r of bend.rails){
  const group=Math.max(r.z,r.Z)<3?low:Math.min(r.z,r.Z)>6?high:middle
  group.push([r.x,r.z],[r.X,r.Z])
}
const range=(pts,k)=>pts.map(v=>v[k])
assert(Math.min(...range(high,1))-Math.max(...range(low,1))>5.6)
assert(Math.min(...range(middle,0))>Math.max(...range([...low,...high],0)))
assert(Math.min(...range(middle,1))>Math.max(...range(low,1)))
assert(Math.max(...range(middle,1))<Math.min(...range(high,1)))
const working=[]
for(let deg=0;deg<=90;deg++){
  const a=deg*Math.PI/180
  let p=home(),out
  for(const [x,z,angle=0] of [[0,.68],[0,.68,a],[3.48,4.5,a],[3.48,4.5,-a],[0,8.32,-a],[0,8.32,0],[0,9]]){
    out=sweep(p,{x,z,a:angle,c:0},bend)
    p=out.pose
    if(out.status.fail||out.status.goal)break
  }
  if(out.status.goal)working.push(deg)
}
assert(working.includes(48)&&working.length>=4&&working.length<=15)
console.log('Aligned traverse, workable tilt degrees',working)
const pivot={...home(),c:1.15}
for(let i=0;i<500;i++){
  const p=tween(pivot,{...pivot,a:Math.PI*2},i/500)
  const [x,z]=point(p,p.c)
  assert(Math.hypot(x-1.15,z)<1e-10)
}
const gap={rails:[-1,1].flatMap(x=>[line(x,-1,x,1),line(x,1.03,x,3)])}
assert.equal(sweep(home(),{...home(),z:2},gap).status.fail,'Not enough support')
console.log('Geometry, swept gap and 500 pivot checks passed')

const finish=course(0)
assert(check({x:.4,z:9,a:.32,c:.52},finish).goal)
assert(!check({x:0,z:10.65,a:0,c:0},finish).goal)
assert(!check({x:2.4,z:9,a:0,c:0},finish).goal)
assert(!check({x:0,z:5,a:0,c:0},finish).goal)
console.log('Off-center docking, shared apex and single arm checked')
const stopped=sweep({...home(),x:1.45,z:1.6},{...home(),x:-1.45,z:7.4},course(3))
assert(stopped.blocked&&!stopped.status.fail&&stopped.pose.z<4.03)
assert(sweep(home(),{...home(),z:9},course(4)).status.fail)
const bridge=course(5),far={...home(),x:-3.75,z:7.24},end={...home(),z:9}
assert(check(far,bridge).fail&&!check(end,bridge).goal)
bridge.lift.progress=1
assert(!check(far,bridge).fail&&check(end,bridge).goal)
console.log('Slalom collision, ravine gap and bridge interlock passed')

const level7=course(6),level8=course(7)
const pose=(x,z,a=Math.PI/2,c=0)=>({x,z,a,c})
// 07: the swivel stays pinned at home; a displaced swivel is rejected.
assert.equal(level7.bars.map(b=>b.control).join(','),'rotate')
const pivot7=level7.bars[0]
assert(!stack(level7,pivot7,pose(0,3.5,0)).valid)
assert(stack(level7).valid)
assert.equal(check(pose(0,4.5,0,0),level7).fail,'')
assert.equal(check(pose(0,4.5,Math.PI/2,0),level7).fail,'Not enough support')
assert.equal(check(pose(7.21,4.5,0,0),level7).fail,'Out of bounds')
assert.equal(check(pose(0,10.81,0,0),level7).fail,'Out of bounds')
const upright=pose(0,4.5,Math.PI/2)
const rotatedSupport=refreshBarSupport(level7,pivot7,{...pivot7.pose,a:Math.PI/2})
assert(rotatedSupport.valid)
assert.equal(check(upright,level7).fail,'')
refreshBarSupport(level7,pivot7,pivot7.pose)
assert.equal(check(upright,level7).fail,'Not enough support')
// 08: translate slider is the only support left of the button; any rod touch triggers the switch.
assert.equal(level8.bars.map(b=>b.control).join(','),'translate')
const slider8=level8.bars[0]
assert.equal(stack(level8).extra.length,1)
assert(check(pose(0,0,0,0),level8).s.some(s=>Math.abs(s)<.01))
const slid8={...slider8.home,x:4.4}
assert(stack(level8,slider8,slid8).valid)
assert.equal(stack(level8,slider8,slid8).extra.length,1)
const button8=level8.posts.find(p=>p.switch),gate8=level8.posts.find(p=>p.signal)
assert(button8&&gate8)
assert.deepEqual([button8.x,button8.z],[6.2,1.32])
assert.equal(gate8.open,undefined)
assert(collision(pose(1,7.5,0,0),level8)===gate8)
// a horizontal rod whose far end reaches the button triggers it
updateSwitches(pose(3.4,1.32,0,0),level8)
assert(button8.latched&&gate8.open)
assert.equal(collision(pose(1,7.5,0,0),level8),undefined)
// the diagonal gap requires the exact tilt
const gapAngle=Math.atan2(5.9-4.5,-1.0+4.5)
assert.equal(check(pose(0,6.3,0,0),level8).fail,'Not enough support')
assert.equal(check(pose(0,6.3,gapAngle,0),level8).fail,'')
console.log('Railway swivel, translate slider, rider gate and diagonal gap passed')
