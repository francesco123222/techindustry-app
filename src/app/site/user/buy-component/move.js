let arrastando = false;
let posX = 0, posY = 0;
let elementoAtual = null;

function aoMoverMouse(e) {
  if (!arrastando || !elementoAtual) return;
  elementoAtual.style.left = `${e.clientX - posX}px`;
  elementoAtual.style.top = `${e.clientY - posY}px`;
}

function aoSoltarMouse() {
  arrastando = false;
  elementoAtual = null;

  if (typeof document !== 'undefined') {
    document.removeEventListener('mousemove', aoMoverMouse);
    document.removeEventListener('mouseup', aoSoltarMouse);
  }
}

export function inicializarMovimento(container, eventoInicial) {
  if (typeof document === 'undefined' || !container) return;

  arrastando = true;
  elementoAtual = container;

  const rect = container.getBoundingClientRect();

  posX = eventoInicial.clientX - rect.left;
  posY = eventoInicial.clientY - rect.top;

  container.style.position = 'fixed';
  container.style.right = 'auto';
  container.style.bottom = 'auto';
  container.style.transform = 'none';
  container.style.margin = '0';

  container.style.left = `${rect.left}px`
  container.style.top = `${rect.top}px`

  document.addEventListener('mousemove', aoMoverMouse);
  document.addEventListener('mouseup', aoSoltarMouse);
}
