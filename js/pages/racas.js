import '../../css/style.css';
import { verificarAutenticacao } from '../lib/auth.js';
import { renderLayout } from '../ui/layout.js';
import { buscarRacas } from '../lib/dogapi.js';
import Swal from 'sweetalert2';

const POR_PAGINA = 12;
let todasRacas = [];
let racasFiltradas = [];
let paginaAtual = 1;

(async () => {
  const user = await verificarAutenticacao();
  if (!user) return;

  await renderLayout(document.getElementById('layout-root'), 'Raças');
  await carregarRacas();
  configurarEventos();
})();

async function carregarRacas() {
  const lista = document.getElementById('lista-racas');

  // Spinner de carregamento
  lista.innerHTML = `
    <div class="col-span-full flex flex-col items-center py-16 text-bark-400 gap-3">
      <div class="w-10 h-10 border-4 border-paw-200 border-t-paw-500 rounded-full animate-spin"></div>
      <p class="text-sm font-medium">Carregando raças e imagens...</p>
      <p class="text-xs text-bark-300">Isso pode levar alguns segundos na primeira vez.</p>
    </div>`;

  try {
    todasRacas = await buscarRacas();
    racasFiltradas = [...todasRacas];

    // Popula filtro de grupos
    const grupos = [...new Set(todasRacas.map(r => r.breed_group).filter(Boolean))].sort();
    const select = document.getElementById('filtro-grupo');
    grupos.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      select.appendChild(opt);
    });

    renderRacas();
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Erro ao carregar raças', text: err.message });
  }
}

function configurarEventos() {
  let debounce;
  document.getElementById('busca-raca')?.addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { aplicarFiltros(); }, 300);
  });

  document.getElementById('filtro-grupo')?.addEventListener('change', () => aplicarFiltros());

  document.getElementById('btn-anterior-racas')?.addEventListener('click', () => {
    if (paginaAtual > 1) { paginaAtual--; renderRacas(); }
  });
  document.getElementById('btn-proxima-racas')?.addEventListener('click', () => {
    const total = Math.ceil(racasFiltradas.length / POR_PAGINA);
    if (paginaAtual < total) { paginaAtual++; renderRacas(); }
  });

  document.getElementById('fechar-modal-raca')?.addEventListener('click', () => {
    document.getElementById('modal-raca').classList.add('hidden');
  });
}

function aplicarFiltros() {
  const busca = document.getElementById('busca-raca').value.toLowerCase().trim();
  const grupo = document.getElementById('filtro-grupo').value;

  racasFiltradas = todasRacas.filter(r => {
    const nomeOk = !busca || r.name.toLowerCase().includes(busca);
    const grupoOk = !grupo || r.breed_group === grupo;
    return nomeOk && grupoOk;
  });

  paginaAtual = 1;
  renderRacas();
}

function renderRacas() {
  const lista = document.getElementById('lista-racas');
  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const pagina = racasFiltradas.slice(inicio, inicio + POR_PAGINA);
  const totalPags = Math.max(1, Math.ceil(racasFiltradas.length / POR_PAGINA));

  if (!pagina.length) {
    lista.innerHTML = `
      <div class="col-span-full text-center py-12 text-bark-400">
        <div class="text-5xl mb-3">🔍</div>
        <p class="text-sm">Nenhuma raça encontrada.</p>
      </div>`;
    document.getElementById('paginacao-racas').classList.add('hidden');
    return;
  }

  lista.innerHTML = pagina.map(raca => {
    const imgUrl = raca.image?.url;
    const vida = raca.life_span || '—';
    const peso = raca.weight?.metric ? `${raca.weight.metric} kg` : '—';
    const grupo = raca.breed_group || 'Sem grupo';

    return `
      <div onclick="verDetalhes(${raca.id})" class="card card-hover cursor-pointer flex flex-col">
        <div class="w-full h-40 rounded-3xl bg-paw-50 flex items-center justify-center text-4xl mb-4 overflow-hidden">
          ${imgUrl
            ? `<img
                src="${imgUrl}"
                alt="${raca.name}"
                class="w-full h-full object-cover"
                loading="lazy"
                onerror="this.style.display='none'; this.parentElement.textContent='🐕'"
              />`
            : '🐕'}
        </div>
        <h3 class="font-display font-bold text-bark-900 mb-1">${raca.name}</h3>
        <span class="badge bg-paw-100 text-paw-700 mb-2 self-start">${grupo}</span>
        <div class="text-xs text-bark-500 flex gap-3 mt-auto">
          <span>⏳ ${vida}</span>
          <span>⚖️ ${peso}</span>
        </div>
      </div>`;
  }).join('');

  // Paginação
  const pag = document.getElementById('paginacao-racas');
  if (racasFiltradas.length <= POR_PAGINA) { pag.classList.add('hidden'); return; }
  pag.classList.remove('hidden');
  document.getElementById('info-pagina-racas').textContent = `Página ${paginaAtual} de ${totalPags}`;
  document.getElementById('btn-anterior-racas').disabled = paginaAtual <= 1;
  document.getElementById('btn-proxima-racas').disabled = paginaAtual >= totalPags;
}

window.verDetalhes = (id) => {
  const raca = todasRacas.find(r => r.id === id);
  if (!raca) return;

  document.getElementById('modal-raca-nome').textContent = raca.name;

  const imgUrl = raca.image?.url;
  const temperamento = raca.temperament || 'Não informado';
  const vida = raca.life_span || '—';
  const peso = raca.weight?.metric ? `${raca.weight.metric} kg` : '—';
  const altura = raca.height?.metric ? `${raca.height.metric} cm` : '—';
  const grupo = raca.breed_group || '—';
  const origem = raca.origin || '—';

  document.getElementById('modal-raca-conteudo').innerHTML = `
    ${imgUrl
      ? `<img
          src="${imgUrl}"
          alt="${raca.name}"
          class="w-full h-56 object-cover rounded-3xl mb-5"
          onerror="this.style.display='none'"
        />`
      : ''}
    <div class="grid grid-cols-2 gap-3 mb-4">
      ${info('Grupo', grupo)}
      ${info('Origem', origem)}
      ${info('Expectativa de vida', vida)}
      ${info('Peso', peso)}
      ${info('Altura', altura)}
    </div>
    <div>
      <p class="label">Temperamento</p>
      <p class="text-sm text-bark-700">${temperamento}</p>
    </div>
    ${raca.bred_for ? `<div class="mt-3"><p class="label">Criado para</p><p class="text-sm text-bark-700">${raca.bred_for}</p></div>` : ''}
  `;

  document.getElementById('modal-raca').classList.remove('hidden');
};

function info(label, valor) {
  return `
    <div class="bg-paw-50 rounded-2xl p-3">
      <p class="text-xs text-bark-500 mb-0.5">${label}</p>
      <p class="text-sm font-medium text-bark-800">${valor}</p>
    </div>`;
}
