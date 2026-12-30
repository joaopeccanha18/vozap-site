// Demonstração da página inicial. Tudo acontece aqui: nada é enviado.
(() => {
  const audios = [
    ['10:02', '0:09', 'Bom dia! Recebi uma carta ontem e fiquei sem saber o que fazer com ela.'],
    ['10:03', '0:14', 'Ela diz que eu tenho dez dias para responder, mas não explica a partir de quando.'],
    ['10:05', '0:10', 'Outra dúvida: o contrato de trabalho precisa ser o original ou pode ser uma cópia?'],
    ['10:07', '0:06', 'Se puder me ligar hoje depois das três, eu agradeço.'],
  ].map(([hora, duracao, texto]) => ({ hora, duracao, texto, estado: 'parado' }));
  audios[0].estado = 'pronto';
  const $ = (id) => document.getElementById(id);
  let fila = [], ativo = false, copiado = false, colado = '';

  function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  }
  function botao(texto, acao, cheio) {
    const b = el('button', cheio ? 'b cheio' : 'b', texto);
    b.type = 'button';
    b.addEventListener('click', acao);
    return b;
  }
  const baloes = audios.map((a, n) => {
    const balao = el('div', 'balao'), som = el('div', 'som'), onda = el('div', 'onda'), tempo = el('div', 'tempo');
    som.innerHTML = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>';
    for (let i = 0; i < 40; i++) {
      const t = el('i');
      t.style.height = 5 + Math.round(Math.abs(Math.sin(i * (n + 1.7)) * Math.cos(i * .37 + n)) * 21) + 'px';
      onda.append(t);
    }
    som.append(onda);
    tempo.append(el('span', '', a.duracao), el('span', '', a.hora));
    const pe = el('div');
    balao.append(som, tempo, pe);
    $('msgs').append(balao);
    return pe;
  });

  function pedir(lista) {
    lista.forEach((a) => { a.estado = 'fila'; });
    fila.push(...lista);
    if (!ativo) proximo(); else desenhar();
  }
  function proximo() {
    const a = fila.shift();
    ativo = Boolean(a);
    if (a) {
      a.estado = 'rodando';
      setTimeout(() => { a.estado = 'pronto'; proximo(); }, 1000);
    }
    desenhar();
  }
  function copiar() {
    colado = audios.filter((a) => a.estado === 'pronto').map((a) => `[${a.hora}] ${a.texto}`).join('\n\n');
    navigator.clipboard?.writeText(colado).catch(() => {});
    copiado = true;
    desenhar();
    setTimeout(() => { copiado = false; desenhar(); }, 2000);
  }
  function desenhar() {
    audios.forEach((a, i) => {
      if (baloes[i].dataset.estado === a.estado) return;
      baloes[i].dataset.estado = a.estado;
      let e;
      if (a.estado === 'parado') e = botao('Transcrever', () => pedir([a]));
      else if (a.estado === 'pronto') e = el('div', 'texto', a.texto);
      else {
        e = el('div', 'estado', a.estado === 'fila' ? 'Na fila' : 'Transcrevendo…');
        if (a.estado === 'rodando') e.prepend(el('span', 'gira'));
      }
      baloes[i].replaceChildren(e);
    });
    const prontos = audios.filter((a) => a.estado === 'pronto').length;
    const faltam = audios.filter((a) => a.estado === 'parado');
    const itens = [el('span', '', ativo ? 'Transcrevendo…' : prontos === 1 ? '1 áudio transcrito' : `${prontos} áudios transcritos`)];
    if (!ativo && prontos > 1) itens.push(botao(copiado ? 'Copiado' : 'Copiar tudo', copiar, !faltam.length));
    if (!ativo && faltam.length) itens.push(botao(`Transcrever mais ${faltam.length} ${faltam.length === 1 ? 'seguido' : 'seguidos'}`, () => pedir(faltam), true));
    $('barra').replaceChildren(...itens);
    $('colado').className = colado ? 'cheio' : '';
    $('colado').textContent = colado || (faltam.length
      ? 'Transcreva os áudios da conversa e clique em “Copiar tudo”. O texto aparece aqui.'
      : ativo ? 'O texto aparece embaixo de cada áudio.' : 'Agora clique em “Copiar tudo”.');
  }
  desenhar();
})();
