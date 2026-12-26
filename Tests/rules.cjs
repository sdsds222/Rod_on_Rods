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

const {collect,objectivesMet}=require('../physics.js')
const junction=course(8),exit=pose(0,9,0),buttonPose=pose(3.52,1.24,0)
const keyPose=pose(-2.6,2.24,0,-1.24)
{
 const m=course(8),button=m.posts.find(t=>t.switch),gate=m.posts.find(t=>t.signal)
 const right=m.bars[0]
 right.pose.x=4;m.extra=stack(m).extra
 const blocked=sweep(pose(2.22,1.24,0),buttonPose,m)
 assert.equal(blocked.blocked,button)
 assert(blocked.pose.x+2.8<5.4)
 for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   const q=pose(button.x-2.75*Math.cos(a),button.z-2.75*Math.sin(a),a)
   updateSwitches(q,m)
   assert(!button.pressed&&!button.latched&&!gate.open)
 }
 collect(keyPose,m);updateSwitches(keyPose,m)
 assert(!button.pressed&&!gate.open&&!objectivesMet(m)&&!check(exit,m).goal)
 assert.equal(collision(pose(0,6.88,0),m),gate)
 const reached=sweep(blocked.pose,buttonPose,m)
 assert(!reached.blocked&&!reached.status.fail&&button.pressed&&gate.open)
 assert(objectivesMet(m)&&check(exit,m).goal)
}
collect(pose(-1.04,2.24,0),junction)
assert(!junction.tokens[0].taken)
{
 const i=9
 const m=course(i),goalPose=pose(0,m.finish,0)
 assert.equal(m.tokens.length,3)
 assert(sweep(home(),goalPose,m).status.fail)
  for(const [x,z,a] of [[-4.74,10,Math.PI/2],[12.38,10,Math.PI/2],[0,17.28,0],[2,26.28,0],[0,32.56,0]]){
    assert(check(pose(x,z,a),m).fail)
  }
  const gapRail=m.shuttles[1].rail
  assert.ok(Math.abs(gapRail.x+3.48)<1e-6&&Math.abs(gapRail.z-23.03)<1e-6&&Math.abs(gapRail.X+5.10)<1e-6&&Math.abs(gapRail.Z-24.52)<1e-6)
  assert(m.rails.some(r=>r.x===-2.97&&r.z===26.98&&r.X===-.99&&r.Z===26.49))
  assert(m.rails.some(r=>r.x===-.99&&r.z===26.49&&r.X===.94&&r.Z===27.24))
  assert.equal(m.rails.filter(r=>r.type==='tram').length,3)
 for(const t of m.tokens)for(let a=0;a<2*Math.PI;a+=.04){
   collect(pose(t.x-2.8*Math.cos(a),t.z-2.8*Math.sin(a),a),m)
   assert(!t.taken)
 }
 for(const t of m.tokens){
   assert(!check(goalPose,m).goal)
   t.taken=true
 }
 assert(check(goalPose,m).goal)
 assert(check(pose(.2,m.finish-.54,.34),m).goal)
 for(const z of [35,40,48,52.6]){const q=check(pose(0,z,0),m);assert(!q.fail&&!q.goal)}
 assert.deepEqual(m.rails.filter(r=>r.type==='end').map(r=>r.x===r.X&&r.Z-r.z>18),[true,true])
 const {slide}=require('../physics.js')
 const entry=pose(-1,16.24,0),exitSide=pose(-1,18.26,0)
 const diagonal=pose(-1,17.28,-.60)
 assert(!check(entry,m).fail&&check(exitSide,m).fail)
 assert(check(pose(-1,17.28,0),m).fail)
 for(let j=0;j<=960;j++){
   slide(m,j/120)
   assert(!check(diagonal,m).fail)
 }
  slide(m,4)
  assert(check(entry,m).fail&&!check(exitSide,m).fail)
  assert.ok(Math.abs(gapRail.x+4.22)<1e-6&&Math.abs(gapRail.z-22.21)<1e-6&&Math.abs(gapRail.X+5.84)<1e-6&&Math.abs(gapRail.Z-23.70)<1e-6)
  slide(m,0)
  assert.ok(Math.abs(gapRail.x+3.48)<1e-6&&Math.abs(gapRail.z-23.03)<1e-6&&Math.abs(gapRail.X+5.10)<1e-6&&Math.abs(gapRail.Z-24.52)<1e-6)
  assert.throws(()=>course(10),RangeError)
}
console.log('Relay order, rider-only key and cloud objectives passed')
