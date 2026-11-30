(() => {
  'use strict';
  const el=id=>document.getElementById(id),stage=el('stage'),ctx=stage.getContext('2d');
  const view=el('viewport'),cabinet=el('cabinet'),splash=el('splash'),shade=document.querySelector('.shade');
  const zones=['CAMPUS ASTRAL','JARDINS SUSPENSOS','OBSERVATÓRIO'];
  const format=n=>String(n).padStart(6,'0');
  let logicalWidth=640,logicalHeight=260;
  let best=0,paused=false,ready=false,lastTime=0,clock=0,oldScreen='',lastStats='';
  try{best=Number(localStorage.getItem('orbita.chamados.best'))||0;}catch{}
  el('best').textContent=format(best);
  function saveBest(score){
    if(score<=best)return;
    best=score;el('best').textContent=format(best);
    try{localStorage.setItem('orbita.chamados.best',String(best));}catch{}
  }
  function resize(){
    const ratio=view.clientWidth/Math.max(view.clientHeight,1);
    logicalHeight=Math.max(225,Math.min(280,Math.round(650/ratio)));
    logicalWidth=Math.max(1,Math.round(logicalHeight*ratio));
    // Sprites retain photographic detail at display resolution. Physics stays in world pixels.
    const density=Math.min(window.devicePixelRatio||1,2,2560/Math.max(1,view.clientWidth));
    stage.width=Math.max(1,Math.round(view.clientWidth*density));
    stage.height=Math.max(1,Math.round(view.clientHeight*density));
    ctx.setTransform(stage.width/logicalWidth,0,0,stage.height/logicalHeight,0,0);
    ctx.imageSmoothingEnabled=false;
  }
  new ResizeObserver(resize).observe(view);resize();
  let lastTicket='';
  function showTicket(state){
    const {ticket,feedback}=state;
    const key=ticket?'open'+ticket.number:feedback?'closed'+feedback.number:'intro';
    if(key===lastTicket)return;
    lastTicket=key;
    el('routes').hidden=!ticket;
    el('read-ticket').hidden=!ticket;
    el('ticket-panel').dataset.phase=ticket?'open':feedback?(feedback.correct?'resolved':'pending'):'intro';
    if(ticket){
      el('ticket-label').textContent='CHAMADO '+String(ticket.number).padStart(2,'0')+' / '+state.total+' · '+ticket.aluno;
      el('ticket-question').textContent=ticket.queixa;
      el('route-upper').textContent=ticket.alto;
      el('route-lower').textContent=ticket.chao;
    }else if(feedback){
      el('ticket-label').textContent='CHAMADO '+String(feedback.number).padStart(2,'0')+' / '+state.total;
      el('ticket-question').textContent=feedback.correct?'Resolvido! '+feedback.solution+' · +1,0 na nota':'Pendente. A solução era '+feedback.solution.toLocaleLowerCase('pt-BR')+'.';
    }else{
      el('ticket-label').textContent='PLANTÃO DO CAMPUS';
      el('ticket-question').textContent='O primeiro aluno está logo à frente.';
    }
    el('ticket-announce').textContent=ticket ?
      ticket.aluno+'. '+ticket.queixa+' Pular: '+ticket.alto+'. Chão: '+ticket.chao+'.' :
      feedback ? el('ticket-question').textContent : '';
  }
  function gameStatus(state){
    showTicket(state);
    const pct=Math.floor(state.progress*100);
    const key=[state.score,state.students,state.lives,pct,state.zone,state.mode,state.grade].join('/');
    if(key===lastStats)return;
    lastStats=key;
    el('score').textContent=format(state.score);
    el('grade').textContent=state.grade+',0';
    el('students').textContent=String(state.students).padStart(2,'0');
    el('percent').textContent=pct+'%';el('distance').value=pct;
    el('hearts').setAttribute('aria-label',state.lives===1?'1 vida':'0 vidas');
    Array.from(el('hearts').children).forEach((heart,i)=>heart.classList.toggle('empty',i>=state.lives));
    el('place').textContent=zones[state.zone]||zones[0];
  }
  function present(state) {
    const mode=paused?'pause':state.mode;
    ArcadeAudio.setMode(mode,state.lives===1);
    if(mode===oldScreen)return;
    oldScreen=mode;
    cabinet.dataset.mode=mode;
    const menu=mode==='menu',end=['won','lost','unqualified'].includes(mode),overlay=menu||end||paused;
    el('read-ticket').textContent=paused?'Retomar corrida':'Pausar para ler';
    el('ticket-panel').hidden=mode!=='run'&&mode!=='pause';
    splash.hidden=!overlay;shade.hidden=!overlay;
    el('title').hidden=!menu;el('state-title').hidden=menu;
    el('pause').hidden=mode!=='run';el('back').hidden=menu||!overlay;
    el('result').hidden=!end;
    const text={
      menu:['','Resolva 7 dos 10 chamados do campus para ganhar o troféu Reclame AQUI.','Iniciar corrida','AGUARDANDO INÍCIO'],
      pause:['Corrida pausada','Tudo pronto para voltar ao campus?','Continuar','EM PAUSA'],
      won:['Troféu conquistado!', 'Você resolveu '+state.grade+' chamados e levou o prêmio Reclame AQUI.','Jogar novamente','VITÓRIA'],
      unqualified:['Escapou por pouco!', 'Você chegou ao fim do campus. '+(state.goal-state.grade===1?'Faltou resolver 1 chamado':'Faltou resolver mais '+(state.goal-state.grade)+' chamados')+' para ganhar o troféu.','Tentar novamente','SEM TROFÉU'],
      lost:['Game Over','O alien alcançou você no campus.','Tentar novamente','GAME OVER']
    }[mode];
    if(text){
      el('state-title').textContent=text[0];el('blurb').textContent=text[1];
      el('play').querySelector('span').textContent=ready?text[2]:'Carregando';
      el('status').textContent=text[3];
    }else{
      el('status').textContent=({run:'CORRIDA EM ANDAMENTO',abduction:'ABDUÇÃO EM CURSO',celebration:'TROFÉU CONQUISTADO'})[mode];
    }
    if(end){saveBest(state.score);el('result').textContent='Nota '+state.grade+',0 · '+state.score+' pontos';}
    if(!menu)el('announce').textContent=end?text[0]+'. '+el('result').textContent:el('status').textContent;
  }
  function play(){
    if(!ready)return;
    ArcadeAudio.activate();
    if(paused){paused=false;}else{Runner.start();window.gameSound('start');}
    present(Runner.snapshot());el('play').blur();
  }
  function togglePause(){
    if(Runner.snapshot().mode!=='run')return;
    paused=!paused;
    Runner.release();
    present(Runner.snapshot());
    if(paused)el('play').focus({preventScroll:true});
    else if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
  }
  el('play').addEventListener('click',play);
  el('pause').addEventListener('click',togglePause);
  el('read-ticket').addEventListener('click',togglePause);
  el('back').addEventListener('click',()=>{paused=false;Runner.menu();present(Runner.snapshot());});
  function soundLabel(){const on=ArcadeAudio.enabled;el('sound').setAttribute('aria-pressed',String(on));
    const label=on?'Som ligado':'Som desligado';el('sound').setAttribute('aria-label',label);
    el('sound').querySelector('span').textContent=label;el('sound').querySelector('i').innerHTML=ArcadeIcon(on?'volume':'mute');}
  el('sound').addEventListener('click',()=>{ArcadeAudio.toggle();soundLabel();});soundLabel();
  const exit=document.createElement('button');exit.className='exit-screen';exit.innerHTML='<i>'+ArcadeIcon('compress')+'</i>';
  exit.setAttribute('aria-label','Sair da tela cheia');exit.title='Sair da tela cheia';exit.hidden=true;cabinet.append(exit);
  function fullscreenChanged(){
    const active=!!document.fullscreenElement||cabinet.classList.contains('expanded');
    el('expand').setAttribute('aria-pressed',String(active));exit.hidden=!active;resize();
  }
  async function toggleScreen(){
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(cabinet.classList.contains('expanded'))cabinet.classList.remove('expanded');
    else try{await cabinet.requestFullscreen();}catch{cabinet.classList.add('expanded');}
    fullscreenChanged();
  }
  el('expand').addEventListener('click',toggleScreen);exit.addEventListener('click',toggleScreen);
  document.addEventListener('fullscreenchange',fullscreenChanged);
  document.addEventListener('keydown',event=>{
    if(!ready||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return;
    const mode=Runner.snapshot().mode;
    if(event.code==='Escape'){
      if(cabinet.classList.contains('expanded')){cabinet.classList.remove('expanded');fullscreenChanged();}
      else togglePause();
    }else if(event.code==='KeyR'&&['lost','won','unqualified'].includes(mode))play();
    else if(['Space','ArrowUp','KeyW'].includes(event.code)){
      if(event.target.closest?.('button'))return;
      event.preventDefault();
      if(mode==='run'&&!paused){ArcadeAudio.activate();Runner.jump();}
      else if(mode==='menu'||paused||['lost','won','unqualified'].includes(mode))play();
    }
  });
  document.addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))Runner.release();});
  view.addEventListener('pointerdown',e=>{
    if(e.target.closest('button')||paused||Runner.snapshot().mode!=='run'||!e.isPrimary)return;
    e.preventDefault();view.setPointerCapture(e.pointerId);ArcadeAudio.activate();Runner.jump();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,()=>Runner.release());
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&Runner.snapshot().mode==='run')togglePause();lastTime=0;});
  function poster(w,h,t,mode){
    ctx.clearRect(0,0,w,h);
    const narrow=w/h<1.8,feet=h*.947;
    const heroX=w*(narrow?.84:.75),alienX=w*(narrow?.63:.55),height=h*(narrow?.32:.41);
    if(mode==='won'){
      // Keep the observatory visible while bringing the raised trophy into the foreground.
      ctx.fillStyle='rgba(22,15,37,.66)';
      ctx.fillRect(0,0,w,h);
      const closeupHeight=h*(narrow?1.13:1.24);
      Actors.drawHero(ctx,w*(narrow?.76:.74),h*.09+closeupHeight*1.04,closeupHeight,'win',t);
      return;
    }
    const glow=(x,y,rx,ry,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();};
    if(mode!=='menu')glow(heroX,feet,height*.28,2.4,'#21192f75');
    if(mode==='unqualified'){
      Actors.drawHero(ctx,heroX,feet,height*1.4,'front',t);
    }else if(mode==='lost'){
      Actors.drawUfo(ctx,heroX,h*.32,height,t);
      Actors.drawHero(ctx,heroX,h*.68,height*.68,'abduct',t,0);
    }else{
      glow(alienX,feet,height*.16,2,'#21192f68');
      Actors.drawAlien(ctx,alienX,feet-3+Math.sin(t*3)*1.5,height*.61,t);
      const portraitHeight=h*(narrow?1.06:1.37);
      Actors.drawHero(ctx,w*(narrow?.83:.76),h*.10+portraitHeight,portraitHeight,'front',t);
      // Pollen catches the warm light just above the foreground footpath.
      for(let i=0;i<20;i++){
        const x=(i*67+t*(3+i%4))%(w+5),y=h*(.43+.45*((i*17)%31)/31)+4*Math.sin(t+i);
        ctx.fillStyle='rgba(255,224,163,'+(.35+.28*Math.sin(t*2+i))+')';ctx.fillRect(Math.round(x),Math.round(y),1,1);
      }
    }
  }
  function frame(now){
    const dt=lastTime?Math.min((now-lastTime)/1000,.08):0;lastTime=now;
    if(!paused){clock+=dt;Runner.update(dt);}
    const state=Runner.snapshot(),w=logicalWidth,h=logicalHeight;
    present(state);gameStatus(state);
    if(['menu','lost','won','unqualified'].includes(state.mode))poster(w,h,clock,state.mode);
    else {Campus.draw(ctx,w,h,state.scroll,clock,state.zone);Runner.draw(ctx,w,h,clock);}
    requestAnimationFrame(frame);
  }
  const scenery=new Image();scenery.src='assets/world/campus.webp';
  Promise.all([Actors.ready,Runner.ready,scenery.decode().catch(()=>{})]).then(()=>{
    ready=true;el('play').disabled=false;requestAnimationFrame(frame);
  }).catch(()=>{el('blurb').textContent='Não foi possível carregar a arte do jogo. Reabra a página para tentar de novo.';});
})();
