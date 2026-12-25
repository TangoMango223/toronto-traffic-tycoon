const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const scripts = [...read('toronto-traffic-tycoon.html').matchAll(/<script defer src="([^"]+)"/g)]
  .map(m => m[1]).filter(file => file !== 'js/main.js');
const { Parking, ParkingArt, Course, createGame } = vm.runInNewContext(
  scripts.map(read).join('\n') + '\n;({Parking,ParkingArt,Course,createGame})',
);
// Exercise the real playlist seed and wallet, with Parking moved to the front
// in this isolated test context. No test-only flags in the browser.
const build = Course.build;
Course.build = seed => build(seed).sort((a,b) => Number(b.event===Parking)-Number(a.event===Parking));
function run(seed=500000) {
  const held = new Set();
  const game = createGame({down: key => held.has(key), reset: () => held.clear()});
  game.start(seed);
  const s=game.state;
  game.advance(game.readySeconds);
  const press = key => {held.add(key); game.press(key)};
  const release = key => {held.delete(key); game.release(key)};
  const tap = key => {press(key); release(key)};
  return {game,s,t:s.task,press,release,tap,held};
}

const enter = b => b.row === 1 ? 'ArrowDown' : 'ArrowUp';
const move = dx => dx > 0 ? 'ArrowRight' : 'ArrowLeft';
function playLot(sim, strategy, hz) {
  const {game,t,s,press,tap,release} = sim;
  const l=t.current;
  const [rival,backup]=l.bays;
  const late = strategy==='late';
  const goal = strategy==='race' ? rival : strategy==='legal' ? l.bays.find(b=>!b.illegal) : backup;
  let next = .35;
  const dt=1/hz;
  const context = () => JSON.stringify({code:s.seed,strategy,hz,l,age:t.age,msg:t.message});
  for(let i=0;i<6*hz;i++) {
    if (t.wait) break;
    if (t.key) {
      if (t.depth >= (goal.band[0]+goal.band[1])/2-1e-7) release(t.key);
    } else if (t.age+1e-7 >= next) {
      const dest=late && t.age<rival.claim+.35 ? rival : goal;
      const dx=Math.sign(dest.column-t.column);
      const c=l.crossing;
      if (dx) {
        if (!(c && t.column+dx/2===c.edge && t.age<c.end)) {
          tap(move(dx));
          next=t.age+.15;
        }
      } else if (dest===goal && t.age>=goal.opens) {
        press(enter(goal));
      }
    }
    if (!t.wait) game.advance(dt);
  }
  assert.ok(t.parked && t.target===goal && t.age<=l.limit-.25,context());
  if (late) assert.ok(t.age>rival.claim+.35);
}
test('1,000 codes reproduce legal parks, the race and both fallback routes at 30/60/120 Hz',()=>{
  const levels=[0,0,0], venues=new Set(), obstacles=new Set(), drivers=new Set();
  const longCrossings = new Set();
  let signs=0,gold=0,lost=0;
  let daily = 260100;
  for(let i=0;i<1000;i++) {
    // Keep 500 Daily parking samples even when a third highway replaces Parking.
    if (i < 500) while (!build(daily).some(r => r.event === Parking)) daily++;
    const code = i < 500 ? daily++ : 500000 + i;
    const sim=run(code), {t,s,game}=sim;
    const layout=JSON.stringify(t);
    const replay=run(code);
    assert.equal(JSON.stringify(replay.t),layout);
    venues.add(t.venue);
    levels[t.tier]++;
    if (t.lost) lost++;
    const [first,second,last]=t.lots;
    const radii = new Set(t.lots.map(l => l.radius));
    assert.deepEqual(radii, new Set(t.venue==='VAUGHAN MILLS' ? [3,4] : [2,3,4]));
    assert.ok(Math.abs(last.bays[0].column-last.bays[1].column)<=6);
    if (!second.time) assert.notEqual(second.bays[0].column, first.bays[0].column);
    for (const lot of [second,last]) {
      const bay = lot.bays.at(-1);
      if (lot.crossing && Math.abs(bay.column)===3) {
        longCrossings.add(lot.crossing.edge * Math.sign(bay.column));
      }
    }
    if(second.time){
      signs++;
      assert.equal(second.bays.filter(b=>!b.illegal).length,1);
      for (const b of second.bays) assert.equal(b.illegal,second.time.endsWith('AM')===b.sign.endsWith('AM'));
    }
    if(last.bays[1].gold) gold++;
    assert.ok(!last.bays[0].gold);
    drivers.add(last.driver);
    const kinds=new Set(t.lots.flatMap(l=>l.obstacles));
    assert.ok(kinds.size>=3);
    kinds.forEach(k=>obstacles.add(k));
    assert.equal(first.obstacles.length,1);
    assert.equal(last.obstacles.length,2+t.tier);
    assert.ok(last.bays[0].column*last.bays[1].column<0);
    if(t.venue==='COSTCO') assert.ok(t.lots.every(l=>l.crossing?.kind==='CART'));
    if(t.venue==='IKEA NORTH YORK') assert.equal(Math.sign(second.bays[0].column),second.fake.column);
    if(t.venue==='VAUGHAN MILLS') assert.ok(t.lots.every(l=>l.bays.every(b=>Math.abs(b.column)===3)));
    if(t.venue==='DOWNTOWN GREEN P') assert.ok(second.time);
    for (const l of t.lots) {
      assert.ok(l.bays.every(b=>Math.abs(b.column)>=2 && Math.abs(b.column)<=l.radius));
      const c=l.crossing;
      if (c) {
        const approach=c.edge * Math.sign(l.bays.at(-1).column);
        assert.ok(approach>0 && approach<Math.abs(l.bays.at(-1).column));
        if (c.kind==='GATE') {
          assert.equal(c.start,0);
          assert.ok(c.end>=1 && c.end<=1.6);
        } else assert.ok(c.start>=.65);
      }
      if (l.fake) assert.ok(!l.bays.some(b=>b.tight && b.row===l.fake.row &&
        b.column-Math.sign(b.column)===l.fake.column));
    }
    // Rushing the opening at full repeat speed must miss.
    replay.game.advance(.35);
    const a=first.bays[0];
    replay.press(move(a.column));
    while (!replay.t.wait && replay.t.column!==a.column && replay.t.age<1) replay.game.advance(.01);
    if (!replay.t.wait) replay.press(enter(a));
    assert.equal(replay.s.misses,1);
    for(const hz of [30,60,120]){
      const driver=hz===30?sim:run(code);
      for (const strategy of ['legal','legal','race']){
        playLot(driver,strategy,hz);
        for (let j=0;j<hz*.4;j++) driver.game.advance(1/hz);
      }
      assert.equal(driver.s.hits,3);
      assert.equal(driver.s.results[0].passed,true);
      for (const strategy of ['direct','late']) {
        const alt=run(code);
        Parking.begin(alt.t,2);
        playLot(alt,strategy,hz);
        if (alt.t.target.gold) assert.equal(alt.s.score,140);
      }
    }
    assert.equal(s.wallet.lines.filter(line=>line.includes('CART RETURN')).length,1);
    game.retry();
    assert.equal(JSON.stringify(game.state.task),layout);
  }
  assert.deepEqual(longCrossings,new Set([1.5,2.5]));
  assert.equal(venues.size,7);
  assert.equal(drivers.size,3);
  assert.deepEqual(obstacles,new Set(['GATE','CART','GEESE','RACCOON','SUV','SIGNS','RIVAL','HOG','X']));
  levels.forEach((n,i)=>assert.ok(Math.abs(n-[250,500,250][i])<=50));
  assert.ok(signs>150 && signs<250 && gold>80 && gold<170 && lost>60 && lost<140);
});

