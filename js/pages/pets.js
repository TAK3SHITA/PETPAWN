import '../../css/style.css';
import { verificarAutenticacao } from '../lib/auth.js';
import { supabase } from '../lib/supabase.js';
import { renderLayout } from '../ui/layout.js';
import Swal from 'sweetalert2';

const POR_PAGINA = 9;
let paginaAtual = 1;
let totalPaginas = 1;
let buscaAtual = '';
let userId = null;

(async () => {
  const user = await verificarAutenticacao();
  if (!user) return;
  userId = user.id;

  await renderLayout(document.getElementById('layout-root'), 'Meus Pets');
  await carregarPets();
  configurarEventos();
})();

function configurarEventos() {
  document.getElementById('btn-novo-pet')?.addEventListener('click', () => abrirModal());
  document.getElementById('fechar-modal')?.addEventListener('click', fecharModal);
  document.getElementById('cancelar-modal')?.addEventListener('click', fecharModal);
  document.getElementById('form-pet')?.addEventListener('submit', salvarPet);
  document.getElementById('btn-anterior')?.addEventListener('click', () => { if (paginaAtual > 1) { paginaAtual--; carregarPets(); } });
  document.getElementById('btn-proxima')?.addEventListener('click', () => { if (paginaAtual < totalPaginas) { paginaAtual++; carregarPets(); } });

  let debounceTimer;
  document.getElementById('busca-pet')?.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      buscaAtual = e.target.value.trim();
      paginaAtual = 1;
      carregarPets();
    }, 350);
  });
}

async function carregarPets() {
  const lista = document.getElementById('lista-pets');
  lista.innerHTML = `<div class="skeleton h-48 rounded-4xl"></div>`.repeat(3);

  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const fim = inicio + POR_PAGINA - 1;

  try {
    let query = supabase
      .from('pets')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(inicio, fim);

    if (buscaAtual) {
      query = query.or(`nome.ilike.%${buscaAtual}%,raca.ilike.%${buscaAtual}%`);
    }

    const { data, count, error } = await query;
    if (error) throw error;

    totalPaginas = Math.max(1, Math.ceil((count || 0) / POR_PAGINA));
    renderPets(data || []);
    renderPaginacao(count || 0);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Erro ao carregar pets', text: err.message });
    lista.innerHTML = '';
  }
}

function renderPets(pets) {
  const lista = document.getElementById('lista-pets');

  if (!pets.length) {
    lista.innerHTML = `
      <div class="col-span-full text-center py-12 text-bark-400">
        <div class="text-5xl mb-3">🐾</div>
        <p class="text-sm">${buscaAtual ? 'Nenhum pet encontrado para essa busca.' : 'Você ainda não cadastrou nenhum pet.'}</p>
      </div>`;
    return;
  }

  lista.innerHTML = pets.map(pet => `
    <div class="card card-hover flex flex-col">
      <!-- Foto -->
      <div class="w-full h-40 rounded-3xl bg-paw-50 flex items-center justify-center text-5xl mb-4 overflow-hidden">
        ${pet.foto_url
          ? `<img src="${pet.foto_url}" alt="${pet.nome}" class="w-full h-full object-cover" onerror="this.style.display='none';this.parentElement.innerHTML='🐶'" />`
          : '🐶'}
      </div>
      <!-- Info -->
      <h3 class="font-display font-bold text-lg text-bark-900">${pet.nome}</h3>
      <p class="text-sm text-bark-500 mb-1">${pet.raca || 'Raça não informada'}</p>
      <div class="flex gap-2 flex-wrap mb-3">
        ${pet.idade != null ? `<span class="badge bg-paw-100 text-paw-700">${pet.idade} ano${pet.idade !== 1 ? 's' : ''}</span>` : ''}
        ${pet.sexo ? `<span class="badge bg-bark-100 text-bark-700">${pet.sexo}</span>` : ''}
      </div>
      ${pet.observacoes ? `<p class="text-xs text-bark-400 mb-3 line-clamp-2">${pet.observacoes}</p>` : ''}
      <!-- Ações -->
      <div class="flex gap-2 mt-auto">
        <button onclick="editarPet('${pet.id}')" class="btn-secondary text-xs flex-1 justify-center">Editar</button>
        <button onclick="inativarPet('${pet.id}', '${pet.nome}')" class="btn-danger text-xs flex-1 justify-center">Remover</button>
      </div>
    </div>
  `).join('');
}

