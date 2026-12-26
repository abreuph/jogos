// Roda uma lista de testes um por vez, deixando a pagina respirar entre eles, e guarda o resultado em LOTE. No console: fila([['golpes ph', () => testaGolpes('ph')]])
'use strict';
const LOTE = { r: [], erros: [], resta: 0 };
addEventListener('error', e => LOTE.erros.push(e.message));
function fila(lista) {
  LOTE.resta += lista.length;
  const roda = async i => {
    if (i >= lista.length) return;
    const [nome, f] = lista[i], t = performance.now(); let r;
    try { r = await f(); } catch (e) { r = 'ERRO ' + (e.stack || e).toString().split('\n').slice(0, 4).join(' | '); }
    LOTE.r.push([nome, r, Math.round(performance.now() - t)]); LOTE.resta--; setTimeout(roda, 0, i + 1);
  };
  setTimeout(roda, 0, 0);
}
