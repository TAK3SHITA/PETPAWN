import '../../css/style.css';
import { verificarAutenticacao } from '../lib/auth.js';
import { supabase } from '../lib/supabase.js';
import { renderLayout } from '../ui/layout.js';
import Swal from 'sweetalert2';

const POR_PAGINA = 10;
let paginaAtual = 1;
let totalPaginas = 1;
let buscaAtual = '';
let filtroPetId = '';
let userId = null;
let meusP = []; // cache de pets do usuário

(async () => {
  const user = await verificarAutenticacao();
  if (!user) return;
  userId = user.id;

  await renderLayout(document.getElementById('layout-root'), 'Vacinas');
  await carregarPets();
  await carregarVacinas();
  configurarEventos();
})();

// ─── Pets ──────────────────────────────────────────────────────────────────

async function carregarPets() {
  const { data, error } = await supabase
    .from('pets')
    .select('id, nome')
    .eq('user_id', userId)
    .order('nome');

  if (error) return;
  meusP = data || [];

  // Popula selects
  const optHtml = meusP.map(p => `<option value="${p.id}">${p.nome}</option>`).join('');

  const filtroPet = document.getElementById('filtro-pet');
  filtroPet.innerHTML = `<option value="">Todos os pets</option>${optHtml}`;

  const selectModal = document.getElementById('vacina-pet-id');
  selectModal.innerHTML = `<option value="">Selecione o pet...</option>${optHtml}`;
}

function nomePet(petId) {
  return meusP.find(p => p.id === petId)?.nome || '—';
}

// ─── Vacinas ───────────────────────────────────────────────────────────────

async function carregarVacinas() {
  const tbody = document.getElementById('tabela-vacinas');
  tbody.innerHTML = `<tr><td colspan="6" class="px-5 py-6">
    <div class="skeleton h-10 rounded-xl mb-2"></div>
    <div class="skeleton h-10 rounded-xl mb-2"></div>
    <div class="skeleton h-10 rounded-xl"></div>
  </td></tr>`;

  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const fim = inicio + POR_PAGINA - 1;

  try {
    // Busca os pet_ids do usuário para filtrar no RLS sem join
    const petIds = meusP.map(p => p.id);
    if (!petIds.length) { renderVacinas([]); renderPaginacao(0); return; }

    let query = supabase
      .from('vacinas')
      .select('*', { count: 'exact' })
      .in('pet_id', petIds)
      .order('data_aplicacao', { ascending: false })
      .range(inicio, fim);

    if (filtroPetId) query = query.eq('pet_id', filtroPetId);
    if (buscaAtual)  query = query.ilike('nome_vacina', `%${buscaAtual}%`);

    const { data, count, error } = await query;
    if (error) throw error;

    totalPaginas = Math.max(1, Math.ceil((count || 0) / POR_PAGINA));
    renderVacinas(data || []);
    renderPaginacao(count || 0);
    verificarAlertas(data || []);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Erro ao carregar vacinas', text: err.message });
    tbody.innerHTML = '';
  }
}

