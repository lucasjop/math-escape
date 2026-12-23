window.MathEscapeGame={
 state:{player:"Explorador",level:"facil",score:0,items:[],examined:[],puzzleSolved:false,sound:true,music:false},
 start(player,level){
  this.stopMusic();
  if(window.MathEscapePhase1Game){MathEscapePhase1Game.solved=[];MathEscapePhase1Game.finished=false;}
  if(window.MathEscapePhase2Game){MathEscapePhase2Game.solved=[];MathEscapePhase2Game.finished=false;}
  if(window.MathEscapePhase3Game){MathEscapePhase3Game.solved=[];MathEscapePhase3Game.finished=false;}
  if(window.MathEscapePhase4Game){MathEscapePhase4Game.solved=[];MathEscapePhase4Game.finished=false;}
  if(window.MathEscapePhase5Game){MathEscapePhase5Game.solved=[];MathEscapePhase5Game.finished=false;}
  this.state={player:player||"Explorador",level,score:0,items:[],examined:[],puzzleSolved:false,sound:true,music:false};
  document.getElementById("header-player").textContent=this.state.player;this.syncAudioButtons();this.refresh();
  GameUI.showScreen("hall-screen");
  GameUI.modal({eyebrow:"PRÓLOGO · O GRANDE SALÃO",title:`Bem-vindo, ${this.state.player}!`,symbol:"🏛️",content:`<p>${MathEscapeChallenges.levels[level].welcome}</p><p>Explore a escrivaninha, o livro deslocado e o mapa escondido. Depois, examine a porta e tente descobrir o código.</p><div class="note">Cada descoberta acrescenta um item ao inventário. Leia as pistas com atenção: elas serão úteis para abrir a primeira passagem.</div>`,actions:[{label:"Começar a explorar",primary:true}]});
 },
 addItem(item){if(this.state.items.some(x=>x.id===item.id))return false;this.state.items.push(item);return true;},
 examine(key){
  const data=MathEscapeChallenges.objects[key];if(!data)return;
  if(key==="door"){this.tryDoor();return;}
  if(this.state.examined.includes(key)){GameUI.modal({title:data.title,symbol:data.symbol,content:`<p>Você já examinou este objeto. Vale a pena reler a pista:</p><div class="note">${data.text}</div>`,actions:[{label:"Voltar",primary:true}]});return;}
  this.state.examined.push(key);const fresh=this.addItem(data.item);if(fresh)this.state.score+=data.points;
  document.getElementById("story-text").textContent=data.story;this.refresh();this.tone(600,.12);
  GameUI.modal({eyebrow:"NOVA DESCOBERTA",title:data.title,symbol:data.symbol,content:`<p>${data.text}</p>${fresh?`<div class="note">✦ Item encontrado: <strong>${data.item.name}</strong><br>+${data.points} pontos</div>`:"<div class='note'>Este item já está no inventário.</div>"}`,actions:[{label:"Continuar explorando",primary:true}]});
 },
 tryDoor(){
  if(!this.state.items.some(x=>x.id==="scroll")){
   GameUI.modal({title:"A fechadura permanece silenciosa",symbol:"🔒",content:"<p>Você ainda não encontrou a pista necessária. Examine a escrivaninha: há um pergaminho com uma sequência numérica.</p>",actions:[{label:"Procurar a pista",primary:true,onClick:()=>this.examine("desk")}]});return;
  }
  const hint=this.state.level==="facil"?"Observe quanto se acrescenta de um termo para o seguinte.":this.state.level==="medio"?"Compare as diferenças entre termos consecutivos.":"A sequência é uma progressão aritmética. Determine sua razão.";
  GameUI.modal({eyebrow:"PRIMEIRO MECANISMO",title:"O código da porta",symbol:"🔐",content:`<p>No pergaminho está a sequência:</p><div class="note" style="text-align:center;font-size:22px;letter-spacing:4px">4 · 8 · 12 · 16 · ?</div><p>Qual número completa a sequência? Digite sua resposta para testar a fechadura.</p><input id="door-answer" class="code-input" inputmode="numeric" maxlength="3" placeholder="?" aria-label="Resposta numérica"><div class="feedback">Dica disponível: ${hint}</div><p id="door-feedback" aria-live="polite"></p>`,actions:[{label:"Usar dica (-10 pontos)",onClick:()=>this.showHint()},{label:"Testar código",primary:true,onClick:()=>this.checkDoor()}]});
 },
 showHint(){this.state.score=Math.max(0,this.state.score-10);this.refresh();GameUI.modal({title:"Uma pista para pensar",symbol:"💡",content:"<p>Observe a diferença entre dois números vizinhos. O que acontece de 4 para 8? E de 8 para 12?</p><div class='note'>A dica orienta seu raciocínio, mas não revela o código.</div>",actions:[{label:"Voltar à fechadura",primary:true,onClick:()=>this.tryDoor()}]});},
 checkDoor(){
  const input=document.getElementById("door-answer");const answer=input?.value.trim();
  if(answer==="20"){
   this.state.puzzleSolved=true;this.state.score+=100;this.refresh();document.getElementById("story-text").textContent="A fechadura se abriu! Uma passagem estreita revela o caminho para a Sala dos Números.";
   this.tone(880,.25);
   GameUI.modal({eyebrow:"ENIGMA RESOLVIDO",title:"A primeira passagem foi aberta!",symbol:"✨",content:"<p>Correto! A sequência aumenta de quatro em quatro: 4, 8, 12, 16, 20.</p><div class='note'>Você conquistou 100 pontos. A biblioteca reconheceu sua primeira descoberta matemática!</div><p>Você acaba de desbloquear a Fase 1 – O Código Numérico.</p>",actions:[{label:"Entrar na Sala dos Números",primary:true,onClick:()=>this.openPhase1()}]});
  }else{
   GameUI.modal({title:"Ainda não foi desta vez",symbol:"🧩",content:"<p>O mecanismo não respondeu. Isso não significa que sua ideia esteja distante: releia os números e procure uma regularidade.</p><div class='note'>Tente observar o que precisa ser acrescentado a cada termo para chegar ao próximo.</div>",actions:[{label:"Tentar novamente",primary:true,onClick:()=>this.tryDoor()}]});
  }
 },
 openPhase1(){
  document.getElementById("phase-player").textContent=this.state.player;
  document.getElementById("phase-score").textContent=this.state.score;
  GameUI.showScreen("phase1-screen");
  MathEscapePhase1Game.render();
 },
 refresh(){
  GameUI.updateInventory(this.state.items);document.getElementById("score-value").textContent=this.state.score;document.getElementById("clue-count").textContent=this.state.items.length;document.getElementById("puzzle-status").textContent=this.state.puzzleSolved?"Sim":"Não";
  const count=this.state.examined.length;document.getElementById("progress-fill").style.width=`${(count/3)*100}%`;document.getElementById("progress-text").textContent=`${count} de 3 descobertas`;
 },
 tone(freq=440,duration=.1){if(!this.state.sound)return;try{const ctx=new(window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=freq;gain.gain.setValueAtTime(.04,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration);osc.onended=()=>ctx.close();}catch(e){}},
 syncAudioButtons(){
  const soundIds=["sound-toggle","phase-sound","phase2-sound","phase3-sound","phase4-sound","phase5-sound"];
  soundIds.forEach(id=>{const el=document.getElementById(id);if(el){el.textContent=this.state.sound?"🔊":"🔇";el.setAttribute("aria-pressed",String(this.state.sound));}});
  const musicIds=["music-toggle","phase1-music","phase2-music","phase3-music","phase4-music","phase5-music"];
  musicIds.forEach(id=>{const el=document.getElementById(id);if(el){el.textContent=this.state.music?"♫":"♪";el.setAttribute("aria-pressed",String(this.state.music));}});
 },
 toggleSound(){this.state.sound=!this.state.sound;this.syncAudioButtons();},
 stopMusic(){
  if(!this.musicNodes)return;
  if(this.musicNodes.timer)clearInterval(this.musicNodes.timer);
  this.musicNodes.oscillators.forEach(o=>{try{o.stop()}catch(e){}});
  this.musicNodes.ctx.close();this.musicNodes=null;
 },
 toggleMusic(){
  this.state.music=!this.state.music;
  if(this.state.music){
   try{
    const ctx=new(window.AudioContext||window.webkitAudioContext)();
    const master=ctx.createGain();master.gain.value=.012;master.connect(ctx.destination);
    const a=ctx.createOscillator(),b=ctx.createOscillator();a.type="sine";b.type="triangle";
    a.connect(master);b.connect(master);a.start();b.start();
    const notes=[220,261.63,293.66,329.63,261.63,196];let i=0;
    const play=()=>{const f=notes[i%notes.length];a.frequency.setTargetAtTime(f,ctx.currentTime,.18);b.frequency.setTargetAtTime(f*1.5,ctx.currentTime,.18);i++;};
    play();const timer=setInterval(play,900);this.musicNodes={ctx,master,oscillators:[a,b],timer};
   }catch(e){this.state.music=false;}
  }else this.stopMusic();
  this.syncAudioButtons();
 }
};