test('both ends of each aisle stop movement at the visible wall',()=>{
  const {t,tap}=run();
  for (let i=0;i<3;i++) {
    Parking.begin(t,i);
    t.age=2.2;
    for (const dx of [-1,1]) {
      for (let n=0;n<10;n++) tap(move(dx));
      assert.equal(t.column,dx*t.current.radius);
      tap(move(-dx));
      assert.equal(t.column,dx*(t.current.radius-1));
    }
  }
});

test('the guide leads to a real park and reroutes after a lost race across 1,000 codes',()=>{
  for (let code=500000;code<501000;code++) {
    const {game,t,tap,press,release}=run(code);
    for (let i=0;i<3;i++) {
      const l=t.current;
      if (i===2) {
        const rival=l.bays[0];
        t.column=rival.column;
        game.advance(rival.claim+.35);
      } else game.advance(.35);
      for (let step=0;step<32 && !t.wait;step++) {
        const cue=ParkingArt.guide(t);
        if (cue.choice) {
          // Players read the signs. The guidance must leave both choices open.
          assert.ok(l.time);
          assert.equal(cue.dx,undefined);
          tap(move(l.bays.find(b=>!b.illegal).column));
        } else if (cue.dy) {
          const key=cue.dy<0?'ArrowUp':'ArrowDown';
          assert.equal(cue.focus.row,cue.dy);
          assert.ok(cue.text.startsWith((cue.focus.gold?'TAP ':'HOLD ')+key.slice(5).toUpperCase()));
          press(key);
          if (!t.wait) {
            game.advance(.75);
            assert.equal(Parking.stopZone(t),'inside');
            release(key);
          }
        } else if (!cue.pause) {
          assert.equal(Math.abs(cue.dx),1);
          assert.ok(cue.text.startsWith(cue.dx<0?'TAP LEFT':'TAP RIGHT'));
          tap(move(cue.dx));
        }
        if (!t.wait) game.advance(.15);
      }
      assert.ok(t.parked && !t.target.illegal,JSON.stringify({code,i,message:t.message}));
      if (i===2) assert.equal(t.target,l.bays[1]);
      game.advance(.4);
    }
  }
});

