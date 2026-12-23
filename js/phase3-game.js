window.MathEscapePhase3Game = {
 solved:[],active:null,finished:false,
 enter(){
  document.getElementById("phase3-player").textContent=MathEscapeGame.state.player;
  document.getElementById("phase3-score").textContent=MathEscapeGame.state.score;
  GameUI.showScreen("phase3-screen");this.render();
 },
 render(){
  document.querySelectorAll("#phase3-screen .lab-card").forEach(card=>{
   const done=this.solved.includes(card.dataset.lab);card.classList.toggle("completed",done);
   const status=document.getElementById("lab-status-"+card.dataset.lab);if(status)status.textContent=done?"✓ Experimento concluído":"Equipamento desligado";
  });
  const n=this.solved.length;document.getElementById("phase3-progress-fill").style.width=(n/3*100)+"%";
  document.getElementById("phase3-progress-text").textContent=`${n} de 3 experimentos`;
  document.getElementById("phase3-score").textContent=MathEscapeGame.state.score;
 },
 open(id){
  const e=MathEscapePhase3.experiments.find(x=>x.id===id);if(!e)return;
  if(this.solved.includes(id)){GameUI.modal({title:e.title,symbol:"✓",content:"<p>Este experimento já foi concluído. Você pode revisitar a explicação.</p>",actions:[{label:"Voltar"}]});return;}
  this.active=id;const level=MathEscapePhase3.levelMap[MathEscapeGame.state.level]||"easy";const c=e[level];
  const extra=c.expr?`<div class="lab-data"><span>EXPRESSÃO<strong>${c.expr}</strong></span></div>`:"";
  GameUI.modal({eyebrow:"EXPERIMENTO MATEMÁTICO",title:e.title,symbol:e.icon,content:`<p>${e.intro}</p><div class="note lab-question">${c.q}${extra}<p><strong>${c.ask||"Qual alternativa apresenta a solução?"}</strong></p></div><div class="answer-grid">${c.a.map((a,i)=>`<button class="answer-option" data-lab-answer="${i}"><span>${String.fromCharCode(65+i)}</span>${a}</button>`).join("")}</div><p id="lab-feedback" class="station-feedback" aria-live="polite">Analise os dados antes de selecionar uma resposta.</p><button class="hint-link" id="lab-hint">💡 Solicitar uma pista (-10 pontos)</button>`,actions:[{label:"Fechar"}]});
  document.querySelectorAll("[data-lab-answer]").forEach(b=>b.addEventListener("click",()=>this.answer(Number(b.dataset.labAnswer),c,e)));
  document.getElementById("lab-hint").addEventListener("click",()=>this.hint(id,c));
 },
 answer(index,c,e){
  if(index===c.correct){
   if(!this.solved.includes(this.active)){this.solved.push(this.active);MathEscapeGame.state.score+=175;MathEscapeGame.refresh();MathEscapeGame.tone(900,.2);}
   this.render();const all=this.solved.length===3;
   GameUI.modal({eyebrow:"EXPERIMENTO CONCLUÍDO",title:all?"O laboratório voltou à vida!":"Equipamento reativado!",symbol:"⚗️",content:`<p>${c.explain}</p><div class="note">+175 pontos. ${e.title} concluído.</div>`,actions:[{label:all?"Concluir a Fase 3":"Continuar experimentos",primary:true,onClick:()=>all?this.finish():this.render()}]});
  }else{
   const f=document.getElementById("lab-feedback");if(f)f.textContent="O resultado não equilibrou o experimento. Confira as operações e tente novamente.";
   MathEscapeGame.tone(180,.12);
  }
 },
 hint(id,c){
  MathEscapeGame.state.score=Math.max(0,MathEscapeGame.state.score-10);MathEscapeGame.refresh();document.getElementById("phase3-score").textContent=MathEscapeGame.state.score;
  GameUI.modal({title:"Uma pista para pensar",symbol:"💡",content:`<p>${c.hint}</p><div class="note">A dica orienta seu raciocínio, mas não revela a alternativa correta.</div>`,actions:[{label:"Voltar ao experimento",primary:true,onClick:()=>this.open(id)}]});
 },
 finish(){
  if(this.finished)return;this.finished=true;
  document.getElementById("phase3-narrative").textContent="O laboratório está novamente em funcionamento. Uma porta geométrica começou a se abrir.";
  GameUI.modal({eyebrow:"FASE 3 CONCLUÍDA",title:"O Laboratório Matemático foi reativado!",symbol:"🏆",content:`<p>Você combinou operações, trabalhou com relações entre quantidades e resolveu uma situação-problema.</p><div class="note">Pontuação acumulada: <strong>${MathEscapeGame.state.score} pontos</strong>.</div><p>Uma porta com símbolos e formas geométricas surgiu no corredor. A próxima etapa será a Fase 4 — A Câmara Geométrica.</p>`,actions:[{label:"Revisitar o laboratório",onClick:()=>GameUI.showScreen("phase3-screen")},{label:"Entrar na Câmara Geométrica",primary:true,onClick:()=>MathEscapePhase4Game.enter()}]});
 }
};