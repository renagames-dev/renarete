(() => {
  'use strict';

  const directory = new URL('assets/actors/', document.currentScript.src);
  const images = {};
  const textures = ['idle', 'front', 'jump', 'hammer', 'trip', 'down', 'abduct', 'win', 'stride', 'run'];
  const ready = Promise.all(textures.map(name => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = resolve;
    image.onerror = () => reject(new Error('Falha ao carregar ' + name));
    images[name] = image;
    image.src = new URL(name + '.png', directory).href;
  })));

  function drawHero(ctx, x, feet, height, pose, t, phase = 0) {
    const frameSize = {
      hammer: 1.16, jump: .85, fall: .85, trip: .90, hurt: .95,
      down: .25, abduct: 1.14, win: 1.04, idle: 1, front: 1
    };
    const source = {fall:'jump', hurt:'trip', land:'jump'}[pose] || pose;
    ctx.save();
    ctx.translate(x,feet);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (pose === 'run' && images.stride.complete && images.stride.naturalWidth) {
      const frame = Math.floor(phase * 16) % 16;
      const scale = height / 196;
      ctx.drawImage(images.stride, (frame % 8) * 432, Math.floor(frame / 8) * 452,432,452,
        -104 * scale,-220 * scale,216 * scale,226 * scale);
    } else {
      const im = images[source] || images.run;
      if (im.complete && im.naturalWidth) {
        const breathe = Math.sin(t * 3.3);
        let h = height * (frameSize[pose] ?? 1);
        if (pose === 'land') {
          const recover = Math.max(0, 1 - phase);
          ctx.scale(1 + recover * .085, 1 - recover * .13);
          h *= .91;
        }
        if (pose === 'idle' || pose === 'front') ctx.scale(1 - breathe * .009,1 + breathe * .008);
        if (pose === 'win') ctx.rotate(Math.sin(t * 8) * .025);
        if (pose === 'fall') ctx.rotate(.085);
        if (pose === 'jump') ctx.rotate(-.035);
        if (pose === 'hammer') {
          ctx.translate(0, -Math.abs(Math.sin(t * 14)) * height * .025);
          ctx.rotate(.045 + Math.sin(phase * Math.PI) * .10);
        }
        if (pose === 'trip') ctx.rotate(Math.min(1,phase)*.13);
        const w = h * im.naturalWidth / im.naturalHeight;
        ctx.drawImage(im, -w * .5, -h, w, h);
      }
    }
    ctx.restore();
  }

  function sprite(w,h,painter) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    const box = (color,x,y,w,h) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    };
    const poly = (color, ...vertices) => {
      ctx.fillStyle=color;
      ctx.beginPath();
      for(let i=0;i<vertices.length;i+=2) {
        if(i===0) ctx.moveTo(vertices[i],vertices[i+1]);
        else ctx.lineTo(vertices[i],vertices[i+1]);
      }
      ctx.closePath();ctx.fill();
    };
    painter({box,poly,ctx});
    return canvas;
  }

  const ink = '#211b35';
  const alienFrames = Array.from({length:8}, (_, i) => sprite(44,48,({box,poly}) => {
    const k = Math.sin(i*Math.PI/4);
    const bob = Math.round(Math.abs(k)*2);
    const pelvis = 35 - bob;
    const leg=(x,s,dark) => {
      const toe = Math.round(x + s * 6);
      const sole = Math.round(45 - (1-s*s) * 3);
      poly(ink,x-3,pelvis-1,x+4,pelvis-1,toe+3,sole-4,toe+7,sole-2,toe+6,sole+1,toe-3,sole+1,toe-4,sole-3);
      poly(dark?'#51446b':'#827394',x-1,pelvis,x+3,pelvis,toe+1,sole-4,toe-2,sole-3);
      box(dark?'#736585':'#adc5bd',toe-2,sole-2,7,2);
      box(dark?'#424158':'#6d6b87',toe-2,sole,8,1);
    };
    leg(18,-k,true);
    const y = -bob;
    // Back-mounted oxygen bottle, ribbed suit and luminous belt.
    poly(ink,8,23+y,15,21+y,18,30+y,14,37+y,8,36+y,6,32+y);
    box('#835b94',8,25+y,6,8);box('#f397a4',9,24+y,4,2);
    leg(22,k,false);
    poly(ink,18,22+y,27,23+y,29,29+y,25,36+y,16,37+y,13,33+y,14,26+y);
    poly('#6f5489',18,25+y,25,25+y,26,30+y,23,35+y,17,35+y,15,31+y);
    box('#b09abc',17,27+y,8,2);box('#caff9e',20,30+y,5,2);
    const hand = Math.round(30+k*4);
    poly(ink,25,24+y,29,25+y,29,29+y,hand+2,27+y,hand+4,28+y,hand+2,32+y,27,33+y,23,29+y);
    box('#8bba80',hand,28+y,3,3);
    // Five softly faceted greens keep the head readable at game resolution.
    poly(ink,9,7+y,15,4+y,25,3+y,31,5+y,35,10+y,35,15+y,31,20+y,26,24+y,21,25+y,16,22+y,11,20+y,7,16+y,7,10+y);
    poly('#549889',9,9+y,15,6+y,25,5+y,31,7+y,33,11+y,32,17+y,26,22+y,21,23+y,16,20+y,10,17+y);
    poly('#9bd783',10,8+y,16,5+y,25,5+y,31,8+y,33,12+y,30,17+y,24,21+y,20,20+y,15,17+y,10,15+y);
    poly('#cdf19b',12,8+y,18,6+y,25,6+y,28,8+y,24,9+y,18,9+y,13,11+y);
    poly(ink,14,12+y,18,12+y,22,15+y,23,18+y,20,19+y,16,17+y,14,15+y);
    poly(ink,27,14+y,30,11+y,33,11+y,32,15+y,29,18+y,26,18+y);
    box('#eaffea',16,13+y,2,1);box('#eaffea',30,12+y,2,1);
    box('#57756a',23,20+y,4,1);
    box('#aac7ac',10,4+y,2,3);box('#d7faad',9,3+y,3,2);
  }));

  const uniforms = [
    {skin:'#d39673',light:'#f6c398',hair:'#382534',shirt:'#7191bd',shine:'#b2d1dc',pack:'#8c513f'},
    {skin:'#9e6054',light:'#c88a6d',hair:'#29202e',shirt:'#c58c42',shine:'#fad685',pack:'#685d91'},
    {skin:'#d3a17f',light:'#f1cdae',hair:'#855048',shirt:'#72a493',shine:'#a9d4aa',pack:'#94617b'},
    {skin:'#8c5949',light:'#bf8767',hair:'#392b3e',shirt:'#a57baf',shine:'#d8a6c9',pack:'#687994'}
  ];

  function studentSprite(colors,v,wave) {
    return sprite(23,34,({box,poly}) => {
      const {skin,light,hair,shirt,shine,pack} = colors;
      const y = wave ? -1 : 0;
      // Shoes, jeans and a color-matched satchel.
      box(ink,7,24,5,8);box(ink,13,24,5,8);
      box('#4a4866',8,25,3,5);box('#64647c',14,24,3,6);
      box(ink,6,31,6,2);box(ink,13,31,6,2);
      box('#c4bdb3',7,31,4,1);box('#e6d9bd',14,31,4,1);
      box(ink,3,14+y,6,11);box(pack,4,15+y,5,8);box(shine,4,17+y,3,1);
      poly(ink,8,13+y,15,13+y,18,16+y,18,25,6,25,6,17+y);
      poly(shirt,9,14+y,15,14+y,17,18+y,16,24,8,24,7,17+y);
      box(shine,8,15+y,3,7);box('#464157',12,15+y,1,5);box('#f8e8cc',12,19+y,3,3);
      box(ink,5,17+y,3,7);box(skin,6,18+y,2,5);
      box(ink,16,18+y,5,6);box('#db934e',16,19+y,4,4);box('#e1cf99',17,19+y,3,1);
      box(light,15,20+y,2,3);
      poly(ink,7,4+y,10,2+y,16,2+y,19,5+y,19,11+y,16,14+y,9,14+y,6,11+y);
      box(skin,8,6+y,10,6);box(light,11,6+y,7,5);box(skin,11,11+y,5,2);
      box(ink,15,8+y,1,2);box('#925f5c',15,11+y,2,1);
      poly(hair,6,5+y,8,2+y,12,1+y,17,2+y,19,4+y,19,6+y,14,5+y,12,7+y,9,7+y,9,10+y,6,10+y);
      if(v===1 || v===3) {
        box(hair,5,2+y,4,4);box(hair,8,y,6,3);box(hair,16,1+y,3,4);
      }
      if(v===2) {box(hair,5,7+y,3,9);box(hair,4,13+y,4,3);}
      // Draw the brows after the hair so the expression stays visible at 1x.
      box('#fff0c7',10,8+y,3,2);box('#fff0c7',15,8+y,3,2);
      box(ink,12,9+y,1,1);box(ink,15,9+y,1,1);
      box(ink,9,7+y,2,1);box(ink,11,8+y,2,1);
      box(ink,15,8+y,1,1);box(ink,16,7+y,2,1);
      box('#664046',12,12+y,1,1);box('#664046',13,11+y,3,1);box('#664046',16,12+y,1,1);
    });
  }
  const students=uniforms.map((colors,v)=>[studentSprite(colors,v,0),studentSprite(colors,v,1)]);

  const angryEmoji=sprite(19,20,({box,poly})=>{
    const outline='#371c39';
    poly(outline,5,0,14,0,14,1,17,1,17,3,18,3,18,5,19,5,19,12,
      18,12,18,14,17,14,17,16,14,16,14,17,12,17,9,20,8,20,8,17,
      5,17,5,16,2,16,2,14,1,14,1,12,0,12,0,5,1,5,1,3,2,3,2,1,5,1);
    poly('#eb6252',5,1,14,1,14,2,16,2,16,4,17,4,17,6,18,6,18,11,17,11,
      17,13,16,13,16,15,13,15,13,16,6,16,6,15,3,15,3,13,2,13,2,11,1,11,1,6,2,6,2,4,3,4,3,2,5,2);
    box('#ff9e61',5,2,9,2);box('#ffae6e',3,4,12,2);
    box('#ce4c50',5,14,9,1);box('#e88058',8,15,3,1);
    box(outline,3,5,2,1);box(outline,4,6,3,1);box(outline,6,7,2,3);
    box(outline,14,5,2,1);box(outline,12,6,3,1);box(outline,11,7,2,3);
    box(outline,7,11,5,1);box(outline,6,12,2,1);box(outline,11,12,2,1);
  });

  const ufoFrames=Array.from({length:4},(_,i)=>sprite(76,36,({box,poly})=>{
    // Stepped bevels make the saucer read as a thick elliptical hull.
    poly(ink,2,18,9,15,21,12,25,7,31,3,43,2,51,5,56,11,65,14,73,18,74,22,67,26,51,30,27,30,11,27,3,23);
    poly('#6e6a91',4,18,16,15,27,12,51,12,65,15,72,18,64,21,50,23,23,23,10,21);
    poly('#a9abc4',6,18,18,15,27,14,51,14,65,16,70,18,55,20,22,21);
    poly('#42475f',4,21,15,23,26,24,51,24,65,22,72,20,70,23,64,25,48,28,28,28,13,25);
    box('#697790',22,26,34,2);
    poly('#413c64',23,13,27,7,33,4,43,3,50,6,54,12,51,16,30,17);
    poly('#66b8ba',26,12,30,7,35,5,43,5,48,7,51,12,48,14,31,15);
    poly('#a7e4d3',30,10,32,7,37,6,39,6,35,9);
    box('#b0d985',38,9,6,5);box('#bee89c',39,8,4,3);
    box('#2b3a50',39,11,1,1);box('#2b3a50',42,11,1,1);
    box('#adc3c4',31,15,18,1);
    const lamps=['#c5ffae','#74c9b3','#a3dcf2','#ffba7b'];
    [11,22,35,48,60].forEach((x,j)=>{box('#424163',x,19+(j>0&&j<4?1:0),5,3);box(lamps[(j+i)%4],x+1,19+(j>0&&j<4?1:0),3,2);});
    box('#395160',29,28,20,3);box('#88f8df',33,29,13,2);box('#d2fff3',36,30,7,1);
  }));

  function blit(ctx, frame, x, feet, height) {
    const width=height*frame.width/frame.height;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(frame,Math.round(x-width/2),Math.round(feet-height),width,height);
    ctx.restore();
  }
  function drawAlien(ctx,x,feet,height,t) {
    blit(ctx,alienFrames[Math.floor(t*14)%8],x,feet,height);
  }
  function drawStudent(ctx,x,feet,height,t,variant=0) {
    const v=(Math.floor(variant)%students.length+students.length)%students.length;
    const p=t+v*1.9;
    blit(ctx, students[v][Math.floor(p*2)%2], x,feet,height);
    const bob = height * (.023 + .023 * Math.sin(p * 3.4));
    blit(ctx, angryEmoji, x + height * .025, feet - height - bob, height * .54);
  }
  function drawUfo(ctx,x,y,width,t) {
    const f=ufoFrames[Math.floor(t*5)%4];
    const h=width*f.height/f.width;
    blit(ctx,f,x,y+h/2,h);
  }

  window.Actors=Object.freeze({ready,drawHero,drawAlien,drawStudent,drawUfo});
})();