test('pavement arrows stop before the gate and the returning raccoon',()=>{
  const {t}=run(500009);
  for (const [i,kind] of ['GATE','RACCOON'].entries()) {
    Parking.begin(t,i);
    const {crossing:c,bays:[bay]}=t.current;
    assert.equal(c.kind,kind);
    const route=ParkingArt.guide(t);
    assert.equal(route.steps,Math.abs(c.edge)-.5);
    t.column=route.dx*route.steps;
    for (const age of [0,c.start,c.end-.01]) {
      t.age=age;
      const cue=ParkingArt.guide(t);
      assert.ok(cue.pause && cue.text.includes(kind));
    }
    t.age=c.end;
    assert.equal(ParkingArt.guide(t).steps,Math.abs(bay.column-t.column));
  }
});

test('guidance observes crossing edges, overshoots, the SUV and the exact rival deadline',()=>{
  const {t}=run();
  const cue=()=>ParkingArt.guide(t);
  const c=t.current.crossing;
  assert.match(cue().text,/LEFT X2 .*WAIT/);
  t.column=-2;
  for (const age of [0,c.start,c.end-.001]) {
    t.age=age;
    assert.ok(cue().pause);
  }
  t.age=c.end;
  assert.equal(cue().dx,-1);
  const bay=t.current.bays[0];
  bay.column=-2;
  t.column=-3;
  assert.equal(cue().dx,1);
  t.column=-2;
  bay.opens=t.age+.1;
  assert.ok(cue().pause);
  t.age=bay.opens;
  assert.equal(cue().dy,1);
  Parking.begin(t,2);
  const [rival,backup]=t.current.bays;
  t.current.driver='HAZARDS';
  assert.equal(cue().dx,Math.sign(backup.column));
  t.age=.55;
  assert.ok(cue().choice);
  for (const {dx,steps} of cue().routes) {
    assert.ok(t.current.bays.some(b=>dx*steps===b.column));
  }
  t.column=rival.column;
  t.age=rival.claim-.001;
  assert.equal(cue().focus,rival);
  t.age=rival.claim;
  assert.equal(cue().dx,Math.sign(backup.column));
});

