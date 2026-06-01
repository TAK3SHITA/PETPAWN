import '../../css/style.css';
import { verificarAutenticacao } from '../lib/auth.js';
import { supabase } from '../lib/supabase.js';
import { renderLayout } from '../ui/layout.js';
import { buscarRacas } from '../lib/dogapi.js';
import Swal from 'sweetalert2';

const BASE = import.meta.env.BASE_URL || '../';

(async () => {
  const user = await verificarAutenticacao();
  if (!user) return;

  await renderLayout(document.getElementById('layout-root'), 'Início');

  const nome = user.user_metadata?.nome || user.email?.split('@')[0] || 'Tutore';
  document.getElementById('welcome-nome').textContent = `Olá, ${nome}! 🐾`;

  try {
    const [petsRes, vacinasRes, racasData] = await Promise.all([
      supabase
        .from('pets')
        .select('id, nome, raca, foto_url, created_at', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('vacinas')
        .select('id, pet_id, nome_vacina, proxima_dose', { count: 'exact' }),
      buscarRacas().catch(() => []),
    ]);

    if (petsRes.error) throw petsRes.error;

    // Filtra vacinas para os pets do usuário
    const petIds = (petsRes.data || []).map(p => p.id);
    // Se não há pets, count de vacinas = 0
    const totalVacinas = vacinasRes.count ?? 0;

    // Conta vacinas vencendo em 30 dias
    const hoje = new Date(); hoje.setHours(0,0,0,0);
    const proximasVacinas = (vacinasRes.data || []).filter(v => {
      if (!v.proxima_dose) return false;
      const d = new Date(v.proxima_dose + 'T00:00:00');
      const diff = Math.ceil((d - hoje) / 86400000);
      return diff >= 0 && diff <= 30;
    });

    document.getElementById('stat-total-pets').textContent = petsRes.count ?? 0;
    document.getElementById('stat-racas').textContent = racasData.length || '—';
    document.getElementById('stat-vacinas').textContent = totalVacinas;

    if (proximasVacinas.length) {
      document.getElementById('stat-proximas').textContent = proximasVacinas.length;
      document.getElementById('stat-proximas-label').textContent = 'Dose(s) nos próx. 30 dias';
      document.getElementById('card-proximas').classList.add('border-amber-200', 'bg-amber-50');
    }

    renderUltimosPets(petsRes.data || []);
  } catch (err) {
    Swal.fire({ icon: 'error', title: 'Erro ao carregar dados', text: err.message });
  }
})();

function renderUltimosPets(pets) {
  const container = document.getElementById('lista-pets-recentes');

  if (!pets.length) {
    container.innerHTML = `
      <div class="text-center py-8 text-bark-400">
        <div class="text-4xl mb-2">🐾</div>
        <p class="text-sm">Você ainda não cadastrou nenhum pet.</p>
        <a href="${BASE}pages/pets.html" class="btn-primary mt-3 inline-flex text-sm">Cadastrar primeiro pet</a>
      </div>`;
    return;
  }

  container.innerHTML = pets.map(pet => `
    <div class="flex items-center gap-4 p-3 rounded-2xl hover:bg-paw-50 transition-colors">
      <div class="w-12 h-12 rounded-2xl bg-paw-100 flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden">
        ${pet.foto_url ? `<img src="${pet.foto_url}" class="w-full h-full object-cover" alt="${pet.nome}" onerror="this.style.display='none';this.parentElement.innerHTML='🐶'" />` : "🐶"}
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-medium text-bark-800 truncate">${pet.nome}</p>
        <p class="text-xs text-bark-500 truncate">${pet.raca || 'Raça não informada'}</p>
      </div>
      <span class="badge bg-paw-100 text-paw-700">Pet</span>
    </div>
  `).join('');
}
