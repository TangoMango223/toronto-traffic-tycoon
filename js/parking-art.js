'use strict';

// Keep the aisle in Streets' central safe area. Gauges and signs use the
// higher resolution display so they stay legible on a portrait phone.
const ParkingArt = (() => {
  function approach(t,bay) {
    const dx = Math.sign(bay.column - t.column);
    const c = t.current.crossing;
    const crossing = c && t.age < c.end && (c.edge-t.column)*dx > 0 && (bay.column-c.edge)*dx > 0;
    const steps = crossing ? Math.abs(c.edge-t.column)-.5 : Math.abs(bay.column-t.column);
    return {dx, steps, crossing};
  }

  // Use the same cue for the roof marker, aisle arrows and instruction strip.
  // Before a crossing, recommend the safe wait even if a quick player could beat it.
  function guide(t) {
    const l = t.current, c = l.crossing;
    const bays = l.bays.filter(b => !Parking.taken(t, b));
    const blocked = Parking.doubleParker(t);
    if (t.column === 0 && bays.length === 2) {
      if (blocked) return { dx: -blocked, steps: 1, text: (blocked < 0 ? 'TAP RIGHT' : 'TAP LEFT') + ' OR WAIT' };
      return { choice: true, routes: bays.map(b => approach(t,b)),
        text: l.time ? 'CHECK SIGNS / LEFT OR RIGHT' : 'LEFT OR RIGHT / PICK A SIDE' };
    }
    const bay = bays.find(b => Math.sign(b.column) === Math.sign(t.column)) || bays[0];
    const {dx, steps, crossing} = approach(t,bay);
    if (!dx) {
      if (bay.opens > t.age) return { pause: true, text: 'WAIT FOR SUV TO LEAVE' };
      const dir = bay.row < 0 ? 'UP' : 'DOWN';
      const text = bay.gold ? 'TAP ' + dir + ' / GOLD +40' :
        'HOLD ' + dir + (bay.tight ? ' / STOP EARLY' : ' TO PARK');
      return { dy: bay.row, text, focus: bay };
    }
    if (!steps) return { pause: true, text: c.kind === 'GATE' ? 'WAIT FOR GATE TO OPEN' :
      'WAIT FOR ' + c.kind + ' TO PASS' };
    const direction = dx < 0 ? 'LEFT' : 'RIGHT';
    return { dx, steps, text: 'TAP ' + direction + (steps > 1 ? ' X' + steps : '') +
      (crossing || bay.opens > t.age ? ' / THEN WAIT' : ' TO P') };
  }

  function arrow(g, x, y, dx, dy, color) {
    const { box, line } = g;
    box(x-1-4*Math.abs(dx), y-1-4*Math.abs(dy), 2+8*Math.abs(dx), 2+8*Math.abs(dy), color);
    for (const side of [-1,1]) {
      line(x+4*dx-1, y+4*dy-1, x+side*4*dy-1, y+side*4*dx-1, color, 2);
    }
  }

  function raccoon(g,x,progress,dir) {
    const { box, oval } = g;
    const { ink, white } = g.palette;
    const y = -dir * (13 - 15*Math.sin(progress*Math.PI));
    const grey = '#adb0c4';
    // Ringed tail, ears and mask.
    for (let i=0;i<5;i++) oval(x-5-i,y+4-i*2,2,2,i%2 ? grey : ink);
    for (const side of [-1,1]) {
      oval(x+side*5,y-5,3,3,ink);
      box(x+side*5-1,y-7,2,3,grey);
    }
    oval(x,y,8,7,ink);
    oval(x,y,7,6,grey);
    box(x-7,y-3,14,5,ink);
    for (const dx of [-4,2]) box(x+dx,y-2,2,2,white);
    oval(x,y+3,3,2,white);
    box(x-1,y+1,3,2,ink);
    // Pick it up on the way back.
    const snack = progress < .5 ? 2*dir+5 : y+5;
    oval(x+5,snack,4,4,ink);
    oval(x+5,snack,3,3,'#ff93ab');
    box(x+4,snack-1,2,2,ink);
  }

  function surroundings(g, t, edge, bottom, sky, wall) {
    const { box, panel, line, oval, look } = g;
    const { ink, white, gold } = g.palette;
    const width = edge*2;
    const offset = Math.max(0,(bottom-150)*.6);
    box(-edge,-bottom,width,bottom*2,look.near[1]);
    if (t.lot === 0) {
      // Rooftop skyline and the lit slats of the deck below.
      g.ctx.drawImage(sky,-edge,-bottom,width,bottom-70);
      for (let y=77;y<bottom;y+=28) {
        box(-edge,y,width,18,ink);
        for (let x=-edge;x<edge;x+=42) {
          box(x,y,5,18,look.near[0]);
          box(x+16,y,16,2,look.windows);
        }
      }
    } else if (t.lot === 1) {
      // Shop windows and striped awnings.
      for (const y of [-bottom+offset,bottom-62-offset]) {
        box(-edge,y,width,59,look.brick);
        for (let x=-edge;x<edge;x+=46) {
          panel(x+2,y+11,42,44,look.middle[0]);
          box(x+4,y+15,38,8,look.windows);
          box(x+22,y+15,2,38,ink);
          line(x+6,y+39,x+15,y+30,look.middle[2],2);
          for (let i=0;i<6;i++) {
            const color = i%2 ? white : look.stripe;
            box(x+i*8,y,8,12,color);
            oval(x+i*8+4,y+12,4,3,color);
          }
        }
      }
    } else {
      // Entrance lanes, striped barrier arms and ticket machines.
      for (const y of [-bottom+45+offset,bottom-46-offset]) {
        box(-edge,y-34,width,68,look.road[1]);
        for (let x=-edge;x<edge;x+=74) {
          box(x,y-34,2,68,white);
          panel(x-4,y-10,13,22,gold);
          box(x-1,y-6,7,5,ink);
          box(x+9,y,57,5,white);
          for(let i=10;i<62;i+=10) line(x+i,y+2,x+i+3,y,look.stripe,3);
        }
      }
    }
    // Landscaped islands frame the playable aisle on wide screens.
    for (const side of [-1,1]) {
      for (let i=wall+45;i<edge+16;i+=46) {
        const x = side*i;
        panel(x-20,-61,40,122,look.verge[0],look.path);
        for (const y of [-39,0,39]) {
          oval(x,y+4,16,15,ink);
          oval(x,y,16,16,look.trees[0]);
          oval(x-3,y-5,11,9,look.trees[1]);
          oval(x+7,y-1,6,6,look.trees[1]);
        }
      }
    }
    box(-edge,-bottom,width,bottom*2,'#17112d66');
  }

  function draw({ g, t, edge, bottom, car, sky }) {
    const snow = t.snow || g.look?.id === 'lake';
    const { box, panel, line, oval, letters } = g;
    const { ink, white, mint, gold } = g.palette;
    const l = t.current, pitch = t.narrow ? 29 : 34;
    const blink = Math.floor(t.age * 6) % 2;
    const asphalt = snow ? '#8490ab' : g.look?.road[0] || '#413954';
    const wall = (l.radius + .5)*pitch;
    // Fit the full aisle on narrow desktops without shifting the vertical gauge posts.
    const fit = Math.min(1, (edge-3)/(wall+5));
    surroundings(g,t,edge,bottom,sky,wall*fit);
    g.ctx.save();
    g.ctx.scale(fit,1);
    const stripe = [mint, '#ff8972', gold][t.lot];
    box(-wall,-68,wall*2,136,asphalt);
    box(-wall,-22,wall*2,44,snow ? '#626480' : g.look.id === 'night' ? '#35385d' : '#554c68');
    for (let x=-wall;x<wall;x+=15) box(x,0,7,1,'#dfb39a');
    for (const row of [-1, 1]) {
      const y = row * 46;
      box(-edge/fit,row*69-2,edge*2/fit,5,ink);
      for (let x=-edge/fit;x<edge/fit;x+=16) box(x,row*69-2,9,4,snow ? white : stripe);
      box(wall-1,y-21,2,42,snow ? white : '#c4a6ae');
      for (let i = -l.radius; i <= l.radius; i++) {
        const x = i * pitch;
        box(x - pitch / 2, y - 21, 2, 42, snow ? '#b9d3ed' : '#c4a6ae');
        if (snow) {
          box(x - pitch / 2 - 2, y - 12, 6, 15, '#e4f5ff');
          box(x - pitch / 2, y + 13, 12, 8, '#d2e6f7');
        }
        const here = b => b && b.row === row && b.column === i;
        const b = l.bays.find(here);
        if (b) {
          if (t.age < b.opens) {
            panel(x-14,y-21,28,42,ink,gold);
            car(x, y - row * 9 * t.age / b.opens, 4, row);
            panel(x-10,y-6,20,12,ink);
            letters('SUV',x,y-3,1,gold);
            for (const offset of [-9, 5]) box(x + offset, y - row * 15, 5, 4, white);
            for (let k = 0; k < 5; k++) box(x - k, y - row * (29 + blink - k), 1 + 2*k, 1, gold);
          } else if (Parking.taken(t, b)) {
            car(x, y, 1, row);
            letters('!', x, y - 4, 1.2, ink);
          } else {
            const aligned = i === t.column;
            const color = aligned ? white : b.gold ? gold : mint;
            if (snow) panel(x - 15, y - 21, 30, 42, ink);
            panel(x - 14, y - 20, 28, 40, b.gold ? '#925414' : aligned ? '#078269' : '#115a4f', color);
            if (b.gold) {
              box(x - 10, y + row * 21 - 6, 20, 12, '#ffc844');
              letters('+40', x, y + 9, 1, white);
            }
            if (t.target === b && !b.gold) {
              const near = row * (17 + b.band[0]*42);
              const far = row * (17 + b.band[1]*42);
              for (let dx=-11;dx<=7;dx+=5) line(x+dx,near,x+dx+4,far,mint,2);
            } else letters('P', x, y - 7, 2, white, 0, .3);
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
          const hog = l.bays.find(v => v.tight && v.row === row &&
            v.column - Math.sign(v.column) === i);
          const grandma = l.driver === 'GRANDMA' && i === 0 && row === -1;
          const over = hog ? Math.sign(hog.column)*6 : 0;
          car(x + over, y + (grandma ? t.age * 3 : 0), hog ? 2 : 1 + Math.abs(i*7 + row + 42 + t.lot*3) % 5, row);
          if (!hog && !grandma) box(x-13,y-18,26,36,'#17112d77');
          if (hog) panel(x+over-9,y-4,18,16,'#215875',ink);
          if (grandma) {
            panel(x-12,y+9,24,11,ink);
            letters('2KM',x,y+11,1,white);
          }
        }
      }
    }
    for (const side of [-1,1]) {
      const x = side * (wall + 13);
      box(x-10,-68,20,136,ink);
      box(x-8,-66,16,132,t.paint);
      for (const y of [-49,0,46]) {
        if (t.venue === 'YORKDALE' || t.venue === 'VAUGHAN MILLS') {
          oval(x,y,12,13,ink);
          oval(x,y-2,11,11,g.look.trees[0]);
          oval(x-3,y-5,6,6,snow ? white : g.look.trees[1]);
        } else {
          panel(x-9,y-13,18,26,t.paint);
          if (y === 0) letters(t.lot+1,x,y-5,1.5,white);
          else for (const dy of [-5,2]) box(x-7,y+dy,14,3,stripe);
        }
      }
    }
    const cue = !t.key && !t.wait && guide(t);
    if (cue) {
      // One chevron per safe tap. The route ends on the near side of a warning.
      for (const {dx,steps=0} of cue.routes || [cue]) {
        for (let step=1;step<=steps;step++) {
          const x = (t.column+step*dx)*pitch;
          panel(x-8,-8,16,16,ink);
          arrow(g,x,0,dx,0,gold);
        }
      }
      for (const b of l.bays) {
        if (Parking.taken(t,b) || b.column === t.column || b.opens > t.age) continue;
        const x = b.column*pitch;
        panel(x-8,-8,16,16,ink);
        arrow(g,x,0,0,b.row,b.gold ? gold : mint);
      }
    }
    const blocker = Parking.doubleParker(t);
    if (blocker) {
      const x = blocker * pitch;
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
      if (c.kind === 'GATE') {
        const length = Math.ceil(36*Math.min(1,(c.end-t.age)/.3));
        const top = c.dir > 0 ? -18 : 18-length;
        box(x-4,top,8,length,ink);
        box(x-3,top,6,length,white);
        for (let i=0;i<length-4;i+=8) line(x-3,top+i+2,x+1,top+i,'#eb4939',2);
        panel(x-6,-17*c.dir-6,12,12,ink);
        oval(x,-17*c.dir,4,4,blink ? gold : '#ff4939');
      } else if (c.kind === 'RACCOON') {
        // Keep the mask visible next to a car waiting at the line.
        const beside = Math.abs(c.edge-t.column) === .5;
        raccoon(g,x+(beside ? Math.sign(c.edge-t.column)*6 : 0),progress,c.dir);
      } else if (c.kind === 'CART') {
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
    if (cue) {
      panel(x-8,y-7,16,14,ink);
      if (cue.choice) {
        for (const side of [-1,1]) {
          line(x+side*6-1,y-1,x+side*2-1,y-5,white,2);
          line(x+side*6-1,y-1,x+side*2-1,y+3,white,2);
        }
      } else if (cue.pause) {
        for (const d of [-5,2]) box(x+d,y-4,3,8,gold);
      } else arrow(g,x,y,cue.dx || 0,cue.dy || 0,white);
    }
    if (t.key && !t.wait && !t.rearm) {
      const zone = Parking.stopZone(t);
      const color = zone === 'early' ? gold : zone === 'inside' ? mint : '#ff8972';
      panel(x-8,y-7,16,14,ink);
      if (zone === 'early') arrow(g,x,y,0,t.row,color);
      else if (zone === 'late') letters('X',x,y-4,1,color);
      else {
        line(x-5,y-1,x-2,y+2,mint,2);
        line(x-2,y+2,x+4,y-4,mint,2);
        // The car has cleared the centre of the aisle. Flash the cue behind it.
        const cx = Math.sign(x)*Math.min(Math.abs(x)*fit,wall*fit-25);
        g.ctx.save();
        g.ctx.scale(1/fit,1);
        panel(cx-25,-t.row*9-7,50,14,mint,ink);
        letters('RELEASE',cx,-t.row*9-3,1,ink);
        g.ctx.restore();
      }
    }
    if (t.damage) {
      for (let k=0;k<8;k++) {
        const a=k*Math.PI/4;
        line(x+12*Math.cos(a),y+13*Math.sin(a),x+19*Math.cos(a),y+21*Math.sin(a),gold,2);
      }
    }
    g.ctx.restore();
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
      label(t.crowd+' / '+t.venue,y-53,1.45,gold);
      label(t.rule,y-39,1.15,mint);
      label('PARK TWICE',y-20,2);
      label('1  MOVE LEFT OR RIGHT TO P',y-2,1.35);
      label('2  HOLD UP OR DOWN TOWARD P',y+13,1.35);
      label('3  RELEASE IN THE STRIPES',y+28,1.35,gold);
      meter(y+47,t.standard,.8);
      if (time) label('LOT 2 / '+time+' / NO PERMIT',y+64,1.1);
    } else if (s.phase==='result') {
      const result=s.results.at(-1);
      const offset = s.parkingMemory ? -17 : 0;
      card(t.ticketSign ? 116 : s.parkingMemory ? 102 : 70);
      label((result.passed?'PARKED!':'STILL CIRCLING!')+'  '+s.hits+'/3',
        y+offset-12,1.8,result.passed?mint:orange);
      label(snow?'LINES ARE A SUGGESTION IN FEBRUARY.':s.hits===3?'FOUND PARKING BEFORE THE MALL OPENED.':
        '+'+result.points+' BONUS',y+offset+10,1.1);
      if (t.ticketSign) label('$30 TICKET / NO PARKING '+t.ticketSign,y+10,1.2,gold);
      if(s.parkingMemory && s.phaseTime>game.resultSeconds-1) {
        label('REMEMBER '+t.places[s.parkingMemory.answer],y+(t.ticketSign?34:26),1.6,gold);
      }
    } else {
      const fare = t.venue==='PEARSON GARAGE' ? '  $'+(s.wallet.parking/100+Math.floor(t.seconds+1e-6)) : '';
      panel(6,6,w-60,21,ink);
      label(t.venue+fare,15,1.25,white,(w-116)/2+4,w-134);
      label(s.hits>=2?'PASS '+s.hits+'/3':'GOAL '+s.hits+'/2',15,1.1,s.hits>=2?mint:gold,w-85,56);
      box(9,22,(w-66)*s.remaining/13,2,mint);
      const route = !t.key && !t.wait ? guide(t) : {};
      const focus = t.target || route.focus;
      const rival = l.bays[0];
      const c = l.crossing;
      const cue = [];
      const seconds = end => (Math.ceil((end-t.age)*10)/10).toFixed(1)+'S';
      if (rival.claim && !t.key) cue.push(Parking.taken(t,rival) ? 'RIVAL TOOK P' :
        'RACE '+l.driver+' '+seconds(rival.claim));
      if (c?.kind==='GATE' && t.age<c.end) cue.push('GATE OPENS IN '+seconds(c.end));
      else if (c && t.age<c.end) cue.push(c.kind+(t.age<c.start?' IN '+seconds(c.start):' BLOCKS '+seconds(c.end)));
      const suv=l.bays.find(b=>b.opens>t.age);
      if (suv) cue.push('SUV LEAVES IN '+seconds(suv.opens));
      const name=['UPPER DECK','FOOD COURT','LAST ENTRANCE'][t.lot];
      const title='LOT '+(t.lot+1)+'/3  '+name+'  '+Math.max(0,l.limit-t.age).toFixed(1)+'S';
      const head=Math.max(30,top-51);
      panel(x-span/2,head,span,top-head,ink);
      label(title+(l.time?'  '+l.time:''),head+8,1.35,gold);
      const ticket = t.wait && t.parked && t.target.illegal;
      if (ticket) {
        label(t.message,(head+top)/2+7,1.5,gold);
      } else if (l.time && !t.key && !t.wait) {
        box(x-1,head+15,2,top-head-18,white);
        for (const b of l.bays) {
          const left=b.column<0, cx=x+(left?-1:1)*span/4;
          label((left?'< ':'')+'NO PARKING'+(left?'':' >'),head+21,1.26,orange,cx,span/2-12);
          label(b.sign,head+33,1.5,white,cx,span/2-12);
        }
      } else {
        const hint=t.wait?t.message:t.rearm?'HOLD '+(t.row===1?'DOWN':'UP')+' AGAIN':
          t.key?'RELEASE IN THE STRIPES':cue.join(' / ') || (l.fake?'AVOID THE X':'ALL CLEAR');
        label(hint,(head+top)/2+7,1.5,t.wait&&!t.parked?orange:mint);
      }
      const foot = input.touch ? h-Math.min(h*.092,34)-5 : h-5;
      panel(x-span/2,bottom,span,Math.min(58,foot-bottom),ink);
      const zone = t.key && Parking.stopZone(t);
      const line = ticket ? 'PARKED / $30 TICKET' :
        t.wait ? t.parked ? 'SPACE SECURED' : t.damage ? 'REPAIR -$25' : 'MISSED / +2 MIN' :
        t.rearm ? 'HOLD AGAIN' : t.key ?
        (zone==='late'?'TOO FAR!':zone==='inside'?'RELEASE!':'KEEP HOLDING') : route.text;
      const compact = foot-bottom < 37;
      const color = ticket ? gold : t.wait ? (t.parked ? mint : orange) :
        route.pause || zone==='late' ? orange : zone==='inside' || route.focus ? mint : gold;
      const bandHeight = compact ? 13 : 18;
      box(x-span/2+2,bottom,span-4,bandHeight,color);
      label(line,bottom+bandHeight/2,compact ? 1.23 : 1.6,ink);
      if (!focus?.gold) meter(bottom+Math.min(31,foot-bottom-9),focus?.band || t.standard,t.depth,snow);
      if (foot-bottom>=55) label('COFFEE '+s.coffee+'%   '+s.score+' PTS   '+Wallet.money(s.wallet.cash),bottom+48,1);
      if (input.touch) pads();
    }
    corners();
  }
  return {draw,hud,guide};
})();
