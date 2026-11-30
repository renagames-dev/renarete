(() => {
  const lineIcons = {
    volume:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9 5 6m0-6-5 6"/>',
    expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    compress:'<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>',
    pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
    play:'<path d="M5 3h3v2h3v2h3v2h3v2h3v2h-3v2h-3v2h-3v2H8v2H5z" fill="currentColor" stroke="none"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    controller:'<path d="M7 6h10c3 0 4 4 5 10 .7 4-2 5-4 3l-3-3H9l-3 3c-2 2-5 1-4-3 1-6 2-10 5-10Z"/><path d="M5 11h6m-3-3v6m8-3h.1m2.5 2h.1"/>'
  };
  const sprites = {
    heart:[
      '................','.rrr...rrr......','rpppr.rpppr.....','rpwwpprppppr....','rpwppppppppr....','rppppppppppr....','.rppppppppr.....','..rppppppr......','...rppppr.......','....rppr........','.....rr.........'
    ],
    student:['...dddd....','..djjjjd...','..djffjd...','..dffffd...','...dffd....','..dbbbbdo..','.dttbbttdo.','.dttbbttdo.','..dttttd...','..dbbbbd...','..db..bd...','.ddd..ddd..'],
    jump:['................','.......gg.......','......gwwg......','.....gwwwwg.....','....gggwwggg....','.......ww.......','.......gg.......','................','..dddddddddddd..','.dccccccccccccd.','.dcwwwcccccwccd.','.dccccccccccccd.','.dggggggggggggd.','..dddddddddddd..'],
    hammer:['.........dd.....','........dvvd....','.......dwwwvd...','......dvwwvvvd..','.....dvvwvvvvvd.','....dvvvvdvvvvd.','....dvvvvdvvvd..','.....dvvddvvd...','......ddoodd....','......doojd.....','.....doojd......','....doojd.......','...doojd........','..doojd.........','..djjd..........','...dd...........'],
    saucer:['................','.......gg.......','.....gcwwcg.....','....gcwwcccg....','....gccccccg....','..vvvggggggvvv..','.vwwvvvvvvvvwwv.','vccwccwccwccwccv','.vvvvvvvvvvvvvv.','...dddddddddd...','.....y....y.....','....o..yy..o....','.......oo.......']
  };
  const palette={r:'#8e3657',p:'#ff7292',w:'#fff6de',d:'#262337',j:'#945e4b',f:'#ffc79c',b:'#675a9c',o:'#de9b60',t:'#86c5e0',c:'#8bcfc6',g:'#448c83',y:'#efbd60',v:'#ac85e4'};
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+lineIcons[name]+'</svg>';
  }
  function pixel(name) {
    const rows=sprites[name], cols=Math.max(...rows.map(row=>row.length));
    const pixels=rows.flatMap((row,y)=>Array.from(row,(color,x)=>color==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+palette[color]+'"/>')).join('');
    const bounds=name==='heart'?'0 0 12 11':'0 0 '+cols+' '+rows.length;
    return '<svg viewBox="'+bounds+'" shape-rendering="crispEdges" aria-hidden="true">'+pixels+'</svg>';
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  document.querySelectorAll('[data-pixel]').forEach(el=>el.innerHTML=pixel(el.dataset.pixel));
  window.ArcadeIcon=icon;

  // The two caption sizes share one deliberately block-cut arcade alphabet.
  const glyphs = {
    ' ':['000'], '.':['0','0','0','0','0','1','1'],
    A:['01110','11011','11011','11111','11011','11011','11011'],
    B:['11110','11011','11011','11110','11011','11011','11110'],
    C:['01111','11000','11000','11000','11000','11000','01111'],
    D:['11110','11011','11011','11011','11011','11011','11110'],
    E:['11111','11000','11000','11110','11000','11000','11111'],
    M:['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
    N:['110011','111011','111011','111111','110111','110011','110011'],
    O:['01110','11011','11011','11011','11011','11011','01110'],
    S:['01111','11000','11000','01110','00011','00011','11110'],
    T:['111111','111111','001100','001100','001100','001100','001100'],
    U:['11011','11011','11011','11011','11011','11011','01110'],
    '7':['11111','11111','00011','00110','01100','01100','01100'],
    '0':['01110','11011','11011','11011','11011','11011','01110']
  };
  const mark=document.getElementById('wordmark');
  mark.width=198;mark.height=59;
  const brush=mark.getContext('2d');
  const cream=['#fffbeb','#fff7e8','#fff4e8','#fff1ec','#f6e9e8','#eddfdc','#ddcece'];
  const lilac=['#e6d4ff','#dfcaff','#d2b9ff','#c5a6fa','#bd9cf4','#ae8aea','#9f78d9'];
  const gold=['#fff8bc','#fff0a2','#ffe590','#ffdb7e','#f6cd67','#ecc25f','#ddb051'];
  function paintWord(text,y,sx,sy,depth,colors) {
    for(let shadow=depth;shadow>=0;shadow--){
      let left=2;
      for(const char of text){
        const glyph=glyphs[char];
        glyph.forEach((bits,row)=>{
          brush.fillStyle=shadow?'#513854':colors[row];
          for(let col=0;col<bits.length;col++)if(bits[col]==='1')
            brush.fillRect(left+col*sx+Math.floor((6-row)*sx/9),y+row*sy+shadow,sx,sy);
        });
        left+=(glyph[0].length+1)*sx;
      }
    }
    return text.split('').reduce((sum,char)=>sum+(glyphs[char][0].length+1)*sx,0);
  }
  paintWord('EM BUSCA DA',0,2,2,2,cream);
  const numberLeft=paintWord('NOTA ',20,4,5,4,lilac);
  brush.translate(numberLeft,0);
  paintWord('7.0',20,4,5,4,gold);
})();
