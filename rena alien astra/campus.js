/* The playable plane is at 82% of the viewport. Other planes use artwork
   in 260-pixel-high coordinates, then scroll at individual camera speeds. */
(() => {
  'use strict';
  const H = 260, GROUND = 213, TILE = 1152;
  const caches = new Map();
  const i = Math.trunc;
  const mod = (n, size) => (n % size + size) % size;
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function layer(width, height, paint) {
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    paint(g);
    return c;
  }
  function rect(g, color, x, y, w, h) {
    g.fillStyle = color;
    g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
  }
  function line(g, color, x, y, x1, y1, width = 1) {
    const dx = x1 - x, dy = y1 - y;
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    for (let j = 0; j <= steps; j++) {
      const p = steps ? j / steps : 0;
      rect(g, color, x + p * dx, y + p * dy, width, width);
    }
  }
  function poly(g, color, pts) {
    const yy = pts.map(p => p[1]);
    g.fillStyle = color;
    for (let y = Math.floor(Math.min(...yy)); y < Math.ceil(Math.max(...yy)); y++) {
      const cuts = [];
      for (let a = 0; a < pts.length; a++) {
        const [x0,y0] = pts[a], [x1,y1] = pts[(a + 1) % pts.length];
        if ((y0 <= y+.5 && y+.5 < y1) || (y1 <= y+.5 && y+.5 < y0))
          cuts.push(x0 + (y+.5-y0) * (x1-x0) / (y1-y0));
      }
      cuts.sort((a,b) => a-b);
      for (let q = 0; q + 1 < cuts.length; q += 2) {
        const start = Math.round(cuts[q]);
        g.fillRect(start,y,Math.round(cuts[q+1])-start,1);
      }
    }
  }
  function oval(g,c,x,y,rx,ry) {
    for(let v=-Math.floor(ry);v<=ry;v++) {
      const dx=Math.round(rx*Math.sqrt(Math.max(0,1-v*v/(ry*ry))));
      rect(g,c,x-dx,y+v,2*dx+1,1);
    }
  }
  function sky(w) {
    return layer(w,H,g => {
      const paint=g.createImageData(w,H);
      const palette=[[0,31,40,80],[.24,81,75,129],[.45,161,102,151],[.61,233,133,143],[.82,255,188,138],[1,249,184,124]];
      const dither=[0,2,3,1];
      for(let y=0;y<H;y++) {
        const h=y/H; let n=0;
        while(n+1<palette.length-1 && h>palette[n+1][0]) n++;
        const a=palette[n], b=palette[n+1], f=(h-a[0])/(b[0]-a[0]);
        for(let x=0;x<w;x++) {
          const k=(y*w+x)*4;
          const warmth=Math.max(0, 1-Math.hypot((x-w*.60)/(w*.58),(y-124)/130));
          for(let c=0;c<3;c++) {
            const v=a[c+1]+f*(b[c+1]-a[c+1])+warmth*[27,8,-5][c];
            paint.data[k+c]=Math.round((v+dither[(x&1)+2*(y&1)]*.5)/3)*3;
          }
          paint.data[k+3]=255;
        }
      }
      g.putImageData(paint,0,0);
      const rng=random(9118);
      for(let j=0;j<w*.16;j++) {
        const x=rng()*w,y=rng()*113;
        rect(g,y<70?'#ac9fc4':'#d9b0bd',x,y,1,1);
        if(j%18===0) {
          rect(g,'#e6cbd4',x-1,y,3,1);rect(g,'#e6cbd4',x,y-1,1,3);
        }
      }
      const sx=Math.round(w*.605),sy=122,r=35;
      const glow=g.createRadialGradient(sx,sy,20,sx,sy,98);
      glow.addColorStop(0,'rgba(255,186,106,.42)');glow.addColorStop(1,'rgba(255,172,110,0)');
      g.fillStyle=glow;g.fillRect(sx-98,sy-98,196,196);
      for(let v=-r;v<=r;v++) {
        if(v>2&&(v%8===0 || (v>15&&v%8===1))) continue;
        const dx=Math.round(Math.sqrt(r*r-v*v));
        rect(g, v< -6?'#ffe5aa':v<10?'#ffd292':'#ffb780',sx-dx,sy+v,dx*2+1,1);
      }
    });
  }

  function clouds() {
    return layer(TILE,H,g=>{
      const rng=random(78);
      // Each cloud has a continuous long silhouette and short broken sunward ledges.
      for(let j=0;j<38;j++) {
        const x=rng()*TILE,y=12+rng()*126;
        const w=22+rng()*93,depth=2+rng()*8;
        const col=y<65?['#625981','#81719b','#ad86a1']:['#c389a7','#dfa0ac','#ffc2ae'];
        const ridge=[];
        for(let k=0;k<=12;k++) {
          const shape=Math.sin(k*Math.PI/12);
          ridge.push([x+w*k/12,Math.round((y-shape*depth*(.5+rng()*.8))/2)*2]);
        }
        poly(g,col[0],[...ridge,[x+w-4,y+2],[x+w*.66,y+3],[x+w*.2,y+3],[x,y+1]]);
        for(let k=2;k<10;k+=2) {
          rect(g,col[1],ridge[k][0]-5,ridge[k][1],7+rng()*13,1);
        }
        rect(g,col[2],x+w*.45,y+2,w*.37,1);
        rect(g,col[1],x+w*.1,y+5,w*.34,1);
      }
    });
  }
  function mountains(near) {
    return layer(TILE,H,g=>{
      const rng=random(near?65:14);
      const peaks=[];
      const count=near?21:14;
      for(let j=-1;j<=count;j++) {
        const k=mod(j,count), off=random(1901+k*111113+(near?303:0));
        peaks.push([j*TILE/count+off()*24,near?145+off()*28:99+off()*40]);
      }
      const face=near?'#70698a':'#ad8aa5', light=near?'#958298':'#c497ac';
      for(let j=0;j<peaks.length-1;j++) {
        const [x,y]=peaks[j],[nx,ny]=peaks[j+1];
        const valley=[x+(nx-x)*.58,Math.max(y,ny)+7+rng()*12];
        const ridge=[peaks[j],[x+4,y+2],[x+9,y+8],[x+12,y+7],valley,[nx-16,ny+15],[nx-12,ny+13],[nx-11,ny+9],[nx-7,ny+8],[nx-3,ny+3],peaks[j+1]];
        poly(g,face,[...ridge,[nx,H],[x,H]]);
        poly(g,light,[peaks[j],ridge[1],ridge[2],[valley[0]+2,valley[1]+9],[x+13,y+17],[x+10,y+16],[x+4,y+6]]);
        const shade=near?'#676581':'#a783a0';
        poly(g,shade,[peaks[j],[x+1,y+9],[x-4,y+14],[x-5,y+23],[x-15,y+32],[x-11,y+15]]);
        for(let k=0;k<8;k++) {
          const xx=nx-7-rng()*17;
          line(g,light,xx,ny+(nx-xx)*.85,xx-4,ny+(nx-xx)*.85+4);
        }
      }
      if(near) for(let k=0;k<140;k++){
        const x=rng()*TILE, y=166+rng()*17,ww=4+rng()*12,hh=3+rng()*10;
        rect(g,'#827997',x,y,ww,hh+20);
        poly(g,'#796e8c',[[x-1,y],[x+ww*.4,y-hh*.7],[x+ww+1,y]]);
        if(k%5===0){rect(g,'#847791',x+1,y-13,2,13);rect(g,'#847791',x+1,y-16,1,3);}
      }
    });
  }
  const stone=['#524b64','#756579','#9c7d84','#c59b91','#e4b6a1','#ffd194'];
  const roof=['#303c54','#3c5769','#527480','#759297','#a4aaa1'];
  function windowArch(g,x,y,w,h,lit) {
    const sh=Math.floor(w/2);
    poly(g,stone[1],[[x-1,y+sh],[x+sh,y-2],[x+w+1,y+sh],[x+w+1,y+h+1],[x-1,y+h+1]]);
    poly(g,'#373b53',[[x,y+sh],[x+sh,y],[x+w,y+sh],[x+w,y+h],[x,y+h]]);
    if(lit){
      const co=lit===2?'#8eb7ba':'#efa87f';
      rect(g,co,x+1,y+sh+1,Math.max(1,w-2),h-sh-2);
      rect(g,lit===2?'#b8d4c2':'#ffcb92',x+1,y+sh+1,1,Math.max(1,h-sh-3));
      if(w>4) rect(g,'#6d626f',x+sh,y+2,1,h-2);
      rect(g,stone[1],x,y+h-4,w,1);
    }
    rect(g,stone[3],x-1,y+h,w+2,1);
  }
  function facade(g,x,y,w,h,rng) {
    rect(g,stone[1],x,y,w,h);
    rect(g,stone[2],x+1,y,w-5,h);
    rect(g,stone[3],x+1,y+1,2,h);
    rect(g,'#816c7a',x+w-Math.max(3,w*.15),y+2,Math.max(2,w*.14),h-2);
    rect(g,stone[1],x+1,y+3,w-1,4);
    for(let k=0;k<w*h/63;k++) {
      const xx=x+3+rng()*(w-9), yy=y+3+rng()*(h-5);
      rect(g,rng()<.45?'#ac8989':'#8d7581',xx,yy,2+rng()*3,1);
    }
    rect(g,stone[0],x-2,y-1,w+4,3);
    rect(g,stone[4],x-2,y,w+4,1);
    rect(g,stone[2],x-1,y+3,w+2,2);
  }
  function roofSlab(g,x,y,w,h) {
    poly(g,roof[0],[[x-5,y],[x+6,y-h],[x+w-3,y-h],[x+w+4,y],[x+w+3,y+3],[x-5,y+3]]);
    poly(g,roof[1],[[x-3,y],[x+7,y-h+1],[x+w-5,y-h+1],[x+w+1,y]]);
    for(let r=2;r<h;r+=3) {
      const l=Math.floor((h-r)*.75);
      rect(g,roof[2],x-3+l,y-h+r,w-2*l+3,1);
      for(let k=0;k<w-2*l;k+=9) rect(g,roof[1],x+l+k+(r%4),y-h+r,2,1);
    }
    rect(g,roof[3],x+6,y-h-1,w-9,1);rect(g,stone[3],x-5,y+1,w+9,1);
  }
  function hall(g,x,bottom,w,high,rng) {
    const top=bottom-high;
    facade(g,x,top,w,high,rng);
    roofSlab(g,x,top,w,12);
    for(let xx=x+6;xx<x+w-8;xx+=13) {
      windowArch(g,xx,top+7,5,11,rng()>.48?1:2);
      windowArch(g,xx,top+25,6,13,rng()>.26?1:0);
      rect(g,stone[1],xx+9,top+5,2,high-4);
      rect(g,stone[3],xx+9,top+5,1,high-4);
    }
    rect(g,stone[0],x-1,top+21,w+2,2);rect(g,stone[3],x-1,top+21,w+2,1);
    for(let xx=x+12;xx<x+w-15;xx+=31) {
      rect(g,stone[1],xx,top-14,4,5);rect(g,stone[3],xx,top-14,1,5);rect(g,stone[0],xx-1,top-15,6,2);
    }
    // Pitched entry porch, stone abutments and a golden light over the door.
    const door=Math.round(x+w*.48), yy=bottom-20;
    windowArch(g,door-4,yy+2,10,17,0);
    rect(g,'#826c70',door-2,yy+8,6,10);
    rect(g,'#403d50',door,yy+6,1,12);
    rect(g,'#ffcc8b',door-1,yy+6,4,2);
    rect(g,stone[3],door-8,yy+1,2,18);rect(g,stone[1],door+8,yy+1,2,18);
    poly(g,roof[0],[[door-11,yy+1],[door,yy-8],[door+13,yy+1],[door+13,yy+3],[door-11,yy+3]]);
    poly(g,stone[3],[[door-8,yy+1],[door,yy-5],[door+9,yy+1]]);
    rect(g,stone[0],door-10,bottom-2,23,1);
  }
  function spire(g,x,y,height) {
    rect(g,roof[0],x-1,y-height,2,height);
    rect(g,stone[3],x-1,y-height+3,1,height-3);
    rect(g,'#efbc84',x-2,y-height+4,4,1);
    rect(g,'#e6d0ad',x,y-height-1,1,2);
  }
  function turret(g,x,y,w,h,rng) {
    facade(g,x,y,w,h,rng);
    const mid=x+w*.52,peak=y-w*.9;
    poly(g,roof[0],[[x-4,y+1],[mid,peak],[x+w+4,y+1]]);
    poly(g,roof[2],[[x-2,y-1],[mid,peak+1],[mid+2,y-1]]);
    for(let k=2;k<w*.8;k+=3) rect(g,roof[3],mid-k*.56,peak+k,k*.48,1);
    rect(g,stone[3],x-3,y,w+6,1);spire(g,mid,peak,8);
    windowArch(g,x+w*.32,y+5,Math.ceil(w*.34),12,1);
  }
  function tower(g,x,base,rng) {
    const w=30,y=base-109,c=x+15;
    hall(g,x-57,base,106,37,rng);
    turret(g,x-35,base-56,15,55,rng);
    facade(g,x+2,y+25,w-4,84,rng);
    for(let k=0;k<3;k++) windowArch(g,x+6+k*7,y+42,4,15,k===1?2:1);
    windowArch(g,x+9,base-33,12,28,1);
    for(let k=0;k<2;k++) {
      const a=x+2+k*23;
      poly(g,stone[1],[[a,y+25],[a+3,y+26],[a+4,base-27],[a+7,base-15],[a+7,base],[a-4,base],[a-1,base-20]]);
      rect(g,stone[3],a,y+30,1,68);
    }
    facade(g,x-1,y+1,w+2,30,rng);
    rect(g,stone[1],x+27,y+1,5,29);
    for(const off of [0,28]) {
      rect(g,stone[0],x-4,y+off,w+8,3);rect(g,stone[4],x-5,y+off,w+10,1);
    }
    oval(g,stone[0],c,y+14,10,10);oval(g,stone[4],c,y+14,9,9);
    oval(g,'#52677b',c,y+14,8,8);oval(g,'#f2c38c',c,y+14,7,7);
    for(let a=0;a<12;a++) {
      const angle=a*Math.PI/6;
      rect(g,'#956f70',c+6*Math.cos(angle),y+14+6*Math.sin(angle),1,1);
    }
    line(g,'#544e64',c,y+14,c-3,y+11);line(g,'#544e64',c,y+14,c+2,y+9);
    rect(g,'#554d63',c,y+14,2,1);
    const pts=[[x-5,y],[x-3,y-4],[x+2,y-8],[x+4,y-15],[c-3,y-24],[c,y-31],[c+3,y-24],[x+26,y-15],[x+28,y-8],[x+32,y-4],[x+35,y]];
    poly(g,roof[0],pts);poly(g,roof[2],[[x-4,y-1],[x+2,y-8],[x+5,y-15],[c,y-29],[c-2,y-10],[c-3,y-1]]);
    for(let k=0;k<4;k++) {
      line(g,roof[k%2?2:3],c-1,y-26,c-12+k*6,y-2);
    }
    rect(g,roof[3],x-3,y-4,w+7,1);
    spire(g,c,y-30,11);
    poly(g,'#d99083',[[c,y-41],[c+9,y-39],[c+5,y-38],[c,y-38]]);
  }
  function observatory(g,x,base,rng) {
    hall(g,x-23,base,105,38,rng);
    facade(g,x,base-65,48,65,rng);
    const cy=base-65;
    for(let y=-22;y<=0;y++){
      const dx=Math.floor(29*Math.sqrt(1-y*y/(22*22)));
      rect(g,roof[0],x+24-dx,cy+y,dx*2+1,1);
      rect(g,roof[2],x+24-dx+1,cy+y,Math.max(1,dx*1.15),1);
      if(y%4===0) rect(g,roof[3],x+24-dx+1,cy+y,Math.max(1,dx*.9),1);
    }
    for(const sign of [-1,1]) for(const frac of [.44,.8]) {
      for(let yy=-21;yy<0;yy++) {
        const dx=29*Math.sqrt(1-yy*yy/484);
        rect(g,roof[1],x+24+sign*dx*frac,cy+yy,1,1);
      }
    }
    rect(g,roof[0],x-7,cy,62,4);
    rect(g,stone[4],x-7,cy,61,1);
    spire(g,x+24,cy-22,8);
    for(let k=0;k<4;k++) windowArch(g,x+3+k*11,cy+8,6,16,2);
    rect(g,stone[3],x-3,cy+28,55,2);
    // A tilted brass armillary around the dome gives the campus its astronomical motif.
    for(let k=0;k<150;k++){
      const a=k*Math.PI/75;
      const dx=32*Math.cos(a),dy=5*Math.sin(a);
      const px=x+24+dx*.9-dy*.43,py=cy-14+dx*.43+dy*.9;
      if(Math.sin(a)>0 || py<cy-21 || px<x+1 || px>x+46)
        rect(g,Math.sin(a)>.5?'#e8b492':'#ad8389',px,py,2,1);
    }
  }
  function canopy(g,x,y,rx,ry,colors,rng) {
    const pts=[];
    for(let k=0;k<22;k++) {
      const a=k*Math.PI/11, amount=.91+rng()*.13;
      pts.push([x+Math.cos(a)*rx*amount,y+Math.sin(a)*ry*amount]);
    }
    poly(g,colors[0],pts);
    // Larger interlocking masses establish light direction first.
    for(let k=0;k<11;k++){
      const a=rng()*Math.PI*2, len=Math.sqrt(rng())*.65;
      const xx=Math.cos(a)*rx*len, yy=Math.sin(a)*ry*len;
      oval(g,xx+yy<0?colors[2]:colors[1],x+xx,y+yy,rx*(.2+rng()*.2),ry*(.15+rng()*.21));
    }
    for(let k=0;k<rx*ry*.56;k++) {
      const xx=(rng()*2-1)*rx,yy=(rng()*2-1)*ry;
      const ring=xx*xx/(rx*rx)+yy*yy/(ry*ry);
      if(ring>1) continue;
      const lit=(1-(xx/rx+yy/ry)*.48)*.36+rng()*.65;
      const color = lit>.95?colors[3]:lit>.72?colors[2]:lit>.45?colors[1]:colors[0];
      const ww=1+rng()*3;
      rect(g,color,x+xx,y+yy,ww,1);
      if(ww>2) rect(g,color,x+xx+1,y+yy-1,ww-1,1);
    }
  }
  function tree(g,x,y,size,palette,rng) {
    const a=size;
    poly(g,'#494651',[[x-3,y],[x-1,y-a*.74],[x+2,y-a*.76],[x+3,y-3],[x+6,y]]);
    line(g,'#91716c',x,y-a*.73,x+1,y-3);
    line(g,'#5f565e',x,y-a*.42,x-a*.22,y-a*.72,2);
    line(g,'#5f565e',x+1,y-a*.55,x+a*.22,y-a*.84,2);
    canopy(g,x-a*.21,y-a*.67,a*.23,a*.18,palette,rng);
    canopy(g,x+a*.16,y-a*.80,a*.25,a*.22,palette,rng);
    canopy(g,x-a*.04,y-a*.90,a*.26,a*.2,palette,rng);
  }
  const foliage=[
    ['#354855','#47625f','#688077','#94a383'],
    ['#4d4a60','#745c71','#956b78','#bb8b89'],
    ['#36515a','#496e6c','#668a78','#a6ab81']
  ];
  function campus() {
    return layer(TILE,H,g=>{
      const rng=random(1800),base=198;
      hall(g,8,base,104,40,rng);
      observatory(g,152,base,rng);
      hall(g,292,base,120,43,rng);
      turret(g,355,base-63,18,63,rng);
      hall(g,439,base,90,32,rng);
      tower(g,560,base,rng);
      observatory(g,724,base,rng);
      hall(g,852,base,102,43,rng);
      turret(g,868,base-68,19,68,rng);
      tower(g,1032,base+2,rng);
      // Covered skybridges with a narrow turquoise glass gallery.
      for(const [x,ww] of [[101,48],[255,39],[408,35],[627,70],[826,29],[955,42]]) {
        const yy=base-25;
        rect(g,'#795f72',x,yy,ww,8);
        rect(g,'#7f919a',x,yy+1,ww,4);
        for(let k=0;k<ww;k+=6){
          rect(g,'#545c70',x+k,yy+1,1,5);
          rect(g,'#b7acad',x+k+1,yy+1,2,1);
        }
        rect(g,'#ba9390',x-1,yy-1,ww+2,1);rect(g,'#565268',x-1,yy+6,ww+2,2);
        for(let k=3;k<ww;k+=18) {
          line(g,'#756676',x+k,yy+8,x+k+5,yy+14);
          rect(g,'#756676',x+k+5,yy+12,2,14);
          line(g,'#756676',x+k+7,yy+12,x+k+11,yy+8);
        }
      }
      rect(g,'#746977',0,base,TILE,17);
      for(let x=0;x<TILE;x+=17){
        if(rng()>.38)tree(g,x+rng()*9,base+3,13+rng()*16,foliage[1],rng);
      }
      for(const x of [63,242,421,650,811,972,1119]) tree(g,x,base+4,27+rng()*11,foliage[i(rng()*3)],rng);
    });
  }
  function grounds() {
    return layer(TILE,H,g=>{
      const rng=random(563);
      rect(g,'#4e5664',0,199,TILE,14);
      rect(g,'#927e83',0,201,TILE,2);
      rect(g,'#b09186',0,200,TILE,1);
      for(let x=0;x<TILE;x+=32) {
        rect(g,'#424c5b',x,197,4,12);rect(g,'#caa493',x-1,196,5,1);
        rect(g,'#657075',x,198,1,8);
      }
      for(const x of [45,218,438,675,841,1099]) {
        rect(g,'#424d58',x,178,2,31);rect(g,'#af9083',x,179,1,29);
        rect(g,'#414854',x-3,175,7,2);rect(g,'#414854',x-2,170,5,6);
        rect(g,'#ffcd98',x-1,171,3,4);rect(g,'#ffe2aa',x-1,171,1,4);
        poly(g,'#344650',[[x-4,170],[x,166],[x+5,170]]);
        rect(g,'#c9aa95',x,165,1,2);
      }
      // More saturated foreground foliage provides overlap and scale around the quad.
      const laurel=['#263c49','#34524f','#52705e','#91a27a'];
      const copper=['#403e50','#684653','#986363','#bd8371'];
      for(const [x,sz,pal] of [[5,54,laurel],[92,31,copper],[305,39,laurel],[476,35,copper],[633,49,laurel],[766,34,copper],[918,43,laurel],[1070,30,copper],[1141,42,laurel]]) {
        tree(g,x,209,sz,pal,rng);
      }
      for(let k=0;k<115;k++){
        const x=rng()*TILE,sz=2+rng()*7;
        canopy(g,x,210,sz,sz*.52,foliage[k%3],rng);
      }
    });
  }
  function soil() {
    return layer(384,49,g=>{
      const rng=random(113);
      rect(g,'#252b3b',0,0,384,49);
      // Cut stone foundation under the lawn, with dressed edges and irregular seams.
      const beds=['#39404b','#3c444d','#41474e','#464b53','#414451'];
      let y=9;
      for(let row=0;row<4;row++) {
        const rh=[7,12,14,10][row];let x=row%2?-17:-3;
        while(x<384){
          const w=17+i(rng()*23);
          rect(g,beds[i(rng()*beds.length)],x+1,y,w-1,rh-1);
          rect(g,row<2?'#686365':'#545560',x+2,y,w-3,1);
          rect(g,'#2e3440',x+1,y+rh-2,w-1,1);
          for(let k=0;k<w*.42;k++){
            rect(g,rng()<.5?'#4c5059':'#333a46',x+2+rng()*(w-4),y+2+rng()*(rh-4),1+rng()*2,1);
          }
          if(rng()>.67) {
            const dx=x+5+rng()*(w-10);
            line(g,'#313843',dx,y+1,dx-2,y+4);
            line(g,'#313843',dx-2,y+4,dx,y+7);
          }
          x+=w;
        }
        y+=rh;
      }
      rect(g,'#3e5653',0,5,384,3);rect(g,'#8f805e',0,4,384,2);
      rect(g,'#476c62',0,0,384,4);rect(g,'#96a584',0,0,384,1);
      for(let x=0;x<384;x++){
        const yy=rng()*3;
        rect(g,rng()<.55?'#6d937d':'#b6b087',x,yy,2+rng()*4,1);
        if(rng()<.12)rect(g,'#466959',x,4,1,1+rng()*3);
      }
      for(let k=0;k<13;k++){
        const x=rng()*384,n=2+rng()*8;
        for(let q=0;q<n;q++){
          const dx=x+Math.sin(q*.9)*2;
          rect(g,'#48665e',dx,5+q,2,2);
          if(q%2===0)rect(g,'#748574',dx-1,5+q,2,1);
        }
      }
    });
  }
  function cached(key,fn) {
    if(!caches.has(key)) caches.set(key,fn());
    return caches.get(key);
  }
  function tile(g,img,width,offset,y=0) {
    const start=-mod(Math.floor(offset),img.width);
    for(let x=start;x<width;x+=img.width)g.drawImage(img,x,y);
  }
  const plate=new Image();
  plate.src='assets/world/campus.webp';
  const birdFlight=new Image();
  birdFlight.src='assets/inmenus-bird/flight.png';
  function drawBirds(g,width,distance,t) {
    if(!birdFlight.complete || !birdFlight.naturalWidth)return;
    const flockAnchor=width*.47+t*16-distance*.085;
    for(let k=0;k<3;k++) {
      const size=24-k*4;
      const x=mod(flockAnchor-k*24+Math.sin(t*.55+k)*4,width+76)-30;
      const y=52+k*5+Math.sin(t*.8+k*1.9)*4+Math.sin(t*1.7+k)*1.5;
      const frame=Math.floor(t*(11.2+k*.44)+k*2.8)%9;
      g.globalAlpha=.95-k*.09;
      g.drawImage(birdFlight,frame*48,0,48,32,Math.round(x),Math.round(y),size,Math.round(size*2/3));
    }
    g.globalAlpha=1;
  }
  const sponsorArt=new Image();
  sponsorArt.src='assets/reclame-aqui/faixa.png';
  function campusBanners(g,width,distance,t,scale) {
    if(!sponsorArt.complete || !sponsorArt.naturalWidth)return;
    const spacing=Math.max(322,Math.min(525,Math.round(width*.84)));
    const bannerWidth=Math.min(90,Math.max(74,Math.round(width*.22)));
    const bannerHeight=bannerWidth*sponsorArt.height/sponsorArt.width;
    const ahead=width*.64;
    const offset=distance*.44;
    const first=Math.ceil((offset-ahead-bannerWidth*.6)/spacing);
    const last=Math.floor((offset+width-ahead+bannerWidth*.6)/spacing);
    for(let n=first;n<=last;n++) {
      const center=Math.round(ahead+n*spacing-offset);
      const x=Math.round(center-bannerWidth/2);
      // Keep the fabric above a student and their emoji even on the upper terrace.
      const clearance=(72+28*1.6+6)/scale;
      const y=Math.floor(GROUND-clearance-bannerHeight)-[0,4,8][mod(n,3)];
      const top=y-4,foot=197;
      // The brass posts end at the garden wall, behind the playable trail.
      for(const xx of [x-4,x+bannerWidth+3]) {
        rect(g,'#393744',xx-1,top-3,3,foot-top+3);
        rect(g,'#9f8172',xx-1,top-2,1,foot-top+2);
        rect(g,'#d8ac83',xx-1,top-4,2,2);
        rect(g,'#695967',xx-3,foot-6,7,7);
        rect(g,'#c4a294',xx-3,foot-7,7,2);
        rect(g,'#4a4354',xx-4,foot,9,2);
        rect(g,'#c39b78',xx-1,y+bannerHeight+6,3,1);
      }
      rect(g,'#483b48',x-6,top-1,bannerWidth+13,3);
      rect(g,'#c7a185',x-6,top-1,bannerWidth+13,1);
      for(const pin of [x+2,x+bannerWidth-3]){
        rect(g,'#604850',pin,top+1,2,4);
        rect(g,'#c5a28a',pin,top+1,1,4);
      }
      const wind=Math.sin(t*1.7+n*2.4)*.027;
      g.save();g.translate(x,y);g.transform(1,0,wind,1,0,0);
      g.fillStyle='rgba(39,30,43,.48)';
      g.fillRect(1,1,bannerWidth+1,bannerHeight+1);
      g.imageSmoothingEnabled=true;
      g.drawImage(sponsorArt,0,0,bannerWidth,bannerHeight);
      g.fillStyle='rgba(255,213,161,.2)';
      g.fillRect(0,0,bannerWidth,.75);
      g.fillStyle='rgba(28,48,50,.36)';
      g.fillRect(0,bannerHeight-1,bannerWidth,1);
      g.restore();
    }
  }
  let plateMix=1, lastTime;
  function paintPlate(g,width,distance,t) {
    // The pavement in the painting meets the foreground at 92.4% of its height.
    const aspect=plate.naturalWidth/plate.naturalHeight;
    const ww=Math.ceil(Math.max(width,GROUND/.924*aspect));
    const hh=Math.ceil(Math.min(ww/aspect,246));
    const y=GROUND-Math.round(hh*.924);
    const period=ww*2, start=-mod(Math.round(distance*.105),period);
    for(let x=start;x<width;x+=period) {
      for(let direction=0;direction<2;direction++) {
        const origin=x+ww*direction;
        if(origin>=width || origin+ww<=0)continue;
        g.save();
        g.translate(direction?origin+ww:origin,y);
        if(direction)g.scale(-1,1);
        g.drawImage(plate,0,0,ww,hh);
        // Ripple highlights follow the fountain rather than the screen.
        for(let k=0;k<13;k++){
          const phase=mod(t*.6+k*.383,1);
          const fx=(.632+(k%5)*.0103+phase*.003)*ww;
          const fy=(.815+(k%4)*.009)*hh;
          g.globalAlpha=plateMix*Math.sin(phase*Math.PI)*.57;
          rect(g,'#ffd897',fx,fy,1+k%3,1);
        }
        g.restore();
      }
    }
  }
  function terrace() {
    return layer(384,49,g=>{
      g.drawImage(cached('soil',soil),0,0);
      g.fillStyle='rgba(83,44,91,.32)';g.fillRect(0,0,384,49);
      const rng=random(522);
      rect(g,'#78617e',0,0,384,6);rect(g,'#e5a8ac',0,0,384,1);
      rect(g,'#4d415a',0,5,384,1);rect(g,'#a17c86',0,6,384,1);
      for(let x=-3;x<384;x+=16){
        const xx=x+i(rng()*4);
        rect(g,'#594e69',xx,1,1,4);
        rect(g,'#ae8698',xx+1,1,1,4);
        rect(g,'#977688',xx+4,2,5+rng()*4,1);
      }
    });
  }
  function draw(ctx,w,h,scroll=0,t=0,zone=0) {
    if(!w||!h)return;
    const scale=h/H, width=Math.ceil(w/scale);
    const distance=scroll/scale;
    const target=zone===1?0:1;
    const elapsed=lastTime==null?0:Math.max(0,Math.min(.12,t-lastTime));
    if(t<lastTime || scroll===0)plateMix=target;
    plateMix+=Math.sign(target-plateMix)*Math.min(Math.abs(target-plateMix),elapsed*.7);
    lastTime=t;
    const mix=plate.complete && plate.naturalWidth?plateMix:0;
    ctx.save();ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
    // Keep only the current viewport sky when rotating a device or resizing.
    const skyKey='sky'+width;
    if(!caches.has(skyKey)) {
      for(const key of caches.keys()) if(key.startsWith('sky'))caches.delete(key);
    }
    if(mix<1) {
      ctx.drawImage(cached(skyKey,()=>sky(width)),0,0);
      tile(ctx,cached('clouds',clouds),width,distance*.024+t*.65);
      tile(ctx,cached('far',()=>mountains(false)),width,distance*.065);
      tile(ctx,cached('near',()=>mountains(true)),width,distance*.13);
      const campusOffset=560-width*.79+distance*.27;
      tile(ctx,cached('campus',campus),width,campusOffset);
      tile(ctx,cached('grounds',grounds),width,distance*.62);
    }
    if(mix>0) {
      ctx.globalAlpha=mix;
      paintPlate(ctx,width,distance,t);
      ctx.globalAlpha=1;
    }
    campusBanners(ctx,width,distance,t,scale);
    drawBirds(ctx,width,distance,t);
    if(mix<1)tile(ctx,cached('soil',soil),width,distance,GROUND);
    if(mix>0) {
      ctx.globalAlpha=mix;
      tile(ctx,cached('terrace',terrace),width,distance,GROUND);
      ctx.globalAlpha=1;
    }
    // Airborne pollen beside the paths, animated independently of the camera.
    for(let k=0;k<12;k++){
      const x=mod(k*81.3+Math.sin(t*.8+k)*3+t*2-distance*.61,width);
      const y=201-(k*13)%42+Math.sin(t*1.2+k*2)*2;
      ctx.globalAlpha=.4+.3*Math.sin(t*2+k);
      rect(ctx,k%3?'#ffd3a0':'#a6d4c3',x,y,k%4===0?2:1,1);
    }
    ctx.restore();
  }
  window.Campus={draw};
})();
