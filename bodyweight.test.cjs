const {test}=require('node:test');
const assert=require('node:assert/strict');
const {generate,exercises,durations,rests,focusName,environments,eligible}=require('./bodyweight.js');
const config={duration:10,focus:'full',intensity:1,environment:'Office',low:true,rest:15};
const byId=Object.fromEntries(exercises.map(e=>[e.id,e]));
test('10-minute Office example is compact, balanced, and uses two rounds',()=>{
  const plan=generate(config);
  assert.equal(plan.rounds,2);
  assert.equal(plan.estimate,600);
  assert.equal(plan.slots.length,14);
  assert.deepEqual(new Set(plan.slots.map(s=>byId[s.id].group)),new Set(['legs','push','post','upper','core','balance','cardio']));
  assert.ok(plan.slots.every(s=>byId[s.id].office));
  assert.equal(plan.slots[6].rest,60);
  assert.equal(plan.slots[0].rest,15);
  assert.equal(plan.slots.at(-1).rest,0);
});
test('all 16,800 combinations stay within their time budget and movement restrictions',()=>{
  let count=0;
  for(const duration of durations)for(const focus of Object.keys(focusName))for(const intensity of [0,1,2])
    for(const environment of environments)for(const low of [true,false])for(const rest of rests)for(let level=0;level<=6;level++){
      const o={duration,focus,intensity,environment,low,rest}, plan=generate(o,level);
      assert.ok(plan.estimate>=duration*60*.9 && plan.estimate<=duration*60,JSON.stringify({o,level,estimate:plan.estimate}));
      for(const s of plan.slots){
        const e=byId[s.id];
        assert.ok(eligible(o,e.group).includes(e));
        assert.equal(Boolean(s.seconds),Boolean(e.timed));
        assert.equal(Boolean(s.reps),!e.timed);
        if(e.sides&&e.timed)assert.equal(s.seconds%2,0);
      }
      count++;
    }
  assert.equal(count,16800);
});
test('progression adds reps, changes pace/variation, and can shorten rests',()=>{
  const o={...config,duration:15,rest:30};
  assert.ok(generate(o,1).slots[0].reps>generate(o).slots[0].reps);
  assert.ok(generate(o,3).pace>generate(o).pace);
  assert.notDeepEqual(generate(o,4).slots.map(s=>s.id),generate(o,3).slots.map(s=>s.id));
  assert.equal(generate(o,6).slots[0].rest,15);
});