test('both posts are inclusive, quick taps fail and pause resumes without a phantom release',()=>{
  for (const depth of [0,.699,.70,.80,.90,.901,1.2]) {
    const {t,game,s,press,release}=run();
    const b=t.current.bays[0],key=enter(b);
    t.column=b.column;
    b.band=[.70,.90];
    b.opens=0;
    press(key);
    game.advance(depth);
    release(key);
    release(key);
    assert.equal(s.hits,Number(depth>=.70 && depth<=.90));
    assert.equal(s.hits+s.misses,1);
    assert.equal(s.cost,depth===1.2?25:0);
  }
  for(const cancel of [false,true]){
    const {t,game,s,press,release}=run();
    const b=t.current.bays[0],key=enter(b);
    t.column=b.column;
    b.opens=0;
    press(key);
    game.advance(.45);
    if(cancel) game.release(key,true); else game.pause();
    assert.equal(s.mode,'pause');
    game.advance(1);
    game.pause();
    release(key);
    const before=s.remaining;
    game.advance(1);
    assert.equal(s.remaining,before);
    assert.equal(t.depth,.45);
    press(key);
    game.advance(.35);
    release(key);
    assert.equal(s.hits,1);
  }
});

test('crossing edges, reversing SUV, rival claim and timeout resolve once',()=>{
  for(const kind of ['CART','GEESE','RACCOON','GATE']){
    for (const age of [.69,.70,1.29,1.30]){
      const {t,tap,s}=run();
      t.current.crossing={edge:1.5,start:.7,end:1.3,kind};
      t.column=1;t.age=age;
      tap('ArrowRight');
      const blocked=age>=.70&&age<1.30;
      assert.equal(s.misses,Number(blocked));
      assert.equal(s.cost,blocked&&['CART','GATE'].includes(kind)?25:0);
      assert.equal(t.column,blocked?1:2);
    }
  }
  for (const type of ['opens','claim']){
    for (const age of [1.49,1.50,1.51]){
      const {t,s,game,press,release}=run();
      const b=t.current.bays[0],key=enter(b);
      b.opens=0;
      b[type]=1.5;
      t.age=age;t.column=b.column;
      press(key);
      if(!t.wait)game.advance(.8);
      release(key);
      const passed=type==='claim'?age<1.5:age>=1.5;
      assert.equal(s.hits,Number(passed));
      assert.equal(s.cost,passed?0:25);
    }
  }
  for (const extra of [0,.001]){
    const {t,s,game,press,release}=run();
    const b=t.current.bays[0],key=enter(b);
    t.age=t.current.limit-.8;
    t.column=b.column;
    press(key);
    game.advance(.8+extra);
    release(key);
    assert.equal(s.hits,Number(!extra));
  }
});

test('parking fees, credit, validation, lost ticket and Sign Hell post once',()=>{
  for(const mode of ['ordinary','validated','lost','broke']){
    const {s,t}=run();
    Object.assign(t,{lost:mode==='lost',venue:'PEARSON GARAGE',seconds:5.99});
    s.wallet.parking=500;
    s.wallet.cash=mode==='broke'||t.lost?0:4000;
    s.cost=mode==='validated'||t.lost?100:0;
    Parking.settle(s);
    assert.equal(s.wallet.cash,mode==='ordinary'?3000:mode==='validated'?4000:0);
    assert.equal(s.wallet.credit,t.lost?3500:0);
    assert.equal(s.minutes,mode==='broke'?34:25);
  }
  const {t,s,game,press,release}=run();
  Parking.begin(t,1);
  const b=t.current.bays.find(b=>b.illegal);
  t.column=b.column;
  press(enter(b));
  game.advance(.8);
  release(enter(b));
  press('ArrowDown');
  assert.equal(t.message,'NO PARKING 4-6 PM');
  assert.equal(t.ticketSign,b.sign);
  game.advance(.4);
  assert.equal(t.lot,2);
  assert.equal(t.ticketSign,b.sign);
  assert.equal(s.cost,30);
  assert.equal(s.hits,1);
  assert.equal(s.misses,0);
});

