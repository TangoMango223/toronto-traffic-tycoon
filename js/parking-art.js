'use strict';

// Keep the aisle in Streets' central safe area. Gauges and signs use the
// higher resolution display so they stay legible on a portrait phone.
const ParkingArt = (() => {
  function draw({ g, t, edge, bottom, car }) {
    const snow = t.snow || g.look?.id === 'lake';
    const { box, panel, line, oval, letters } = g;
    const { ink, white, mint, gold } = g.palette;
    const l = t.current, pitch = t.narrow ? 29 : 32;
    const blink = Math.floor(t.age * 6) % 2;
    const asphalt = snow ? '#8490ab' : g.look?.road[0] || '#413954';
    box(-edge, -bottom, edge * 2, bottom * 2, asphalt);
    for (let j = -Math.ceil(bottom / 150); j <= Math.ceil(bottom / 150); j++) {
      const cy = j * 150;
      box(-edge, cy - 22, edge * 2, 44, snow ? '#626480' : g.look?.id === 'night' ? '#35385d' : '#554c68');
      for (let x = -edge; x < edge; x += 15) box(x, cy, 7, 1, '#dfb39a');
      for (const row of [-1, 1]) {
        const y = cy + row * 46;
        box(-edge, y + row * 23 - 2, edge * 2, 5, ink);
        for (let x = -edge; x < edge; x += 16) box(x, y + row * 23 - 2, 9, 4, snow ? white : gold);
        const count = Math.ceil(edge / pitch);
        for (let i = -count; i <= count; i++) {
          const x = i * pitch;
          box(x - pitch / 2, y - 21, 2, 42, snow ? '#b9d3ed' : '#c4a6ae');
          if (snow) {
            box(x - pitch / 2 - 2, y - 12, 6, 15, '#e4f5ff');
            box(x - pitch / 2, y + 13, 12, 8, '#d2e6f7');
          }
          const here = b => !j && b && b.row === row && b.column === i;
          const b = l.bays.find(here);
          if (b) {
            if (t.age < b.opens) {
              car(x, y - row * 9 * t.age / b.opens, 4, row);
              for (const offset of [-9, 5]) box(x + offset, y - row * 15, 5, 4, white);
              for (let k = 0; k < 5; k++) box(x - k, y - row * (29 + blink - k), 1 + 2*k, 1, gold);
            } else if (b.claim && t.age >= b.claim && t.target !== b) {
              car(x, y, 1, row);
              letters('!', x, y - 4, 1.2, ink);
            } else {
              const color = b.gold ? gold : mint;
              if (snow) panel(x - 15, y - 21, 30, 42, ink);
              panel(x - 14, y - 20, 28, 40, b.gold ? '#925414' : '#176758', color);
              if (b.gold) {
                box(x - 10, y + row * 21 - 6, 20, 12, '#ffc844');
                letters('+40', x, y + 9, 1, white);
              }
              letters('P', x, y - 7, 2, white, 0, .3);
              if (b.tight) letters('> <', x, y - 17, 1, gold);
              if (b.claim && t.target !== b) {
                for (let n = 0; n < 48 * (1 - t.age / b.claim); n++) {
                  const a = n * Math.PI / 24;
                  box(x + 11*Math.sin(a) - 1, y - 11*Math.cos(a) - 1, 2, 2, gold);
                }
                if (l.driver !== 'BMW' && blink) letters(i < 0 ? '<' : '>', x, y + 11, 1, gold);
              }
              if (!b.gold) {
                // The posts line up with the nose of the car at each band edge.
                for (const depth of b.band) {
                  const post = row * (17 + depth * 42);
                  for (const side of [-1,1]) {
                    if (snow) box(x + side*13 - 3, post - 2, 6, 5, ink);
                    box(x + side*13 - 2, post - 1, 4, 3, white);
                  }
                }
              }
            }
          } else if (here(l.fake)) {
            for (let n = -14; n <= 8; n += 6) line(x-11,y+n+5,x+10,y+n,'#9d7880',2);
            panel(x - 9, y - 11, 18, 22, ink);
            letters('X', x, y - 7, 2, '#ff9064', 0, .4);
          } else {
            const hog = !j && l.bays.find(v => v.tight && v.row === row &&
              v.column - Math.sign(v.column) === i);
            const grandma = !j && l.driver === 'GRANDMA' && i === 0 && row === -1;
            const over = hog ? Math.sign(hog.column)*6 : 0;
            car(x + over, y + (grandma ? t.age * 3 : 0), hog ? 2 : 1 + Math.abs(i*7 + row + 42 + j*3) % 5, row);
            if (hog) panel(x+over-9,y-4,18,16,'#215875',ink);
            if (grandma) {
              panel(x-12,y+9,24,11,ink);
              letters('2KM',x,y+11,1,white);
            }
          }
        }
      }
    }
    for (const side of [-1,1]) {
      const x = side * (3.5*pitch + 13);
      box(x-10,-68,20,136,ink);
      box(x-8,-66,16,132,t.paint);
      for (const y of [-49,0,46]) {
        if (t.venue === 'YORKDALE' || t.venue === 'VAUGHAN MILLS') {
          oval(x,y,12,13,ink);
          oval(x,y-2,11,11,g.look.trees[0]);
          oval(x-3,y-5,6,6,snow ? white : g.look.trees[1]);
        } else {
          panel(x-9,y-13,18,26,t.paint);
          letters(['PM','C','I','YYZ','P'][['PACIFIC MALL','COSTCO','IKEA NORTH YORK',
            'PEARSON GARAGE','DOWNTOWN GREEN P'].indexOf(t.venue)],x,y-3,.85,white);
        }
      }
    }
    if (l.driver === 'HAZARDS' && t.age < .55) {
      const x = Math.sign(l.bays[0].column) * pitch;
      car(x,0,4,1);
      for (const dx of [-10,6]) box(x+dx,-16,5,4,blink ? gold : '#fc7627');
    }
    const c = l.crossing;
    if (c && t.age < c.end) {
      const x = c.edge*pitch;
      const closed = t.age >= c.start;
      const progress = Math.max(0, (t.age - c.start) / (c.end - c.start));
      for (let y = -21; y <= 20; y += 6) box(x-3,y,7,3,closed ? '#ff845c' : gold);
      if (!closed) {
        for (let k = 0; k < 5; k++) box(x-k, (6-k)*c.dir, 1+2*k, 1, ink);
      }
      const y = (progress * 41 - 20) * c.dir;
      if (c.kind === 'CART') {
        panel(x-8,y-6,16,11,ink,white,1);
        for (let k=-5;k<=5;k+=5) box(x+k,y-5,1,9,white);
        box(x-7,y-1,14,1,white);
        box(x-10,y-9,7,3,gold);
        for (const dx of [-5,5]) oval(x+dx,y+6,2,2,ink);
      } else {
        for (const dy of [-10,0,10]) {
          for (const dx of [-2,2]) box(x+dx,dy+dx,2,3,ink);
        }
        const goose = (gx,gy,size) => {
          oval(gx,gy,size+1,size,white);
          box(gx+1,gy-7,3,8,ink);
          box(gx+2,gy-8,4,4,ink);
          box(gx+5,gy-6,3,2,gold);
        };
        goose(x, y, 4);
        if (progress > .3) goose(x-2,y-10*c.dir,2);
        if (progress > .58) goose(x+1,y-17*c.dir,2);
      }
    }
    const x = t.column*pitch;
    const depth = Math.min(50,t.depth*42);
    const settle = t.parked ? Math.min(1, (.4 - t.wait)*6) : 0;
    const y = t.row * (depth + (46-depth)*settle);
    car(x,y,0,t.row || -1);
    line(x-5,y+2,x,y-3,white,2);
    line(x,y-3,x+5,y+2,white,2);
    if (t.damage) {
      for (let k=0;k<8;k++) {
        const a=k*Math.PI/4;
        line(x+12*Math.cos(a),y+13*Math.sin(a),x+19*Math.cos(a),y+21*Math.sin(a),gold,2);
      }
    }
  }

  function hud(g, game, input, view, corners, pads, actionButton) {
    const { width:w, height:h, center:x } = view;
    const { panel, box, letters } = g;
    const { ink, white, gold, mint } = g.palette;
    const orange = '#ff9b78';
    const s = game.state, t = s.task;
    const snow = t.snow || g.look?.id === 'lake';
    const y = Math.round(h*.52);
    const scale = Math.min(w/243,h/270);
    const top = y - 70*scale, bottom = y + 70*scale;
    const span = Math.min(w-12,354);
    function label(str, cy, size=1.3, color=white, cx=x, limit=span-12) {
      const u = Math.min(size,limit/(6*str.length));
      letters(str,cx,cy-3.5*u,u,color,0,u*.17);
    }
    function card(height) {
      box(0,0,w,h,'#140d29ab');
      panel(x-span/2,y-height/2,span,height,ink,gold,2);
    }
    function meter(cy, band, depth, snow=false) {
      const wide = Math.min(275,span-30);
      const at = value => x-wide/2+wide*value/1.2;
      const a=at(band[0]), b=at(band[1]);
      panel(at(0)-4,cy-9,wide+8,18,ink);
      box(at(0),cy-5,wide,10,'#504566');
      box(a,cy-5,b-a,10,'#1b745e');
      for (let i=a;i<b-5;i+=5) g.line(i,cy+4,i+4,cy-5,mint,1.5);
      if (snow) box(a,cy+2,b-a,3,'#bbdbf9');
      for (const pos of [a,b]) box(pos-1,cy-7,2,14,white);
      const mid=(a+b)/2;
      panel(mid-6,cy-6,12,12,ink);
      ['00100','11111','01110','01010'].forEach((row,j)=>{
        for(let i=0;i<5;i++) if(row[i]==='1') box(mid+(i-2)*1.6,cy-3+j*1.6,1.6,1.6,gold);
      });
      const cursor=at(Math.min(1.2,depth));
      box(cursor-1.5,cy-9,3,18,gold);
      for(let i=0;i<5;i++) box(cursor-4+i,cy-12+i,9-2*i,1,gold);
    }
    if (s.phase === 'recall') {
      const m = s.parkingMemory;
      if (m.done) {
        card(74);
        label(m.choices[m.answer],y-13,1.85,gold);
        label(m.correct ? 'YOU TOOK A PHOTO! +50' : 'LEVEL 4 FOREVER! +4 MIN',
          y+12,1.35,m.correct?mint:orange);
      } else {
        card(166);
        label('WHERE DID YOU PARK?',y-61,1.8,gold);
        const controls = [['ArrowLeft','LEFT'],['ArrowUp','UP'],['ArrowRight','RIGHT']];
        m.choices.forEach((place,i)=>{
          const [key, direction] = controls[i];
          const caption = input.touch ? place : direction+' / '+place;
          actionButton('recall-'+caption,caption,x,y-43+i*36,Math.min(216,span-22),31,()=>game.press(key));
        });
        label(s.phaseTime.toFixed(1)+'S',y+68,1.2,mint);
      }
      corners();
      return;
    }
    const l=t.current;
    if (s.phase==='ready') {
      const time = t.lots[1].time;
      card(time ? 150 : 132);
      label(t.crowd+' / '+t.venue,y-51,1.45,gold);
      label(t.rule,y-34,1.15,mint);
      label('PARK TWICE',y-10,2.2);
      label('< > TO MOVE / HOLD UP OR DOWN AT P',y+11,1.25);
      label('RELEASE IN STRIPES',y+28,1.3,gold);
      meter(y+47,t.standard,.8);
      if (time) label('LOT 2 / '+time+' / NO PERMIT',y+64,1.05);
    } else if (s.phase==='result') {
      const result=s.results.at(-1);
      const offset = s.parkingMemory ? -17 : 0;
      card(s.parkingMemory ? 102 : 70);
      label((result.passed?'PARKED!':'STILL CIRCLING!')+'  '+s.hits+'/3',
        y+offset-12,1.8,result.passed?mint:orange);
      label(snow?'LINES ARE A SUGGESTION IN FEBRUARY.':s.hits===3?'FOUND PARKING BEFORE THE MALL OPENED.':
        '+'+result.points+' BONUS',y+offset+10,1.1);
      if(s.parkingMemory && s.phaseTime>game.resultSeconds-1) {
        label('REMEMBER '+t.places[s.parkingMemory.answer],y+26,1.6,gold);
      }
    } else {
      const fare = t.venue==='PEARSON GARAGE' ? '  $'+(s.wallet.parking/100+Math.floor(t.seconds+1e-6)) : '';
      panel(6,6,w-60,21,ink);
      label(t.venue+fare,15,1.25,white,(w-116)/2+4,w-134);
      label(s.hits>=2?'PASS '+s.hits+'/3':'GOAL '+s.hits+'/2',15,1.1,s.hits>=2?mint:gold,w-85,56);
      box(9,22,(w-66)*s.remaining/13,2,mint);
      const focus = t.target || l.bays.find(b=>b.column===t.column);
      const rival = l.bays[0];
      const taken = rival.claim && t.age>=rival.claim && t.target!==rival;
      const c = l.crossing;
      const cue = [];
      if (rival.claim && !t.key) cue.push(taken?'TAKEN':l.driver+' '+(rival.claim-t.age).toFixed(1)+'S');
      if (c && t.age<c.end) cue.push(c.kind+(t.age<c.start?' IN ':' WAIT ')+
        ((t.age<c.start?c.start:c.end)-t.age).toFixed(1));
      const suv=l.bays.find(b=>b.opens>t.age);
      if (suv) cue.push('SUV '+(suv.opens-t.age).toFixed(1)+'S');
      const title='LOT '+(t.lot+1)+'/3   '+Math.max(0,l.limit-t.age).toFixed(1)+'S';
      const head=Math.max(30,top-51);
      panel(x-span/2,head,span,top-head,ink);
      label(title+(l.time?'  '+l.time:''),head+8,1.22,gold);
      if (l.time && !t.key && !t.wait) {
        box(x-1,head+15,2,top-head-18,white);
        for (const b of l.bays) {
          const left=b.column<0, cx=x+(left?-1:1)*span/4;
          label((left?'< ':'')+'NO PARKING'+(left?'':' >'),head+21,1.26,orange,cx,span/2-12);
          label(b.sign+' / 2H MAX',head+32,1.12,white,cx,span/2-12);
        }
      } else {
        const hint=t.wait?t.message:t.rearm?'HOLD '+(t.row===1?'DOWN':'UP')+' AGAIN':
          t.key?'RELEASE IN STRIPES':cue.join(' / ') || (l.fake?'AVOID THE X':'FIND THE P');
        label(hint,(head+top)/2+7,1.5,t.wait&&!t.parked?orange:mint);
      }
      const foot = input.touch ? h-Math.min(h*.092,34)-5 : h-5;
      panel(x-span/2,bottom,span,Math.min(58,foot-bottom),ink);
      const line = t.wait ? t.parked ? 'SPACE SECURED' : t.damage ? 'REPAIR -$25' : 'MISSED / +2 MIN' :
        t.rearm ? 'HOLD AGAIN' : t.key ?
        (t.depth>t.target.band[1]?'TOO FAR!':t.depth>=t.target.band[0]?'RELEASE!':'STOP AT THE STAR') :
        focus?.gold?'GOLD P / DRIVE THROUGH':focus?.tight?'TIGHT! STOP EARLY':'HOLD UP OR DOWN AT P';
      if (foot-bottom >= 35) label(line,bottom+8,1.2,t.wait&&!t.parked?orange:gold);
      if (!focus?.gold) meter(bottom+Math.min(30,foot-bottom-10),focus?.band || t.standard,t.depth,snow);
      if (foot-bottom>=55) label('COFFEE '+s.coffee+'%   '+s.score+' PTS   '+Wallet.money(s.wallet.cash),bottom+48,1);
      if (input.touch) pads();
    }
    corners();
  }
  return {draw,hud};
})();