function renderPaginacao(total) {
  const pag = document.getElementById('paginacao');
  const info = document.getElementById('info-pagina');
  const btnAnt = document.getElementById('btn-anterior');
  const btnProx = document.getElementById('btn-proxima');

  if (total <= POR_PAGINA) { pag.classList.add('hidden'); return; }
  pag.classList.remove('hidden');

  info.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  btnAnt.disabled = paginaAtual <= 1;
  btnProx.disabled = paginaAtual >= totalPaginas;
}

function abrirModal(pet = null) {
  document.getElementById('modal-titulo').textContent = pet ? 'Editar pet' : 'Novo pet';
  document.getElementById('pet-id').value = pet?.id || '';
  document.getElementById('pet-nome').value = pet?.nome || '';
  document.getElementById('pet-raca').value = pet?.raca || '';
  document.getElementById('pet-idade').value = pet?.idade ?? '';
  document.getElementById('pet-sexo').value = pet?.sexo || '';
  document.getElementById('pet-foto').value = pet?.foto_url || '';
  document.getElementById('pet-obs').value = pet?.observacoes || '';
  document.getElementById('modal-pet').classList.remove('hidden');
}

function fecharModal() {
  document.getElementById('modal-pet').classList.add('hidden');
  document.getElementById('form-pet').reset();
}

async function salvarPet(e) {
  e.preventDefault();
  const id = document.getElementById('pet-id').value;
  const nome = document.getElementById('pet-nome').value.trim();
  const raca = document.getElementById('pet-raca').value.trim();
  const idadeVal = document.getElementById('pet-idade').value;
  const sexo = document.getElementById('pet-sexo').value;
  const foto_url = document.getElementById('pet-foto').value.trim();
  const observacoes = document.getElementById('pet-obs').value.trim();

  if (!nome) { Swal.fire({ icon: 'warning', title: 'Nome obrigatório', text: 'Informe o nome do pet.' }); return; }

  const payload = {
    nome,
    raca: raca || null,
    idade: idadeVal !== '' ? Number(idadeVal) : null,
    sexo: sexo || null,
    foto_url: foto_url || null,
    observacoes: observacoes || null,
    user_id: userId,
  };

  try {
    if (id) {
      const { error } = await supabase.from('pets').update(payload).eq('id', id).eq('user_id', userId);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('pets').insert(payload);
      if (error) throw error;
    }

    Swal.fire({ icon: 'success', title: id ? 'Pet atualizado!' : 'Pet cadastrado!', timer: 1200, showConfirmButton: false });
    fecharModal();
    carregarPets();
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Erro ao salvar', text: err.message });
  }
}

// Expose to onclick handlers
window.editarPet = async (id) => {
  const { data, error } = await supabase.from('pets').select('*').eq('id', id).single();
  if (error) { Swal.fire({ icon: 'error', title: 'Erro', text: error.message }); return; }
  abrirModal(data);
};

window.inativarPet = async (id, nome) => {
  const { isConfirmed } = await Swal.fire({
    icon: 'warning',
    title: `Remover ${nome}?`,
    text: 'Esta ação não poderá ser desfeita.',
    showCancelButton: true,
    confirmButtonText: 'Sim, remover',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#DC2626',
  });
  if (!isConfirmed) return;

  const { error } = await supabase.from('pets').delete().eq('id', id).eq('user_id', userId);
  if (error) { Swal.fire({ icon: 'error', title: 'Erro ao remover', text: error.message }); return; }

  Swal.fire({ icon: 'success', title: 'Pet removido', timer: 1000, showConfirmButton: false });
  carregarPets();
};
