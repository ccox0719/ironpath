/* Iron Path · Bodyweight Anywhere. No dependencies; shares ironpath_v2 history. */
(function () {
  'use strict';
  const E = (id,name,group,muscles,pose,cue,flags={}) => ({id,name,group,muscles:muscles.split(', '),pose,cue,...flags});
  const exercises = [
    E('wall-push','Wall push-up','push','Chest, Triceps','wallPush','Hands at chest height on a solid wall. Keep a straight line from heels to head.',{office:1,level:0}),
    E('knee-push','Knee push-up','push','Chest, Triceps','push','Keep a straight line from your knees to your head. Lower your chest with elbows angled slightly back.',{level:0}),
    E('push','Push-up','push','Chest, Triceps','push','Brace your trunk. Lower your chest with elbows angled slightly back.',{level:1}),
    E('close-push','Close-grip push-up','push','Chest, Triceps','push','Place hands under your shoulders. Keep elbows close and lower with control.',{level:2}),
    E('squat','Bodyweight squat','legs','Quads, Glutes','squat','Sit down between your hips. Keep your feet planted and knees tracking over toes.',{office:1}),
    E('split','Split squat','legs','Quads, Glutes','lunge','Stand in a staggered stance. Drop your back knee straight down, then stand tall.',{office:1,sides:1}),
    E('lunge','Reverse lunge','legs','Quads, Glutes','lunge','Step quietly back. Keep weight through the front foot and alternate legs.',{office:1,sides:1,level:1}),
    E('wall-sit','Wall sit','legs','Quads, Glutes','wallSit','Lean against a solid wall and slide only as low as feels comfortable.',{office:1,timed:1}),
    E('hinge','Standing hip hinge','post','Glutes, Hamstrings','hinge','Soften your knees and send your hips back. Stand by squeezing your glutes.',{office:1}),
    E('bridge','Glute bridge','post','Glutes, Hamstrings','bridge','Feet flat, ribs down. Lift hips without arching your lower back.'),
    E('single-hinge','Kickstand hip hinge','post','Glutes, Hamstrings','hinge','Use your back toes for balance. Hinge over your front leg, then switch.',{office:1,sides:1,level:2}),
    E('standing-w','Standing W raise','upper','Upper back, Rear delts','w','Make a W with your arms. Draw shoulder blades down and back without shrugging.',{office:1}),
    E('prone-w','Prone W raise','upper','Upper back, Rear delts','prone','Lie face down. Make a W and lift your hands slightly without lifting your chin.'),
    E('wall-slide','Wall slide','upper','Upper back, Shoulders','w','Slide your arms up a solid wall without shrugging or flaring your ribs.',{office:1}),
    E('wall-plank','Wall plank','core','Abdominals, Shoulders','wallPush','Set forearms on a solid wall, step back and brace while breathing.',{office:1,timed:1,level:0}),
    E('plank','Forearm plank','core','Abdominals, Shoulders','plank','Elbows under shoulders. Keep hips level and breathe steadily.',{timed:1,level:1}),
    E('dead-bug','Dead bug','core','Abdominals','deadBug','Exhale and slowly extend opposite arm and leg. Keep your low back steady.',{sides:1}),
    E('standing-core','Standing cross-body march','core','Abdominals, Hip flexors','march','Lift one knee toward the opposite elbow. Alternate without twisting hard.',{office:1,timed:1,level:1}),
    E('calf','Standing calf raise','balance','Calves','stand','Rise onto the balls of your feet, pause, then lower slowly.',{office:1}),
    E('balance','Single-leg balance','balance','Calves, Glutes','balance','Stand tall with one foot lifted. Use a wall for balance if needed and then switch.',{office:1,sides:1,timed:1,level:1}),
    E('march','Quiet march','cardio','Hip flexors, Calves','march','Pump your arms and land softly. Keep your steps small.',{office:1,timed:1}),
    E('steps','Side steps','cardio','Glutes, Calves','sideStep','Step side to side and bring your feet together quietly.',{office:1,timed:1}),
    E('shadow','Standing shadow boxing','cardio','Shoulders, Abdominals','boxing','Lightly punch forward and reset. Keep your knees soft and avoid locking your elbows.',{office:1,timed:1}),
    E('jacks','Jumping jacks','cardio','Calves, Shoulders','jack','Jump feet out as arms rise. Land softly with knees unlocked.',{timed:1,impact:1,level:1})
  ];
  const wallMoves=new Set(['wall-push','wall-sit','wall-plank','wall-slide']);
  const byId = Object.fromEntries(exercises.map(e=>[e.id,e]));
  const focus = {
    full:['legs','push','post','upper','core','balance','cardio'],
    upper:['push','upper','core','push','upper','core'],
    lower:['legs','post','balance','legs','post','balance'],
    core:['core','post','core','balance','core','post'],
    conditioning:['cardio','legs','cardio','push','cardio','core','post']
  };
  const durations=[5,10,15,20,30], rests=[15,30,45,60];
  const focusName={full:'Full Body',upper:'Upper Body',lower:'Lower Body',core:'Core',conditioning:'Conditioning'};
  const defaults={duration:10,focus:'full',intensity:1,environment:'Office',low:true,rest:15,sound:true,haptic:true,progress:false};
  const $=id=>document.getElementById(id);
  const history=()=>S.workouts.filter(w=>w.workout==='bodyweight');
  const difficulty=['Light','Moderate','Advanced'];
  const environments=['Office','Hotel','Home','Outdoors'];
  const sessionKey='ironpath_bodyweight_session_v1';
  const clock=ms=>{const s=Math.floor(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  function eligible(o,group) {
    return exercises.filter(e=>e.id!=='dead-bug' && e.group===group && (o.environment!=='Office'||e.office) &&
      (!(o.low||o.environment==='Office')||!e.impact) && (e.level??0)<=o.intensity &&
      (!(o.environment==='Outdoors')||!wallMoves.has(e.id)));
  }
  function tier(o){
    if(!o.progress)return 0;
    const matches=history().filter(w=>matchesPlan(w,o));
    let level=0;
    for(const w of matches){
      if(w.skipped===0 && w.effort==='easy' && w.progression===level)level=Math.min(6,level+1);
      else if(w.effort==='hard' && w.progression===level)level=Math.max(0,level-1);
    }
    return level;
  }
  function matchesPlan(w,o){const p=w.options;return p && !p.preset && ['duration','focus','intensity','environment','low','rest'].every(k=>p[k]===o[k]);}
  const officeCircuit = [
    ['squat',20,0], ['push',15,0], ['lunge',10,0], ['calf',25,0],
    ['prone-w',15,0], ['plank',0,45], ['wall-sit',0,45]
  ];
  function makeOfficeCircuit(rounds=2) {
    rounds=rounds===3?3:2;
    const pace=2.4, count=rounds*officeCircuit.length;
    const slots=Array.from({length:count},(_,i)=>{
      const [id,reps,seconds]=officeCircuit[i%officeCircuit.length];
      const roundEnd=(i+1)%officeCircuit.length===0;
      return {id,reps,seconds,round:Math.floor(i/officeCircuit.length)+1,roundEnd,
        rest:i===count-1?0:roundEnd?60:15,
        estimate:seconds||Math.ceil(reps*pace*(byId[id].sides?2:1))};
    });
    return {slots,rounds,level:0,estimate:slots.reduce((n,s)=>n+s.estimate+s.rest,0),pace};
  }
  function generate(o,level=0) {
    const budget=o.duration*60;
    const targetRest=level===6?Math.max(15,o.rest-15):o.rest;
    const roundGap=Math.max(60,targetRest);
    const maxMoves = Math.min(focus[o.focus].length, Math.max(3, Math.floor((budget+targetRest)/(24+targetRest))));
    const seen = {};
    const groups = focus[o.focus].slice(0,maxMoves);
    // Short full-body plans retain a squat, push, hinge and core whenever the budget permits.
    if(o.focus==='full' && groups.length===4)groups[3]='core';
    if(o.focus==='full' && groups.length===5)groups[3]='balance';
    const first = groups.map(group=>{
      let pool=eligible(o,group);
      if(!pool.length)throw new Error('No exercise for '+group);
      const i=seen[group]||0;seen[group]=i+1;
      const ranked=[...pool].sort((a,b)=>Math.abs((a.level??0)-o.intensity)-Math.abs((b.level??0)-o.intensity));
      return ranked[(i+(level>=4 && ranked.length>1?1:0))%ranked.length];
    });
    const pace=level>=3?3:2.4;
    const cap=([28,38,46][o.intensity])+(level>=2?4:0);
    let rounds=1;
    while(rounds<7 && rounds*first.length*(cap+targetRest)-targetRest+(rounds-1)*(roundGap-targetRest)<budget)rounds++;
    const fits=r=>r*first.length*(20+targetRest)-targetRest+(r-1)*(roundGap-targetRest)<=budget;
    while(rounds>1&&!fits(rounds))rounds--;
    if(level>=5 && rounds<7 && fits(rounds+1))rounds++;
    const count=rounds*first.length;
    const workBudget=budget-(count-rounds)*targetRest-(rounds-1)*roundGap;
    const totalWeight=first.reduce((n,e)=>n+(e.timed?(level===1?.65:level>=2?1.15:1):(level===1?1.2:1)),0)*rounds;
    const paceBudget=Math.max(12,workBudget/totalWeight);
    const slots=Array.from({length:count},(_,i)=>{
      const ex=first[i%first.length];
      const last=i===count-1, roundEnd=(i+1)%first.length===0;
      const block=paceBudget*(ex.timed?(level===1?.65:level>=2?1.15:1):(level===1?1.2:1));
      const seconds=Math.max(10,Math.floor(Math.min(75,block)/(ex.sides?2:1))*(ex.sides?2:1));
      const reps=Math.max(2,Math.floor(block/(pace*(ex.sides?2:1))));
      return {id:ex.id,round:Math.floor(i/first.length)+1,roundEnd,
        rest:last?0:roundEnd?roundGap:targetRest, seconds:ex.timed?seconds:0,
        reps:ex.timed?0:reps,estimate:ex.timed?seconds:Math.ceil(reps*pace*(ex.sides?2:1))};
    });
    // Give budget slack to holds; reps remain at the user's actual pace.
    let spent=slots.reduce((n,s)=>n+s.rest+s.estimate,0);
    for(const slot of [...slots].reverse()){
      if(spent<=budget)break;
      const perSide=byId[slot.id].sides?2:1;
      if(slot.reps>2){
        const old=slot.estimate;
        slot.reps--;slot.estimate=Math.ceil(slot.reps*pace*perSide);
        spent+=slot.estimate-old;
      }else if(slot.seconds>=10+perSide){
        slot.seconds-=perSide;slot.estimate-=perSide;spent-=perSide;
      }
    }
    let delta=budget-slots.reduce((n,s)=>n+s.rest+s.estimate,0);
    const holds=slots.filter(s=>s.seconds);
    while(delta>1 && holds.length){
      let changed=false;
      for(const s of holds){
        const step=byId[s.id].sides?2:1;
        if(delta<step || s.seconds+step>75)continue;
        s.seconds+=step;s.estimate+=step;delta-=step;changed=true;
      }
      if(!changed)break;
    }
    return {slots,rounds,level,estimate:slots.reduce((n,s)=>n+s.rest+s.estimate,0),pace};
  }
  if(typeof module==='object'&&module.exports){
    module.exports={generate,exercises,durations,rests,focusName,environments,eligible,makeOfficeCircuit};
    return;
  }
  // Reuse the strength library's muscle tags for identical equipment-free moves,
  // without attaching its sets, loads, near-failure targets or weighted history.
  if(typeof getAllEx==='function'){
    const catalog = getAllEx();
    for(const [id,catalogId] of [['push','pushup'],['plank','plank'],['dead-bug','dead-bug']]){
      const entry=catalog.find(e=>e.id===catalogId);
      if(entry?.muscles?.length)byId[id].muscles=[...entry.muscles];
    }
  }
  // Each demonstration shows a start position and a movement/hold position.
  const standing=[[53,19,51,30,51,55,44,75,45,95,59,74,62,95,38,40,36,59,63,40,65,58]];
  const poses={
    stand:[standing[0],[53,12,51,23,51,48,44,70,45,90,59,69,62,90,38,33,36,52,63,33,65,51]],
    squat:[standing[0],[53,35,49,45,34,64,64,75,61,96,48,78,46,96,64,49,82,48,60,45,77,44]],
    hinge:[standing[0],[73,39,65,44,40,58,48,76,46,95,58,75,63,95,62,56,69,72,67,54,77,70]],
    lunge:[standing[0],[53,39,51,50,50,73,70,75,72,95,34,88,16,91,43,62,38,75,61,64,65,77]],
    wallSit:[standing[0],[36,38,34,48,34,71,64,72,65,96,54,77,51,96,51,55,60,63,53,50,65,58]],
    wallPush:[[75,31,68,39,55,57,40,76,25,96,46,78,33,96,84,50,101,47,83,55,101,54],[89,28,80,37,61,55,44,76,25,96,50,78,33,96,82,56,101,47,86,63,101,54]],
    push:[[92,43,82,53,49,60,29,75,12,94,36,77,19,94,87,72,88,94,78,74,80,94],[95,73,84,77,48,80,28,85,12,94,34,87,19,94,75,83,88,94,69,87,80,94]],
    plank:[[94,49,82,56,47,63,27,77,12,96,34,79,19,96,83,75,97,95,77,77,90,95],[94,52,82,59,46,67,27,81,12,96,34,82,19,96,81,92,105,94,75,95,97,96]],
    bridge:[[97,88,85,87,60,89,40,68,27,95,47,73,37,95,90,92,72,95,88,91,78,95],[97,88,85,83,61,68,40,68,27,95,45,72,37,95,90,92,72,95,88,91,78,95]],
    deadBug:[[96,86,84,87,55,89,53,64,32,65,62,65,40,69,83,66,83,44,89,64,90,46],[96,86,84,87,55,89,53,64,32,65,37,77,12,80,92,75,109,70,89,64,90,46]],
    prone:[[94,82,82,88,52,90,32,91,12,94,35,95,16,96,74,94,95,97,72,94,91,97],[94,77,82,84,52,90,32,91,12,94,35,95,16,96,72,78,91,74,70,88,88,83]],
    w:[standing[0],[53,19,51,30,51,55,44,75,45,95,59,74,62,95,30,45,23,28,72,45,80,28]],
    march:[standing[0],[53,19,51,30,51,55,44,75,45,95,72,62,72,80,34,39,40,24,59,49,57,62]],
    sideStep:[standing[0],[53,24,51,35,51,60,36,78,21,96,73,77,89,96,39,47,30,59,65,47,75,59]],
    boxing:[standing[0],[63,21,58,32,51,58,40,78,33,96,69,74,78,96,79,37,106,35,64,46,78,35]],
    jack:[standing[0],[53,19,51,30,51,55,38,75,21,95,70,74,89,95,34,22,23,8,69,22,80,8]],
    balance:[standing[0],[53,19,51,30,51,55,44,75,45,95,72,66,63,86,30,38,24,49,72,39,80,49]]
  };
  function picture(ex){
    const pair=poses[ex.pose]||poses.stand;
    return '<svg class="ba-demo" viewBox="0 0 264 112" role="img" aria-label="'+ex.name+' start and movement positions">'+pair.map((p,i)=>{
      const xy=j=>p[j*2]+','+p[j*2+1];const line=(...js)=>'<polyline points="'+js.map(xy).join(' ')+'"/>';
      return '<g transform="translate('+(i*132+6)+' 0)" class="ba-pose-'+i+'"><path class="ba-ground" d="M8 100h106"/>'+
        (ex.pose==='wallPush'?'<path class="ba-ground" d="M103 20v80"/>':ex.pose==='wallSit'?'<path class="ba-ground" d="M30 26v74"/>':'')+
        '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="7"/>'+line(1,2,3,4)+line(2,5,6)+line(8,7,1,9,10)+'</g>';
    }).join('')+'</svg>';
  }
  let run=null, dialog=null, launcher=null, loop=0, wake=null, wakePending=false, audio=null, beepAt='';
  function unlockAudio(){
    if(!(run?.o.sound??opts().sound))return;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(AC){try{audio ||= new AC();audio.resume().catch(()=>{});}catch{}}
  }
  function alertTick(end,phase){
    if(document.hidden)return;
    const key=phase+'/'+run.i+'/'+end;
    if(key===beepAt)return;
    beepAt=key;
    if(run.o.haptic && navigator.vibrate)navigator.vibrate(end===0?90:35);
    if(!run.o.sound || audio?.state!=='running')return;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.frequency.value=end===0?820:530;gain.gain.value=.1;
    gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.13);
  }
  async function acquireWake(){
    if(wake||wakePending||document.hidden||!run||run.paused||run.saved||run.over)return;
    wakePending=true;
    try{
      const lock=await navigator.wakeLock?.request('screen');
      if(!lock)return;
      if(!run||run.paused||run.saved||run.over||document.hidden){await lock.release();return;}
      wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null;});
    }catch{}finally{wakePending=false;}
  }
  function releaseWake(){const last=wake;wake=null;last?.release().catch(()=>{});}
  function opts(){return {...defaults,...S.bodyweightOptions};}
  const choices=(arr,values,chosen)=>arr.map((label,i)=>'<option value="'+values[i]+'"'+(String(values[i])===String(chosen)?' selected':'')+'>'+label+'</option>').join('');
  const field=(label,id,options)=>'<label>'+label+'<select id="'+id+'">'+options+'</select></label>';
  const checkbox=(label,id,on)=>'<label class="ba-check"><input id="'+id+'" type="checkbox"'+(on?' checked':'')+'>'+label+'</label>';
  const button=(id,label,main=false)=>'<button type="button" id="'+id+'" class="'+(main?'quick-btn':'ba-secondary')+'">'+label+'</button>';
  const listen=(id,fn)=>$(id).addEventListener('click',fn);
  const timeLabel=s=>clock(s*1000);
  function persist(){
    try{ if(run)sessionStorage.setItem(sessionKey,JSON.stringify(run));else sessionStorage.removeItem(sessionKey); }catch{}
  }
  function startLoop(){clearInterval(loop);loop=setInterval(tick,100);}
  function open(){
    launcher=document.activeElement;
    dialog=$('baDialog');
    if(!dialog.open)dialog.showModal();
    if(run){
      if(run.over)finish(run.end+run.start+run.pausedTotal);
      else{render();paint(Date.now());tick();startLoop();acquireWake();}
    }else setup();
  }
  function setup(){
    const o=opts();
    dialog.innerHTML='<div class="ba-head"><span>NO EQUIPMENT</span>'+button('baClose','Close')+'</div><h2>Bodyweight Anywhere</h2><p>No gym. No equipment. No excuses.</p>'+
      '<div class="ba-plan"><strong>Original Office Circuit</strong><p>Seven no-jump moves, including three floor exercises. Rest 15 seconds between moves and 60 seconds between rounds.</p>'+
      field('Rounds','baOfficeRounds',choices(['2 rounds','3 rounds'],[2,3],2))+
      button('baOfficeStart','Start Office Circuit',true)+'</div><h3>Build a custom workout</h3>'+
      '<div class="ba-fields">'+field('Duration','baDuration',choices(durations.map(n=>n+' min'),durations,o.duration))+
      field('Focus','baFocus',choices(Object.values(focusName),Object.keys(focusName),o.focus))+
      field('Intensity','baIntensity',choices(difficulty,[0,1,2],o.intensity))+
      field('Environment','baEnv',choices(environments,environments,o.environment))+
      field('Rest between exercises','baRest',choices(rests.map(n=>n+' sec'),rests,o.rest))+'</div>'+
      checkbox('Low impact · no jumps','baLow',o.low)+checkbox('Sound alerts','baSound',o.sound)+checkbox('Haptic alerts (where supported)','baHaptic',o.haptic)+
      '<p id="baEnvironmentNote"></p><div id="baPlan"></div>'+button('baStart','Start workout',true);
    const refresh=()=>{
      const n=readSetup();
      $('baEnvironmentNote').textContent=n.environment==='Office'?'Office uses quiet, standing movements in a small space. Use a solid wall when shown.':'Use a clear, stable space. Stop if a movement causes pain.';
      const level=tier({...n,progress:true});
      const recent=history().filter(w=>matchesPlan(w,n)).at(-1);
      const pace=['','More reps within the same time','Longer holds','3-second lowering on rep movements','A different compatible variation','More rounds if time allows','Shorter rest where possible'];
      const plan=generate(n,n.progress?level:0);
      $('baPlan').innerHTML='<div class="ba-plan">'+plan.rounds+(plan.rounds===1?' round':' rounds')+' · '+plan.slots.length+' exercise blocks · ~'+timeLabel(plan.estimate)+'<small>Rep pace affects actual time. Rest up to 60 sec between rounds.</small></div>'+
        (recent?.effort==='hard'?'<p>Last time felt hard. Repeat this plan or choose Light before adding difficulty.</p>':'')+
        (level && recent?.effort!=='hard'?checkbox('Try progression: '+pace[level],'baProgress',n.progress):'');
      if($('baProgress'))$('baProgress').onchange=refresh;
    };
    function readSetup(){
      return {duration:+$('baDuration').value,focus:$('baFocus').value,intensity:+$('baIntensity').value,environment:$('baEnv').value,rest:+$('baRest').value,
        low:$('baLow').checked,sound:$('baSound').checked,haptic:$('baHaptic').checked,progress:$('baProgress')?.checked??o.progress};
    }
    ['baDuration','baFocus','baIntensity','baEnv','baRest','baLow'].forEach(id=>$(id).onchange=refresh);
    refresh();
    listen('baClose',close);
    listen('baOfficeStart',()=>{
      const plan=makeOfficeCircuit(+$('baOfficeRounds').value);
      const o={...defaults,preset:'office-circuit',duration:Math.ceil(plan.estimate/60),
        sound:$('baSound').checked,haptic:$('baHaptic').checked};
      startPlan(plan,o);
    });
    listen('baStart',()=>{
      const o={...readSetup(),progress:!!$('baProgress')?.checked};
      S.bodyweightOptions=o;save();
      startPlan(generate(o,tier(o)),o);
    });
  }
  function startPlan(plan,o){
    run={...plan,o,i:0,phase:'active',start:Date.now(),pausedTotal:0,paused:0,done:[],skipped:0,deadline:0,span:0};
    unlockAudio();
    begin(run.start);
    acquireWake();
    startLoop();
  }
  function begin(at){
    run.phase='active';
    const ms=run.slots[run.i].seconds*1000;
    run.span=ms;run.deadline=ms?at+ms:0;
    run.restAdded=false;
    persist();render();paint(Date.now());
  }
  function advance(at){
    run.i++;
    if(run.i===run.slots.length){finish(at);return;}
    begin(at);
  }
  function resolve(done,at){
    const s=run.slots[run.i], ex=byId[s.id];
    if(done)run.done.push({...s,name:ex.name,groups:ex.muscles,totalReps:s.reps*(ex.sides?2:1)});
    else run.skipped++;
    if(run.i===run.slots.length-1){finish(at);return;}
    if(s.rest){
      run.phase='rest';run.span=s.rest*1000;run.deadline=at+run.span;
      persist();render();paint(Date.now());
    }else advance(at);
  }
  function finish(at){
    run.over=true;run.deadline=0;run.end=Math.max(0,at-run.start-run.pausedTotal);
    clearInterval(loop);releaseWake();persist();
    const r=summary();
    dialog.innerHTML='<div class="ba-head"><span>WORKOUT SUMMARY</span></div><h2>'+(r.count?'Nice work.':'No exercises completed')+'</h2>'+
      '<dl class="ba-summary"><div><dt>Duration</dt><dd>'+clock(run.end)+'</dd></div><div><dt>Exercises completed</dt><dd>'+r.count+'</dd></div><div><dt>Total reps</dt><dd>'+r.reps+'</dd></div><div><dt>Rounds completed</dt><dd>'+r.rounds+' / '+run.rounds+'</dd></div></dl>'+
      '<p>Muscles targeted: '+(r.groups.join(', ')||'None')+'</p>'+
      (r.count?'<label class="ba-effort">How did it feel?<select id="baEffort">'+choices(['About right','Easy','Hard'],['right','easy','hard'],'right')+'</select></label>':'')+
      button('baFinish',r.count?'Save workout':'Close',true);
    listen('baFinish',()=>{if(r.count)saveRun(r);close();});
  }
  function summary(){
    const count=run.done.length;
    const rounds=Array.from({length:run.rounds},(_,i)=>i+1).filter(n=>run.done.filter(s=>s.round===n).length===run.slots.filter(s=>s.round===n).length).length;
    return {count,rounds,reps:run.done.reduce((n,e)=>n+e.totalReps,0),groups:[...new Set(run.done.flatMap(e=>e.groups))]};
  }
  function saveRun(r){
    if(run.saved)return;
    const record={ts:Date.now(),workout:'bodyweight',durationSecs:Math.round(run.end/1000),
      exercises:run.done.map(s=>({id:s.id,name:s.name,done:true,reps:s.totalReps,holdSecs:s.seconds,round:s.round})),
      totalReps:r.reps,rounds:r.rounds,muscles:r.groups,effort:$('baEffort').value,
      options:run.o,progression:run.level,skipped:run.slots.length-r.count};
    S.workouts.push(record);S.totalWorkouts++;S.streak++;
    try{save();run.saved=true;}catch{
      S.workouts.pop();S.totalWorkouts--;S.streak--;window.alert('Workout could not be saved. Please free some browser storage and try again.');return;
    }
    persist();init();renderHistory();
  }
  function render(){
    dialog.scrollTop=0;
    const s=run.slots[run.i], resting=run.phase==='rest', ex=byId[(resting?run.slots[run.i+1]:s).id];
    const remain=run.deadline?(run.paused||Date.now()):0;
    const target=s.seconds?(s.seconds/(byId[s.id].sides?2:1))+' sec'+(byId[s.id].sides?' per side':''):s.reps+' reps'+(byId[s.id].sides?' per side':'');
    dialog.innerHTML='<div class="ba-head"><span id="baProgressText">ROUND '+s.round+' / '+run.rounds+' · '+(run.i+(resting?1:0))+' / '+run.slots.length+' COMPLETE OR SKIPPED</span>'+
      button('baEnd','End')+'</div><progress max="'+run.slots.length+'" value="'+(run.i+(resting?1:0))+'" aria-label="Workout progress"></progress>'+
      '<p id="baElapsed">Elapsed '+clock((run.paused||Date.now())-run.start-run.pausedTotal)+'</p><h2>'+(resting?'Rest':ex.name)+'</h2>'+
      (resting?'<p>Up next: <strong>'+ex.name+'</strong></p>':picture(ex)+'<p class="ba-target">'+target+'</p><p>'+ex.cue+(run.level>=3&&!s.seconds?' Take 3 seconds on the lowering or return.':'')+'</p>')+
      (run.deadline?'<div class="ba-ring" aria-label="'+(resting?'Rest time remaining':'Hold time remaining')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" class="ba-ring-bg"/><circle cx="50" cy="50" r="43" pathLength="100" class="ba-ring-fill" id="baRing"/></svg><strong id="baTime">'+timeLabel(Math.ceil((run.deadline-remain)/1000))+'</strong></div>':'')+
      '<p id="baSide" class="ba-side"></p>'+
      (!resting&&!s.seconds?button('baDone','Complete reps',true):'')+
      '<div class="ba-controls">'+button('baPause',run.paused?'Resume':'Pause')+button('baSkip',resting?'Skip rest':'Skip exercise')+
      (resting?button('baMore','+15 sec rest'):(!run.paused?button('baSwap','Substitute'):''))+'</div><p class="ba-muted" id="baStatus" aria-live="polite">'+(run.paused?'Paused':'')+'</p><div id="baAlternatives"></div>';
    listen('baEnd',()=>{if(confirm(run.done.length?'End and review completed exercises?':'End this workout?')){if(run.paused){run.pausedTotal+=Date.now()-run.paused;run.paused=0;}finish(Date.now());}});
    listen('baPause',togglePause);
    listen('baSkip',()=>{if(run.paused)return;tick();if(run.over || run.slots[run.i]!==s || (run.phase==='rest')!==resting)return;if(resting)advance(Date.now());else resolve(false,Date.now());});
    $('baSkip').disabled=!!run.paused;
    if($('baDone')){ $('baDone').disabled=!!run.paused;listen('baDone',()=>{if(!run.paused && run.slots[run.i]===s && run.phase==='active')resolve(true,Date.now());}); }
    if($('baMore')){ $('baMore').disabled=!!run.paused;listen('baMore',()=>{
      if(run.paused)return;tick();if(run.phase!=='rest'||run.slots[run.i]!==s||run.over)return;
      run.deadline+=15000;run.span+=15000;persist();paint(Date.now());$('baStatus').textContent='Added 15 seconds of rest.';
    });}
    if($('baSwap'))listen('baSwap',()=>substitute(s));
  }
  function substitute(s){
    const ex=byId[s.id], options=eligible(run.o,ex.group).filter(e=>e.id!==s.id);
    if(!options.length){$('baStatus').textContent='No similar move fits these settings.';return;}
    const box=$('baAlternatives');
    if(box.childElementCount){box.replaceChildren();return;}
    box.innerHTML='<p>Replace this exercise:</p>'+options.map(e=>button('baSub-'+e.id,e.name)).join('');
    for(const e of options)listen('baSub-'+e.id,()=>{
      tick();if(run.over||run.phase!=='active'||run.slots[run.i]!==s)return;
      const secs = e.timed ? Math.max(10,Math.floor(s.estimate/(e.sides?2:1))*(e.sides?2:1)) : 0;
      s.reps=e.timed?0:Math.max(2,Math.floor(s.estimate/(run.pace*(e.sides?2:1))));
      s.seconds=secs;s.id=e.id;begin(Date.now());
    });
  }
  function togglePause(){
    if(run.paused){
      const delta=Date.now()-run.paused;run.pausedTotal+=delta;
      if(run.deadline)run.deadline+=delta;
      run.paused=0;unlockAudio();acquireWake();
    }else{
      tick();if(run.over)return;
      run.paused=Date.now();releaseWake();
    }
    persist();render();paint(Date.now());
  }
  function paint(now){
    if(!run||run.over)return;
    const t=run.paused||now;
    if($('baElapsed'))$('baElapsed').textContent='Elapsed '+clock(t-run.start-run.pausedTotal);
    if(!run.deadline||!$('baTime'))return;
    const remain=Math.max(0,run.deadline-t);
    const s=run.slots[run.i];
    const side=run.phase==='active'&&byId[s.id].sides;
    const split=side&&remain>run.span/2;
    const displayRemain=split?remain-run.span/2:remain;
    $('baTime').textContent=timeLabel(Math.ceil(displayRemain/1000));
    $('baRing').style.strokeDashoffset=String(100-(remain/run.span)*100);
    $('baSide').textContent=side?(split?'Side 1':'Switch sides · Side 2'):'';
    if(!run.paused && displayRemain>0 && displayRemain<=3000)alertTick(Math.ceil(displayRemain/1000),(split?'first':'second')+run.phase);
  }
  function tick(){
    if(!run||run.over||run.paused||document.hidden)return;
    const now=Date.now();
    // Absolute deadlines catch up after OS backgrounding without counting pauses.
    while(!run.over&&run.deadline&&run.deadline<=now){
      const at=run.deadline,phase=run.phase;
      if(now-at<500)alertTick(0,phase);
      if(phase==='rest')advance(now);else resolve(true,at);
    }
    paint(now);
  }
  function close(){
    if(run?.over && run.done.length && !run.saved)return;
    clearInterval(loop);releaseWake();run=null;persist();dialog.close();launcher?.focus();
  }
  function renderHistory(){
    const all=history();
    const card=$('baHistory');
    if(!card)return;
    if(!all.length){card.hidden=true;return;}
    card.hidden=false;
    const month=new Date();month.setDate(1);month.setHours(0,0,0,0);
    const recent=all.filter(w=>w.ts>=+month);
    card.innerHTML='<div class="section-label">Bodyweight history</div><p>'+recent.length+' this month · '+recent.reduce((n,w)=>n+w.totalReps,0)+' reps · '+Math.round(recent.reduce((n,w)=>n+w.durationSecs,0)/60)+' min</p>'+
      all.slice(-8).reverse().map(w=>'<div class="ba-history-row"><strong>'+(w.options.preset==='office-circuit'?'Original Office Circuit':(Object.hasOwn(focusName,w.options.focus)?focusName[w.options.focus]:'Full Body')+' · '+(environments.includes(w.options.environment)?w.options.environment:'Other'))+'</strong><span>'+new Date(w.ts).toLocaleDateString()+' · '+clock(w.durationSecs*1000)+' · '+w.totalReps+' reps · '+w.rounds+' rounds</span></div>').join('');
  }
  document.querySelectorAll('[data-bodyweight]').forEach(b=>b.addEventListener('click',open));
  $('baDialog').addEventListener('pointerdown',()=>{if(run&&!run.over&&audio?.state!=='running')unlockAudio();});
  $('baDialog').addEventListener('cancel',event=>{event.preventDefault();if(!run)close();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();acquireWake();}});
  window.addEventListener('pageshow',()=>{tick();acquireWake();});
  renderHistory();
  try{
    const saved=JSON.parse(sessionStorage.getItem(sessionKey)||'null');
    if(saved && !saved.saved && Date.now()-saved.start<8*3600000){
      run=saved;open();
    }
  }catch{}
})();
