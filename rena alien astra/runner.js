/* World coordinates use a baseline of zero and positive heights above the trail.
   Actor artwork is injected at draw time so models and sprites share the simulation. */
(() => {
  'use strict';
  const STEP = 1 / 120;
  const NEVER = -100000;
  const HERO_HEIGHT = 47;
  const prize = new Image();
  prize.src = 'assets/reclame-aqui/trofeu.png';
  const ready = prize.decode();
  const JUMP_SPEED = 342;
  const RISE_GRAVITY = 835;
  const FALL_GRAVITY = 1360;
  const HAZARDS = {
    crate: { w: 23, h: 22 }, prism: { w: 27, h: 24 }, coil: { w: 21, h: 26 }
  };
  const confettiColors = ['#ffd16d', '#66f4d7', '#ff7c83', '#e4c5ff', '#87acff'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = v => { v = clamp(v, 0, 1); return v*v*(3-2*v); };
  const sound = name => window.gameSound?.(name);
  const course = { platforms: [], mounds: [], hazards: [], students: [], length: 0 };
  let origin = 0;
  const deck = (x,w,y) => course.platforms.push({ x:origin+x, w, y });
  const mound = (x,w,y) => course.mounds.push({ x:origin+x, w, y, ramp: Math.min(63,w*.28) });
  function groundAt(x) {
    const hill = course.mounds.find(m => x>=m.x && x<=m.x+m.w);
    return hill ? hill.y * clamp(Math.min(x-hill.x, hill.x+hill.w-x)/hill.ramp,0,1) : 0;
  }
  const passGrade = 7;
  const routeHeight = 48;
  const caseStride = 940;
  const cases = window.Chamados.map((caseText, i) => {
    origin = caseStride * i;
    const gate = origin + 575;
    const ticket = { ...caseText, number:i+1, gate };
    // Ramps meet the walkway so a student on the upper plaza can be reached on foot.
    if(i%3===1) {
      mound(4,213,23);
      deck(68,72,23);
    } else if(i%3===2) {
      mound(185,172,26);
      deck(309,80,37);
    }
    course.students.push({ x:origin+90, y:groundAt(origin+90), variant:i%5, ticket });
    deck(470, 152, routeHeight);
    const kind = ['crate','prism','coil'][i%3];
    const x = origin + 795;
    if(i%3===1) mound(705, 195, 19);
    if(i%3===2) deck(691, 114, 38);
    course.hazards.push({ x, y:groundAt(x), kind, ...HAZARDS[kind] });
    if([3,6,8].includes(i)) {
      const secondKind=i===6?'prism':'coil';
      course.hazards.push({x:origin+935,y:0,kind:secondKind,...HAZARDS[secondKind]});
    }
    return ticket;
  });
  course.length = cases.length * caseStride;

  function initial(mode) {
    return { mode, tick:0, x:0, y:0, vy:0, floor:true, groundTick:0, pressTick:NEVER,
      held:false, lives:1, students:0, score:0, grade:0, answered:0, ticket:null, feedback:null,
      collected:new Set(), spent:new Set(), invuln:0, hammer:0, land:0, hit:0,
      alienGap:79, particles:[], popups:[], departures:[], endTime:0, carry:0, cadence:0 };
  }
  let state = initial('menu');
  function addDust(x,y,count,colors,force=1) {
    for(let i=0;i<count;i++) {
      const life=.22+Math.random()*.29;
      state.particles.push({x,y,vx:(Math.random()-.65)*85*force,vy:(13+Math.random()*68)*force,
        drag:135, color:colors[i%colors.length],life,maxLife:life,size:1+Math.floor(Math.random()*2)});
    }
  }
  function confetti(x,y,count) {
    for(let i=0;i<count;i++) {
      const life=1.25+Math.random()*1.2;
      state.particles.push({x,y,vx:(Math.random()-.5)*157,vy:52+Math.random()*102,
        drag:95,color:confettiColors[i%5],life,maxLife:life,size:2,confetti:true,phase:Math.random()*6});
    }
  }
  function updateEffects(dt) {
    for(const p of state.particles) { p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy-=p.drag*dt; p.life-=dt; }
    state.particles = state.particles.filter(p=>p.life>0);
    for(const p of state.popups) { p.y+=20*dt; p.life-=dt; }
    state.popups = state.popups.filter(p=>p.life>0);
    for(const p of state.departures) p.age+=dt;
    state.departures=state.departures.filter(p=>p.age<.27);
  }
  function collect(s) {
    state.collected.add(s);
    state.students++;
    state.ticket=s.ticket;
    state.feedback=null;
    state.hammer=.32;
    state.departures.push({...s,age:0});
    addDust(s.x,s.y+22,14,['#ffd975','#a7fff3','#fff5d1'],1.05);
    sound('collect');
  }
  function answer(ticket) {
    const route = state.y >= routeHeight-.15 ? 'alto' : 'chao';
    const correct = route === ticket.resposta;
    state.ticket=null;
    state.answered++;
    state.feedback={ number:ticket.number, correct, solution:ticket[ticket.resposta] };
    if(correct) {
      state.grade++;
      state.score+=100;
      addDust(state.x,state.y+21,14,['#9cf3c9','#ffdf8b','#fff6df']);
    }
    state.popups.push({x:state.x+8,y:state.y+54,label:correct?'+1,0':'PENDENTE',life:.85,correct});
    sound(correct?'resolved':'pending');
  }
  function damage(o) {
    state.spent.add(o);
    state.lives--; state.hit=.44; state.invuln=1.35;
    state.hammer=0;
    addDust(state.x,state.y+13,16,['#ffc393','#ff7978','#dbc8f1'],1.2);
    sound('hit');
    if(!state.lives) {
      state.mode='abduction'; state.endTime=0; sound('lose');
    }
  }
  function move(dt) {
    const s=state;
    const oldY=s.y;
    const speed=116+25*(s.x/course.length);
    s.x=Math.min(course.length,s.x+speed*dt);
    s.cadence+=speed*dt/27;
    if(s.floor) s.groundTick=s.tick;
    if(s.tick-s.pressTick<=16 && s.tick-s.groundTick<=12) {
      s.floor=false; s.groundTick=NEVER; s.pressTick=NEVER;
      s.vy=JUMP_SPEED*(s.held?1:.76); s.land=0;
      addDust(s.x-3,s.y+1,6,['#c4afa0','#e8d7b5']); sound('jump');
    }
    const gravity=s.vy>0?RISE_GRAVITY:FALL_GRAVITY;
    s.y+=s.vy*dt-.5*gravity*dt*dt;
    s.vy=Math.max(-460,s.vy-gravity*dt);
    let support=groundAt(s.x);
    for(const p of course.platforms) {
      if(s.x>=p.x-3 && s.x<=p.x+p.w+3 && oldY>=p.y-.15 && s.vy<=0) support=Math.max(support,p.y);
    }
    // Follow downward ramps while grounded, but step into free fall off a deck.
    const onRamp=s.floor && oldY-support<=1;
    if(s.vy<=0 && (s.y<=support || onRamp)) {
      if(!s.floor && s.vy < -120) {
        s.land=.105; addDust(s.x,support+1,6,['#c4afa0','#e8d7b5']); sound('land');
      }
      s.floor=true; s.y=support; s.vy=0; s.groundTick=s.tick;
    } else s.floor=false;
    for(const a of course.students) {
      if(s.x>=a.x-12 && !s.collected.has(a)) collect(a);
    }
    if(s.ticket && s.x>=s.ticket.gate) answer(s.ticket);
    if(s.invuln<=0) for(const o of course.hazards) {
      if(!s.spent.has(o) && Math.abs(s.x-o.x)<o.w*.5+5 && s.y<o.y+o.h-4 && s.y+29>o.y+2) {
        damage(o); break;
      }
    }
    if(s.x>=course.length && s.mode==='run') {
      if(s.grade<passGrade) { s.mode='unqualified'; return; }
      s.mode='celebration'; s.endTime=0; s.score+=1000+500*s.lives;
      confetti(s.x+3,s.y+37,85); sound('win');
    }
  }
  function step(dt) {
    const s=state;
    s.tick++;
    updateEffects(dt);
    s.alienGap+=((s.lives?79:37)-s.alienGap)*(1-Math.exp(-dt*2.4));
    if(s.mode==='run') {
      s.invuln-=dt; s.hammer-=dt; s.land-=dt; s.hit-=dt;
      move(dt);
    } else if(s.mode==='abduction' || s.mode==='celebration') {
      if(s.mode==='abduction' && s.endTime<1.2 && s.endTime+dt>=1.2) sound('beam');
      s.endTime+=dt;
      if(s.mode==='abduction' && s.endTime>=3.7) s.mode='lost';
      if(s.mode==='celebration') {
        if(s.tick%35===0 && s.endTime<1.5) confetti(s.x+Math.sin(s.tick)*42,26,13);
        if(s.endTime>=2.4) s.mode='won';
      }
    }
  }
  function update(dt) {
    if(!['run','abduction','celebration'].includes(state.mode)) return;
    state.carry+=clamp(dt||0,0,.18);
    while(state.carry+1e-10>=STEP) { state.carry-=STEP; step(STEP); }
  }
  function jump() { if(state.mode==='run' && !state.held) {state.held=true;state.pressTick=state.tick;} }
  function release() {
    if(state.held && state.vy>0) state.vy*=.76;
    state.held=false;
  }
  function snapshot() { return {
    mode:state.mode,lives:state.lives,students:state.students,score:state.score,
    grade:state.grade, answered:state.answered, ticket:state.ticket, feedback:state.feedback,
    goal:passGrade, total:cases.length,
    progress:state.x/course.length,scroll:state.x,zone:Math.min(2,Math.floor(state.x/course.length*3))
  }; }
  function box(c,x,y,w,h,color) {
    c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
  }
  function poly(c,points,color) {
    c.fillStyle=color; c.beginPath(); c.moveTo(Math.round(points[0]),Math.round(points[1]));
    for(let i=2;i<points.length;i+=2) c.lineTo(Math.round(points[i]),Math.round(points[i+1]));
    c.closePath(); c.fill();
  }
  function star(c,x,y,r,color) {
    box(c,x-r,y,2*r+1,1,color); box(c,x,y-r,1,2*r+1,color);
    if(r>2) box(c,x-1,y-1,3,3,color);
  }
  function drawMound(c,x,base,m) {
    const {w,y,ramp}=m;
    // The bevel follows the actual collision surface in two-pixel steps.
    for(let i=0;i<w;i+=2) {
      const height=Math.round(y*clamp(Math.min(i,w-i)/ramp,0,1));
      if(height<1) continue;
      const sy=base-height;
      box(c,x+i,sy,2,height+1,'#3e344f');
      if(height>8) {
        const stratum=4+(Math.floor((i+13)/14)%3)*2;
        box(c,x+i,sy+5,2,Math.min(height-5,stratum),'#775669');
      }
      box(c,x+i,sy,2,Math.min(height,3),'#c0bc7b');
      if(height>4) box(c,x+i,sy+2,2,2,'#77946d');
      if(i%16===4 && height>9) box(c,x+i,sy+4,2,4,'#799670');
      if(i%14===8 && height>13) box(c,x+i,base-4,3,1,'#88616c');
    }
    for(let i=ramp+4;i<w-ramp;i+=22) {
      box(c,x+i,base-y-2,1,3,'#7c946c'); box(c,x+i+2,base-y-3,1,3,'#b5c184');
    }
  }
  function drawDeck(c,x,y,w,t) {
    poly(c,[x,y+1,x+5,y-3,x+w-3,y-3,x+w+1,y,x+w-2,y+10,x+w-9,y+14,
      x+8,y+14,x+2,y+10],'#262a47');
    box(c,x+4,y-2,w-7,3,'#c4ac9d');
    box(c,x+2,y,w-4,2,'#efc6a0');
    box(c,x+3,y+2,w-6,2,'#8f7c8e');
    box(c,x+5,y+4,w-10,5,'#53546d');
    for(let i=8;i<w-10;i+=19) {
      box(c,x+i,y+4,1,4,'#383a57');
      box(c,x+i+2,y+6,4,1,'#9290a1');
    }
    box(c,x+7,y+10,w-14,2,'#353953');
    for(const xx of [x+11,x+w-19]) {
      box(c,xx,y+11,9,4,'#292e48'); box(c,xx+2,y+14,5,1,'#67cfc4');
      box(c,xx+3,y+16,3,1+Math.abs(Math.sin(t*4+xx*.01))*2,'#468a9d');
    }
  }
  function drawHazard(c,x,y,o,t) {
    c.save(); c.translate(Math.round(x),Math.round(y));
    if(o.kind==='crate') {
      poly(c,[-12,-20,-8,-24,10,-24,14,-21,12,-1,-12,0],'#302a40');
      poly(c,[-10,-20,-7,-23,9,-23,12,-20],'#f7b388');
      box(c,-10,-19,20,17,'#a55751'); box(c,-8,-17,16,13,'#713f4c');
      box(c,-9,-19,17,2,'#de8f6c'); box(c,-9,-3,18,2,'#ce8063');
      for(let i=-7;i<8;i+=6) poly(c,[i,-6,i+2,-6,i+6,-11,i+3,-11],'#f0ae72');
      for(const xx of [-9,8]) {
        box(c,xx,-18,2,15,'#d78666'); box(c,xx,-17,1,1,'#ffdfaa'); box(c,xx,-4,1,1,'#573846');
      }
    } else if(o.kind==='prism') {
      box(c,-14,-4,28,4,'#2d2943'); box(c,-12,-5,24,2,'#a27895');
      for(const [px,py,r] of [[-8,16,4],[7,19,5],[-1,28,6]]) {
        poly(c,[px-r,-5,px-r,-py+7,px,-py,px+r,-py+6,px+r-1,-6,px,-3],'#553d65');
        poly(c,[px-r+1,-7,px-r+1,-py+7,px,-py+1,px+1,-8],'#fb9fb2');
        poly(c,[px+1,-py+2,px+r-1,-py+7,px+r-2,-7,px+1,-8],'#bd6094');
        box(c,px-2,-py+6,1,5,'#ffe2cb');
      }
      if(Math.sin(t*3+o.x)>0.6) star(c,6,-23,2,'#ffcecf');
    } else {
      box(c,-11,-4,22,4,'#302b45'); box(c,-9,-6,18,3,'#a17386');
      for(const px of [-8,5]) {
        box(c,px,-23,4,19,'#433950'); box(c,px,-21,1,14,'#b78894');
        box(c,px-1,-25,6,3,'#fc9aa3'); box(c,px,-26,3,1,'#ffcfb7');
        for(let i=0;i<3;i++) box(c,px+1,-15+3*i,3,1,'#84637c');
      }
      const arc=Math.sin(t*17+o.x)>0?2:-2;
      poly(c,[-4,-23,0,-24+arc,0,-22+arc,5,-24,5,-22,0,-19+arc,-1,-21+arc,-4,-21],'#ffc3df');
      box(c,-2,-6,4,2,'#ffaaa2');
    }
    c.restore();
  }
  function drawGoal(c,x,base,t,claimed) {
    // A velvet pennant provides a quiet silhouette behind the gold statuette.
    poly(c,[x-23,base-72,x+25,base-72,x+25,base-12,x+1,base-7,x-23,base-12],'#382642');
    box(c,x-24,base-73,50,2,'#d2ad78');
    box(c,x-21,base-69,1,54,'#795766');
    box(c,x+22,base-69,1,54,'#795766');
    for(const xx of [x-25,x+27]) {
      box(c,xx,base-74,2,74,'#43405e'); box(c,xx,base-74,1,70,'#b6a0a5');
      const wave=Math.round(Math.sin(t*3+xx*.01));
      poly(c,[xx+2,base-59,xx+14,base-58+wave,xx+10,base-52+wave,xx+2,base-53],'#f7a65f');
    }
    box(c,x-15,base-3,30,3,'#3b354c'); box(c,x-13,base-5,26,3,'#a9958b');
    if(state.grade<passGrade) {
      c.save(); c.font='bold 14px monospace'; c.textAlign='center'; c.fillStyle='#ffe395';
      c.fillText('7,0',x,base-31); c.restore();
    } else if(!claimed && prize.complete && prize.naturalWidth) {
      const height=59, width=height*prize.naturalWidth/prize.naturalHeight;
      c.save();
      c.imageSmoothingEnabled=true;
      c.imageSmoothingQuality='high';
      c.drawImage(prize,Math.round(x-width/2),base-5-height,width,height);
      c.restore();
      const twinkle=Math.sin(t*3);
      if(twinkle>0) star(c,x+width*.43+2,base-47,2,'#ffeda2');
      if(twinkle<-.5) star(c,x-width*.52-2,base-28,2,'#ffda78');
    }
  }
  function drawEffects(c,left,base) {
    for(const p of state.particles) {
      c.globalAlpha=Math.min(1,p.life*5);
      const x=p.x-left, y=base-p.y;
      if(p.confetti) {
        box(c,x+Math.sin(p.phase+p.life*11)*2,y,Math.abs(Math.sin(p.life*6+p.phase))*4+1,2,p.color);
      } else box(c,x,y,p.size,p.size,p.color);
    }
    c.globalAlpha=1;
    c.font='bold 9px monospace';c.textAlign='center';c.textBaseline='middle';
    for(const p of state.popups) {
      c.globalAlpha=Math.min(1,p.life*5);
      const x=Math.round(p.x-left), y=Math.round(base-p.y);
      c.lineWidth=2.5;c.strokeStyle='#47344b';c.strokeText(p.label,x,y);
      c.fillStyle=p.correct?'#a8ffcb':'#ffe2ac';c.fillText(p.label,x,y);
    }
    c.globalAlpha=1;
  }
  function drawCapture(c,a,heroX,base,h,t) {
    const e=state.endTime;
    const ingress=smooth((e-.24)/.85);
    const rise=smooth((e-1.58)/1.36);
    const leave=smooth((e-3.0)/.65);
    const ufoX=heroX+66*(1-ingress)+leave*45+Math.sin(t*2)*2;
    const ufoY=base-h*.58-(1-ingress)*80-leave*h*.5;
    if(e>1.04 && e<3.12) {
      c.save(); c.globalAlpha=.15+.14*smooth((e-1.04)/.4);
      const half=31*smooth((e-1.04)/.32)*(1-smooth((e-2.9)/.22));
      poly(c,[ufoX-7,ufoY+6,ufoX+7,ufoY+6,heroX+half,base+1,heroX-half,base+1],'#a4ffe9');
      c.globalAlpha=.65;
      for(let j=0;j<12;j++) {
        const f=(e*.7+j*.0833)%1;
        box(c,heroX+Math.sin(j*21+e)*(3+(1-f)*20),base-f*(base-ufoY),1,3,'#c0fff1');
      }
      c.restore();
    }
    if(e<2.94) {
      const pose=e<.34?'trip':e<1.55?'down':'abduct';
      const feet=base-(1-smooth(e/.5))*state.y-rise*(base-ufoY-6);
      c.save(); c.globalAlpha=1-smooth((e-2.72)/.23);
      a.drawHero(c,heroX+3*smooth(e/.34),feet,HERO_HEIGHT*(1-rise*.68),pose,t,clamp(e/.34,0,1));
      c.restore();
    }
    if(e>.24) a.drawUfo(c,ufoX,ufoY,76,t);
  }
  function draw(c,w,h,t) {
    if(state.mode==='menu') return;
    const a=window.Actors;
    const anchor=Math.round(w*.28);
    const left=state.x-anchor;
    const base=Math.round(h*.82);
    const visible=(x,width=0)=>x+width>=left-25 && x<left+w+25;
    c.save(); c.imageSmoothingEnabled=false;
    if(state.mode==='run' && state.hit>.22) c.translate(Math.round(Math.sin(t*81)*1.5),0);
    for(const m of course.mounds) if(visible(m.x,m.w)) drawMound(c,m.x-left,base,m);
    for(const p of course.platforms) if(visible(p.x,p.w)) drawDeck(c,p.x-left,base-p.y,p.w,t);
    for(const ticket of cases) if(visible(ticket.gate,20)) {
      const x=Math.round(ticket.gate-left);
      for(const [high,color] of [[true,'#dfc5ff'],[false,'#98f3ca']]) {
        const y=base-(high?routeHeight:0);
        box(c,x-1,y-24,3,24,'#393049');
        box(c,x-12,y-33,25,19,color);
        box(c,x-10,y-31,21,15,high?'#46325d':'#20453c');
        const cy=y-23;
        if(high) {
          box(c,x-1,cy-2,3,7,color);
          poly(c,[x-5,cy,x,cy-5,x+6,cy],color);
        } else {
          box(c,x-5,cy-1,8,3,color);
          poly(c,[x+1,cy-5,x+6,cy,x+1,cy+5],color);
        }
      }
    }
    if(visible(course.length,30)) drawGoal(c,course.length-left,base,t,state.mode==='celebration'||state.mode==='won');
    for(const o of course.hazards) if(visible(o.x,o.w)) drawHazard(c,o.x-left,base-o.y,o,t);
    for(const s of course.students) if(visible(s.x) && !state.collected.has(s)) {
      a.drawStudent(c,s.x-left,base-s.y,28,t+s.variant*.31,s.variant);
    }
    for(const s of state.departures) {
      c.save(); c.globalAlpha=1-s.age/.27;
      a.drawStudent(c,s.x-left+8*s.age/.27,base-s.y-14*Math.sin(s.age/.27*Math.PI*.65),
        28*(1-smooth(s.age/.27)*.7),t,s.variant);
      c.restore();
    }
    const alienX=anchor-state.alienGap;
    const alienFloor=groundAt(state.x-state.alienGap);
    a.drawAlien(c,alienX,base-alienFloor-3+Math.sin(t*4)*2,36,t);
    if(state.mode==='abduction'||state.mode==='lost') drawCapture(c,a,anchor,base,h,t);
    else if(state.mode==='celebration'||state.mode==='won') {
      const bounce=Math.abs(Math.sin(Math.min(state.endTime,1.5)*Math.PI*2))*5*(1-smooth(state.endTime/2));
      const feet=base-bounce-state.y*(1-smooth(state.endTime/.35));
      a.drawHero(c,anchor,feet,HERO_HEIGHT,'win',t,state.endTime);
    } else {
      let pose='run';
      let phase=(state.cadence%2)/2;
      if(!state.floor) pose=state.vy>0?'jump':'fall';
      if(state.land>0) {pose='land';phase=1-state.land/.105;}
      if(state.hammer>0) {pose='hammer';phase=1-state.hammer/.32;}
      if(state.hit>0) {pose='hurt';phase=1-state.hit/.44;}
      c.fillStyle='rgba(38,31,53,.28)'; c.beginPath();
      const ground=groundAt(state.x), shadowY=state.floor?state.y:ground;
      c.ellipse(anchor,base-shadowY,Math.max(5,12-(state.y-shadowY)*.07),2,0,0,Math.PI*2);c.fill();
      if(state.invuln>0 && state.hit<=0) c.globalAlpha=.72+.28*Math.cos(t*34);
      a.drawHero(c,anchor,base-state.y,HERO_HEIGHT,pose,t,phase);
      c.globalAlpha=1;
    }
    drawEffects(c,left,base);
    c.restore();
  }
  window.Runner={
    start(){state=initial('run');}, menu(){state=initial('menu');},
    ready,jump,release,update,draw,snapshot
  };
})();