function renderVacinas(vacinas) {
  const tbody = document.getElementById('tabela-vacinas');

  if (!vacinas.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-12 text-bark-400">
          <div class="text-4xl mb-2">💉</div>
          <p class="text-sm">${buscaAtual || filtroPetId ? 'Nenhuma vacina encontrada para esse filtro.' : 'Nenhuma vacina cadastrada ainda.'}</p>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = vacinas.map(v => {
    const proximaDose = v.proxima_dose ? formatarData(v.proxima_dose) : '—';
    const status = statusDose(v.proxima_dose);

    return `
      <tr class="border-b border-bark-50 hover:bg-paw-50/40 transition-colors">
        <td class="px-5 py-3 font-medium text-bark-800">${nomePet(v.pet_id)}</td>
        <td class="px-5 py-3">
          <span class="font-medium text-bark-900">${v.nome_vacina}</span>
          ${v.observacoes ? `<p class="text-xs text-bark-400 truncate max-w-[160px]">${v.observacoes}</p>` : ''}
        </td>
        <td class="px-5 py-3 text-bark-600">${formatarData(v.data_aplicacao)}</td>
        <td class="px-5 py-3">
          <span class="badge ${status.classe}">${proximaDose === '—' ? '—' : `${status.icone} ${proximaDose}`}</span>
        </td>
        <td class="px-5 py-3 text-bark-500 text-xs">
          ${v.fabricante || '—'}<br/>
          ${v.lote ? `<span class="text-bark-400">Lote: ${v.lote}</span>` : ''}
        </td>
        <td class="px-5 py-3">
          <div class="flex gap-2 justify-end">
            <button onclick="editarVacina('${v.id}')" class="btn-secondary text-xs px-3 py-1.5">Editar</button>
            <button onclick="excluirVacina('${v.id}', '${v.nome_vacina}')" class="btn-danger text-xs px-3 py-1.5">Remover</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function statusDose(proximaDose) {
  if (!proximaDose) return { icone: '', classe: '' };
  const hoje = new Date();
  hoje.setHours(0,0,0,0);
  const dose = new Date(proximaDose + 'T00:00:00');
  const diffDias = Math.ceil((dose - hoje) / 86400000);

  if (diffDias < 0)  return { icone: '🔴', classe: 'bg-red-100 text-red-700' };
  if (diffDias <= 30) return { icone: '🟡', classe: 'bg-amber-100 text-amber-700' };
  return { icone: '🟢', classe: 'bg-green-100 text-green-700' };
}

function verificarAlertas(vacinas) {
  const box = document.getElementById('alertas-vencimento');
  const lista = document.getElementById('lista-alertas');
  const alertas = vacinas.filter(v => {
    if (!v.proxima_dose) return false;
    const hoje = new Date(); hoje.setHours(0,0,0,0);
    const dose = new Date(v.proxima_dose + 'T00:00:00');
    return Math.ceil((dose - hoje) / 86400000) <= 30;
  });

  if (!alertas.length) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  lista.innerHTML = alertas.map(v => {
    const hoje = new Date(); hoje.setHours(0,0,0,0);
    const dose = new Date(v.proxima_dose + 'T00:00:00');
    const diff = Math.ceil((dose - hoje) / 86400000);
    const texto = diff < 0 ? `vencida há ${Math.abs(diff)} dias` : diff === 0 ? 'vence hoje' : `vence em ${diff} dia(s)`;
    return `<li class="text-xs text-amber-700">• <strong>${nomePet(v.pet_id)}</strong> — ${v.nome_vacina}: <em>${texto}</em></li>`;
  }).join('');
}

function renderPaginacao(total) {
  const pag = document.getElementById('paginacao-vacinas');
  if (total <= POR_PAGINA) { pag.classList.add('hidden'); return; }
  pag.classList.remove('hidden');
  document.getElementById('info-pagina-vacinas').textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  document.getElementById('btn-anterior-vacinas').disabled = paginaAtual <= 1;
  document.getElementById('btn-proxima-vacinas').disabled = paginaAtual >= totalPaginas;
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatarData(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

// ─── Modal ─────────────────────────────────────────────────────────────────

function abrirModal(vacina = null) {
  document.getElementById('modal-vacina-titulo').textContent = vacina ? 'Editar vacina' : 'Nova vacina';
  document.getElementById('vacina-id').value = vacina?.id || '';
  document.getElementById('vacina-pet-id').value = vacina?.pet_id || '';
  document.getElementById('vacina-nome').value = vacina?.nome_vacina || '';
  document.getElementById('vacina-data-aplicacao').value = vacina?.data_aplicacao || '';
  document.getElementById('vacina-proxima-dose').value = vacina?.proxima_dose || '';
  document.getElementById('vacina-fabricante').value = vacina?.fabricante || '';
  document.getElementById('vacina-lote').value = vacina?.lote || '';
  document.getElementById('vacina-obs').value = vacina?.observacoes || '';
  document.getElementById('modal-vacina').classList.remove('hidden');
}

function fecharModal() {
  document.getElementById('modal-vacina').classList.add('hidden');
  document.getElementById('form-vacina').reset();
}

async function salvarVacina(e) {
  e.preventDefault();

  const id          = document.getElementById('vacina-id').value;
  const pet_id      = document.getElementById('vacina-pet-id').value;
  const nome_vacina = document.getElementById('vacina-nome').value.trim();
  const data_aplic  = document.getElementById('vacina-data-aplicacao').value;
  const prox_dose   = document.getElementById('vacina-proxima-dose').value;
  const fabricante  = document.getElementById('vacina-fabricante').value.trim();
  const lote        = document.getElementById('vacina-lote').value.trim();
  const observacoes = document.getElementById('vacina-obs').value.trim();

  if (!pet_id)      { Swal.fire({ icon: 'warning', title: 'Selecione o pet', text: 'Escolha o pet para esta vacina.' }); return; }
  if (!nome_vacina) { Swal.fire({ icon: 'warning', title: 'Nome obrigatório', text: 'Informe o nome da vacina.' }); return; }
  if (!data_aplic)  { Swal.fire({ icon: 'warning', title: 'Data obrigatória', text: 'Informe a data de aplicação.' }); return; }

  const payload = {
    pet_id,
    nome_vacina,
    data_aplicacao: data_aplic,
    proxima_dose:   prox_dose  || null,
    fabricante:     fabricante || null,
    lote:           lote       || null,
    observacoes:    observacoes || null,
  };

  try {
    if (id) {
      const { error } = await supabase.from('vacinas').update(payload).eq('id', id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('vacinas').insert(payload);
      if (error) throw error;
    }

    Swal.fire({ icon: 'success', title: id ? 'Vacina atualizada!' : 'Vacina registrada!', timer: 1200, showConfirmButton: false });
    fecharModal();
    await carregarVacinas();
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Erro ao salvar', text: err.message });
  }
}

// ─── Eventos ───────────────────────────────────────────────────────────────

function configurarEventos() {
  document.getElementById('btn-nova-vacina')?.addEventListener('click', () => abrirModal());
  document.getElementById('fechar-modal-vacina')?.addEventListener('click', fecharModal);
  document.getElementById('cancelar-modal-vacina')?.addEventListener('click', fecharModal);
  document.getElementById('form-vacina')?.addEventListener('submit', salvarVacina);

  document.getElementById('filtro-pet')?.addEventListener('change', (e) => {
    filtroPetId = e.target.value;
    paginaAtual = 1;
    carregarVacinas();
  });

  let debounce;
  document.getElementById('busca-vacina')?.addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      buscaAtual = e.target.value.trim();
      paginaAtual = 1;
      carregarVacinas();
    }, 350);
  });

  document.getElementById('btn-anterior-vacinas')?.addEventListener('click', () => {
    if (paginaAtual > 1) { paginaAtual--; carregarVacinas(); }
  });
  document.getElementById('btn-proxima-vacinas')?.addEventListener('click', () => {
    if (paginaAtual < totalPaginas) { paginaAtual++; carregarVacinas(); }
  });
}

// ─── Global handlers (onclick inline) ─────────────────────────────────────

window.editarVacina = async (id) => {
  const { data, error } = await supabase.from('vacinas').select('*').eq('id', id).single();
  if (error) { Swal.fire({ icon: 'error', title: 'Erro', text: error.message }); return; }
  abrirModal(data);
};

window.excluirVacina = async (id, nome) => {
  const { isConfirmed } = await Swal.fire({
    icon: 'warning',
    title: `Remover "${nome}"?`,
    text: 'Esta ação não poderá ser desfeita.',
    showCancelButton: true,
    confirmButtonText: 'Sim, remover',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#DC2626',
  });
  if (!isConfirmed) return;

  const { error } = await supabase.from('vacinas').delete().eq('id', id);
  if (error) { Swal.fire({ icon: 'error', title: 'Erro ao remover', text: error.message }); return; }

  Swal.fire({ icon: 'success', title: 'Vacina removida', timer: 1000, showConfirmButton: false });
  await carregarVacinas();
};
