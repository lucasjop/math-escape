window.MathEscapePhase2Game = {
 solved:[], active:null, finished:false,
 enter(){
   document.getElementById("phase2-player").textContent=MathEscapeGame.state.player;
   document.getElementById("phase2-score").textContent=MathEscapeGame.state.score;
   GameUI.showScreen("phase2-screen"); this.render();
 },
 render(){
   document.querySelectorAll("#phase2-screen .logic-card").forEach(card=>{
     const done=this.solved.includes(card.dataset.logic);card.classList.toggle("completed",done);
     const s=document.getElementById("logic-status-"+card.dataset.logic);if(s)s.textContent=done?"✓ Enigma resolvido":"Pista não resolvida";
   });
   const n=this.solved.length;document.getElementById("phase2-progress-fill").style.width=(n/3*100)+"%";
   document.getElementById("phase2-progress-text").textContent=`${n} de 3 enigmas`;
   document.getElementById("phase2-score").textContent=MathEscapeGame.state.score;

 },
 open(id){
   const p=MathEscapePhase2.puzzles.find(x=>x.id===id);if(!p)return;
   if(this.solved.includes(id)){GameUI.modal({title:p.title,symbol:"✓",content:"<p>Este enigma já foi resolvido. Você pode revisitar as pistas.</p>",actions:[{label:"Voltar",primary:true}]});return;}
   this.active=id;const level=MathEscapePhase2.levelMap[MathEscapeGame.state.level]||"easy";const c=p[level];
   GameUI.modal({eyebrow:"INVESTIGAÇÃO LÓGICA",title:p.title,symbol:p.icon,
    content:`<p>${p.intro}</p><div class="note logic-question">${c.q}</div><div class="answer-grid">${c.a.map((a,i)=>`<button class="answer-option" data-logic-answer="${i}"><span>${String.fromCharCode(65+i)}</span>${a}</button>`).join("")}</div><p id="logic-feedback" class="station-feedback" aria-live="polite">Compare as pistas antes de escolher.</p><button class="hint-link" id="logic-hint">💡 Solicitar uma pista (-10 pontos)</button>`,
    actions:[{label:"Fechar"}]});
   document.querySelectorAll("[data-logic-answer]").forEach(b=>b.addEventListener("click",()=>this.answer(Number(b.dataset.logicAnswer),c)));
   document.getElementById("logic-hint").addEventListener("click",()=>this.hint(id,c));
 },
 answer(index,c){
   const feedback=document.getElementById("logic-feedback");
   if(index===c.correct){
     if(!this.solved.includes(this.active)){this.solved.push(this.active);MathEscapeGame.state.score+=150;MathEscapeGame.refresh();MathEscapeGame.tone(820,.2);}
     this.render();
     const allDone=this.solved.length===3;
     GameUI.modal({eyebrow:"DEDUÇÃO CONFIRMADA",title:allDone?"As três provas foram vencidas!":"A lógica abriu o caminho!",symbol:"🔓",content:`<p>${c.explain}</p><div class="note">+150 pontos. Sua análise foi registrada no diário.</div>`,actions:[{label:allDone?"Concluir a Fase 2":"Continuar investigação",primary:true,onClick:()=>allDone?this.finish():this.render()}]});
   }else{
     if(feedback)feedback.textContent="Essa conclusão não é sustentada por todas as pistas. Releia as condições e tente novamente.";
     MathEscapeGame.tone(170,.12);
   }
 },
 hint(id,c){
   MathEscapeGame.state.score=Math.max(0,MathEscapeGame.state.score-10);MathEscapeGame.refresh();document.getElementById("phase2-score").textContent=MathEscapeGame.state.score;
   const hints={
     statements:"Monte uma pequena tabela: para cada opção, marque quais afirmações ficam verdadeiras e quais ficam falsas.",
     ordering:"Desenhe as posições em linha e coloque primeiro as relações mais restritivas (por exemplo, 'imediatamente antes').",
     truth:"Traduza cada pista em uma condição e elimine os números que falham em pelo menos uma delas."
   };
   GameUI.modal({title:"Uma pista para pensar",symbol:"💡",content:`<p>${hints[id]}</p><div class="note">A dica orienta o método, mas não entrega a resposta.</div>`,actions:[{label:"Voltar ao enigma",primary:true,onClick:()=>this.open(id)}]});
 },
 finish(){
   if(this.finished)return;this.finished=true;
   document.getElementById("phase2-narrative").textContent="As três provas foram vencidas. Um mecanismo antigo começou a girar na parede.";
   GameUI.modal({eyebrow:"FASE 2 CONCLUÍDA",title:"A Sala da Lógica foi superada!",symbol:"🏆",content:`<p>Você analisou afirmações, organizou informações e testou conclusões com cuidado.</p><div class="note">Pontuação acumulada: <strong>${MathEscapeGame.state.score} pontos</strong>.</div><p>Uma nova passagem se abriu. A próxima etapa será a Fase 3 — O Laboratório Matemático.</p>`,actions:[{label:"Revisitar a Sala da Lógica",onClick:()=>GameUI.showScreen("phase2-screen")},{label:"Entrar no Laboratório",primary:true,onClick:()=>MathEscapePhase3Game.enter()}]});
 }
};