const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/bodyweight.js','utf8');
const index=fs.readFileSync(__dirname+'/index.html','utf8');

function fixture(previous){
  const context=previous??{now:1_790_000_000_000,state:{workouts:[],totalWorkouts:0,streak:0,nextWorkout:'A',totalVolume:1250},data:new Map(),initCount:0};
  const nodes=new Map(),pending=new Map(),events={},pageEvents={};
  let dialog;
  class Node{
    constructor(id){this.id=id;this.open=false;this.style={};this.events={};this.childElementCount=0;}
    showModal(){this.open=true;}
    close(){this.open=false;}
    focus(){}
    replaceChildren(){this.innerHTML='';}
    set innerHTML(value){
      this._html=value;
      if(this===dialog)for(const id of nodes.keys())if(!['baDialog','baHistory','entry'].includes(id))nodes.delete(id);
      for(const m of value.matchAll(/<(button|select|input|div|p|circle|strong|label|progress|span)\b([^>]*?\bid="([^"]+)"[^>]*)>/g)){
        const n=new Node(m[3]);nodes.set(m[3],n);
        n.checked=/\schecked\b/.test(m[2]);n.disabled=/\sdisabled\b/.test(m[2]);
        if(m[1]==='select'){
          const options=value.slice(m.index+m[0].length).split('</select>')[0];
          n.value=(options.match(/value="([^"]+)" selected/)||options.match(/value="([^"]+)"/)||[])[1];
        }
      }
      this.childElementCount=value?1:0;
    }
    get innerHTML(){return this._html||'';}
    addEventListener(type,cb){this.events[type]=cb;}
    click(){if(!this.disabled)this.events.click?.();}
  }
  for(const id of ['baDialog','baHistory','entry'])nodes.set(id,new Node(id));
  dialog=nodes.get('baDialog');
  const doc={querySelectorAll:()=>[nodes.get('entry')],getElementById:id=>nodes.get(id)||null,
    addEventListener:(k,v)=>events[k]=v,activeElement:nodes.get('entry'),hidden:false};
  let interval=0;
  const win={addEventListener:(k,v)=>pageEvents[k]=v,alert(){},confirm:()=>true};
  const FakeDate=class extends Date{constructor(...args){super(...(args.length?args:[context.now]));}static now(){return context.now;}};
  vm.runInNewContext(source,{window:win,document:doc,S:context.state,Date:FakeDate,
    navigator:{},confirm:()=>true,save(){},init(){context.initCount++;},
    setInterval(fn){pending.set(++interval,fn);return interval;},clearInterval(id){pending.delete(id);},
    sessionStorage:{setItem:(k,v)=>context.data.set(k,v),getItem:k=>context.data.get(k),removeItem:k=>context.data.delete(k)}
  });
  return {state:context.state,context,dialog,node:id=>nodes.get(id),click:id=>nodes.get(id)?.click(),doc,
    elapse(ms){context.now+=ms;for(const f of pending.values())f();},
    return(){doc.hidden=false;events.visibilitychange();}};
}

test('wired entry point, office player, substitution, pause, rest, background and shared history',()=>{
  assert.equal(index.match(/data-bodyweight/g).length,2);
  assert.match(index,/<dialog id="baDialog"/);
  assert.match(index,/<script src="bodyweight.js"/);
  assert.match(index,/if\(w.workout==='bodyweight'\)/);
  const f=fixture();f.click('entry');assert.match(f.node('baPlan').innerHTML,/2 rounds/);
  f.node('baDuration').value='5';
  f.click('baStart');
  assert.match(f.dialog.innerHTML,/Reverse lunge/);
  f.click('baSwap');
  f.click('baSub-wall-sit');
  assert.match(f.dialog.innerHTML,/Wall sit/);
  f.click('baPause');const paused=f.node('baTime').textContent;
  f.elapse(120000);assert.equal(f.node('baTime').textContent,paused);
  f.click('baPause');f.elapse(34000);
  assert.match(f.dialog.innerHTML,/<h2>Rest<\/h2>/);
  f.click('baMore');assert.match(f.node('baStatus').textContent,/Added/);
  f.doc.hidden=true;f.elapse(120000);
  assert.match(f.dialog.innerHTML,/<h2>Rest<\/h2>/);
  f.return();assert.match(f.dialog.innerHTML,/Wall push-up/);
  for(let i=0;i<40&&!f.node('baFinish');i++){
    if(f.node('baDone'))f.click('baDone');else f.elapse(90000);
  }
  assert.match(f.dialog.innerHTML,/Nice work/);
  f.node('baEffort').value='easy';
  f.click('baFinish');
  const [w]=f.state.workouts;assert.equal(w.workout,'bodyweight');assert.equal(w.skipped,0);
  assert.equal(w.rounds,1);assert.ok(w.totalReps>0);assert.ok(w.exercises.every(e=>!('weight' in e)));
  assert.equal(f.state.nextWorkout,'A');assert.equal(f.state.totalVolume,1250);
  assert.equal(f.state.streak,1);assert.equal(f.state.totalWorkouts,1);
  assert.equal(f.context.initCount,1);assert.match(f.node('baHistory').innerHTML,/Full Body · Office/);
  f.click('entry');assert.match(f.node('baPlan').innerHTML,/Try progression/);
});
test('reload restores paused state and skipping every exercise never creates a workout',()=>{
  let f=fixture();
  f.click('entry');f.node('baDuration').value='5';f.click('baStart');
  f.click('baSwap');f.click('baSub-wall-sit');f.click('baPause');
  const time=f.node('baTime').textContent;
  f.elapse(43000);f=fixture(f.context);
  assert.equal(f.dialog.open,true);assert.match(f.dialog.innerHTML,/>Resume</);
  assert.equal(f.node('baTime').textContent,time);
  f.click('baPause');
  for(let i=0;i<30&&!f.node('baFinish');i++)f.click('baSkip');
  assert.match(f.dialog.innerHTML,/No exercises completed/);
  f.click('baFinish');assert.equal(f.state.workouts.length,0);assert.equal(f.dialog.open,false);
});