test('Sign Hell shows the restriction and ticket only for a completed illegal park', () => {
  const noop = () => {};
  for (const choice of ['legal', 'illegal', 'early']) {
    const { game, t, press, release } = run();
    Parking.begin(t, 1);
    const bay = t.current.bays.find(b => b.illegal === (choice !== 'legal'));
    t.column = bay.column;
    press(enter(bay));
    game.advance(choice === 'early' ? .1 : .8);
    release(enter(bay));
    function labels() {
      const lines = [];
      const g = { palette: {}, box: noop, panel: noop, line: noop, letters: text => lines.push(text) };
      ParkingArt.hud(g, game, {}, { width: 360, height: 270, center: 180 }, noop);
      return lines;
    }
    const feedback = labels();
    assert.equal(feedback.includes('PARKED / $30 TICKET'), choice === 'illegal');
    assert.equal(feedback.includes('SPACE SECURED'), choice === 'legal');
    assert.equal(feedback.includes('NO PARKING ' + bay.sign), choice === 'illegal');
    game.advance(.4);
    game.advance(t.current.limit);
    game.advance(.4);
    assert.equal(labels().includes('$30 TICKET / NO PARKING ' + bay.sign), choice === 'illegal');
  }
});

test('two parks pass, one fails, recall scores once and idle goes straight to the receipt',()=>{
  for (const wins of [0,1,2,3]){
    const sim=run(), {game,s,t}=sim;
    let elapsed=0;
    for(let i=0;i<3;i++){
      if(i<wins)playLot(sim,i===2?'race':'legal',60);
      while(s.phase==='active'&&t.lot===i&&elapsed<14){ game.advance(1/60);elapsed+=1/60; }
    }
    assert.ok(elapsed<=13.02);
    assert.equal(s.results[0].passed,wins>=2);
    assert.equal(s.hits,wins);
    assert.equal(s.misses,3-wins);
    assert.equal(s.coffee,100-5*(3-wins));
    s.stage=s.playlist.length-1;
    game.advance(2);
    if(!wins) {assert.equal(s.mode,'finish');continue;}
    assert.equal(s.phase,'recall');
    const {score,minutes,streak}=s;
    const key=['ArrowLeft','ArrowUp','ArrowRight'];
    if(wins===1) game.advance(3);
    else game.press(key[(s.parkingMemory.answer+(wins===2?1:0))%3]);
    game.press(key[s.parkingMemory.answer]);
    assert.equal(s.score-score,wins===3?50:0);
    assert.equal(s.minutes-minutes,wins===3?0:4);
    assert.equal(s.streak,streak);
    game.advance(1);
    assert.equal(s.mode,'finish');
    game.retry();
    assert.equal(s.parkingMemory,null);
  }
});

test('tap a location directly to answer the parking reminder once', () => {
  const noop = () => {};
  const graphics = { palette: {}, box: noop, panel: noop, letters: noop };
  const view = { width: 246, height: 523, center: 123 };
  for (const answer of [0, 1, 2]) {
    const { game, s, t } = run();
    s.phase = 'recall';
    s.phaseTime = 3;
    s.parkingMemory = { choices: t.places, answer };
    const choices = new Map();
    function render() {
      choices.clear();
      ParkingArt.hud(graphics, game, { touch: true }, view, noop, assert.fail,
        (id, name, x, y, w, h, select) => choices.set(name, select));
    }
    render();
    assert.deepEqual([...choices.keys()], [...t.places]);
    const select = choices.get(t.places[answer]);
    const score = s.score;
    select();
    select();
    assert.equal(s.score, score + 50);
    render();
    assert.equal(choices.size, 0);
  }
});
