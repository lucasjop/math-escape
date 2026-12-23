window.MathEscapePhase1Game = {
  solved: [],
  active: null,
  updateStatus() {
    document.querySelectorAll('#phase1-screen .station-card').forEach(card => {
      const done = this.solved.includes(card.dataset.station);
      card.classList.toggle('completed', done);
      const status = document.getElementById('status-' + card.dataset.station);
      if (status) status.textContent = done ? '✓ Mecanismo aberto' : 'Ainda trancado';
    });
    const count = this.solved.length;
    document.getElementById('phase-progress-fill').style.width = (count / 3 * 100) + '%';
    document.getElementById('phase-progress-text').textContent = `${count} de 3 mecanismos`;
    document.getElementById('phase-score').textContent = MathEscapeGame.state.score;
  },
  render() {
    this.solved = this.solved || [];
    document.querySelectorAll('#phase1-screen .station-card').forEach(card => {
      const done = this.solved.includes(card.dataset.station);
      card.classList.toggle('completed', done);
      const status = document.getElementById('status-' + card.dataset.station);
      if (status) status.textContent = done ? '✓ Mecanismo aberto' : 'Ainda trancado';
    });
    const count = this.solved.length;
    document.getElementById('phase-progress-fill').style.width = (count / 3 * 100) + '%';
    document.getElementById('phase-progress-text').textContent = `${count} de 3 mecanismos`;
    document.getElementById('phase-score').textContent = MathEscapeGame.state.score;
    if (count === 3) this.finish();
  },
  open(id) {
    const station = MathEscapePhase1.stations.find(x => x.id === id);
    if (!station) return;
    if (this.solved.includes(id)) {
      GameUI.modal({title:station.title, symbol:'✨', content:'<p>Este mecanismo já foi aberto. Você pode revisitar a sala ou seguir para a próxima etapa da aventura.</p>', actions:[{label:'Voltar',primary:true}]});
      return;
    }
    this.active = id;
    const level = MathEscapePhase1.levelMap[MathEscapeGame.state.level] || 'easy';
    const challenge = station[level];
    const isInput = challenge.type === 'input';
    const choices = isInput ? `<label class="entry-label" for="station-entry">Digite o código descoberto:</label><input id="station-entry" class="code-input" inputmode="numeric" autocomplete="off" placeholder="Código"><button class="button primary full entry-submit" id="station-submit">Testar código</button>` : `<div class="answer-grid">${challenge.a.map((a,i)=>`<button class="answer-option" data-answer="${i}"><span>${String.fromCharCode(65+i)}</span>${a}</button>`).join('')}</div>`;
    GameUI.modal({eyebrow:'DESAFIO MATEMÁTICO', title:station.title, symbol:station.icon,
      content:`<p>${station.intro}</p><div class="note">${challenge.q}</div>${choices}<p id="station-feedback" class="station-feedback" aria-live="polite">${isInput?'Digite sua resposta para testar o mecanismo.':'Escolha uma alternativa para testar sua hipótese.'}</p><button class="hint-link" id="station-hint">💡 Solicitar uma pista (-10 pontos)</button>`,
      actions:[{label:'Fechar',primary:false}]});
    if (isInput) {
      const field=document.getElementById('station-entry');
      document.getElementById('station-submit').addEventListener('click',()=>this.answer(field.value.trim(),challenge));
      field.addEventListener('keydown',e=>{if(e.key==='Enter')this.answer(field.value.trim(),challenge)});
    } else {
      document.querySelectorAll('.answer-option').forEach(btn=>btn.addEventListener('click',()=>this.answer(Number(btn.dataset.answer),challenge)));
    }
    document.getElementById('station-hint').addEventListener('click',()=>this.hint(id,challenge));
  },
  answer(index, challenge) {
    const feedback = document.getElementById('station-feedback');
    if ((challenge.type === 'input' && String(index) === String(challenge.answer)) || (challenge.type !== 'input' && index === challenge.correct)) {
      if (!this.solved.includes(this.active)) {
        this.solved.push(this.active);
        MathEscapeGame.state.score += 150;
        MathEscapeGame.refresh();
        this.updateStatus();
        MathEscapeGame.tone(880,.22);
      }
      const station = MathEscapePhase1.stations.find(x=>x.id===this.active);
      GameUI.modal({eyebrow:'MECANISMO ABERTO',title:'Código decifrado!',symbol:'🔓',content:`<p>${challenge.explain}</p><div class="note">+150 pontos. Você abriu: <strong>${station.title}</strong>.</div><p>Um novo símbolo brilhou na parede. Continue investigando os outros mecanismos.</p>`,actions:[{label:'Continuar',primary:true,onClick:()=>this.render()}]});
    } else {
      if (feedback) feedback.textContent = 'O mecanismo continua fechado. Releia a pista, compare os dados e tente outra estratégia.';
      MathEscapeGame.tone(180,.12);
      document.querySelectorAll('.answer-option').forEach(b=>b.classList.remove('selected'));
      const chosen=document.querySelector(`.answer-option[data-answer="${index}"]`);
      if(chosen) chosen.classList.add('selected');
    }
  },
  hint(id, challenge) {
    MathEscapeGame.state.score = Math.max(0, MathEscapeGame.state.score - 10);
    MathEscapeGame.refresh();
    document.getElementById('phase-score').textContent = MathEscapeGame.state.score;
    const hints = {
      sequence: 'Compare a diferença entre termos consecutivos. A regra se repete ou muda?',
      symbols: 'Substitua cada símbolo pelo valor informado e respeite a ordem das operações.',
      vault: 'Separe as informações por ordem: centena, dezena e unidade.'
    };
    const station=MathEscapePhase1.stations.find(x=>x.id===id);
    GameUI.modal({title:'Uma pista para avançar',symbol:'💡',content:`<p>${hints[id]}</p><div class="note">A pista não revela a resposta. Use-a para construir seu próprio raciocínio.</div>`,actions:[{label:'Voltar ao desafio',primary:true,onClick:()=>this.open(id)}]});
  },
  finish() {
    if (this.finished) return;
    this.finished = true;
    document.getElementById('phase-narrative').textContent='Os três mecanismos foram abertos. Uma passagem iluminada surgiu atrás da estante!';
    GameUI.modal({eyebrow:'FASE 1 CONCLUÍDA',title:'Você dominou o Código Numérico!',symbol:'🏆',content:`<p>Excelente trabalho! Você abriu os três mecanismos da Sala dos Números.</p><div class="note">Pontuação acumulada: <strong>${MathEscapeGame.state.score} pontos</strong>.</div><p>Uma porta se abriu no fundo da sala. A próxima etapa da aventura aguarda por você.</p><p>A Sala da Lógica está liberada. Prepare-se para investigar afirmações, relações e deduções.</p>`,actions:[{label:'Revisitar a Sala dos Números',onClick:()=>GameUI.showScreen('phase1-screen')},{label:'Avançar para a Sala da Lógica',primary:true,onClick:()=>MathEscapePhase2Game.enter()}]});
  }
};
