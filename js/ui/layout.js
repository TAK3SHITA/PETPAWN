import { logout, getUsuarioAtual } from '../lib/auth.js';

const BASE = import.meta.env.BASE_URL || './';

const LINKS = [
  { href: `${BASE}pages/inicio.html`,  label: 'Início',    icon: home() },
  { href: `${BASE}pages/pets.html`,    label: 'Meus Pets', icon: pets() },
  { href: `${BASE}pages/vacinas.html`, label: 'Vacinas',   icon: vaccine() },
  { href: `${BASE}pages/racas.html`,   label: 'Raças',     icon: library() },
];

function home() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6"/></svg>`;
}
function pets() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21c-4.418 0-8-3.134-8-7 0-1.38.504-2.716 1.438-3.816C6.368 9.01 7.91 8 9.5 8c.782 0 1.5.267 2.078.714A3.487 3.487 0 0112 9c.318 0 .625-.1.878-.286A3.5 3.5 0 0114.5 8c1.59 0 3.132 1.01 4.062 2.184A5.97 5.97 0 0120 14c0 3.866-3.582 7-8 7z"/><circle cx="8.5" cy="4.5" r="1.5"/><circle cx="15.5" cy="4.5" r="1.5"/><circle cx="5" cy="9" r="1.5"/><circle cx="19" cy="9" r="1.5"/></svg>`;
}
function vaccine() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"/></svg>`;
}
function library() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>`;
}

export async function renderLayout(container, activePage) {
  const user = await getUsuarioAtual();
  const nome = user?.user_metadata?.nome || user?.email?.split('@')[0] || 'Usuário';
  const inicial = nome.charAt(0).toUpperCase();

  const navLinks = LINKS.map(l => {
    const isActive = window.location.pathname.includes(l.href.replace('./', '')) || activePage === l.label;
    return `<a href="${l.href}" class="nav-link ${isActive ? 'active' : ''}">${l.icon}<span>${l.label}</span></a>`;
  }).join('');

  container.innerHTML = `
    <!-- Sidebar -->
    <aside id="sidebar" class="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-bark-100 flex flex-col transform -translate-x-full lg:translate-x-0 transition-transform duration-300">
      <!-- Logo -->
      <div class="flex items-center gap-3 px-6 py-5 border-b border-bark-100">
        <div class="w-10 h-10 bg-paw-500 rounded-2xl flex items-center justify-center text-white font-display font-bold text-lg">🐾</div>
        <span class="font-display font-bold text-xl text-bark-900">PetPaw</span>
      </div>

      <!-- Nav -->
      <nav class="flex-1 px-4 py-6 space-y-1">
        ${navLinks}
      </nav>

      <!-- User -->
      <div class="px-4 py-4 border-t border-bark-100">
        <div class="flex items-center gap-3 mb-3">
          <div class="w-9 h-9 bg-paw-200 rounded-full flex items-center justify-center text-paw-700 font-bold text-sm">${inicial}</div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-bark-800 truncate">${nome}</p>
            <p class="text-xs text-bark-500 truncate">${user?.email || ''}</p>
          </div>
        </div>
        <button id="btn-logout" class="btn-secondary w-full text-sm justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
          Sair
        </button>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div id="sidebar-overlay" class="fixed inset-0 bg-black/40 z-40 hidden lg:hidden"></div>

    <!-- Header mobile -->
    <header class="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-bark-100 px-4 py-3 flex items-center justify-between">
      <button id="menu-toggle" class="p-2 rounded-xl hover:bg-bark-50">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      <span class="font-display font-bold text-lg text-bark-900">🐾 PetPaw</span>
      <div class="w-9"></div>
    </header>
  `;

  // Toggle sidebar mobile
  document.getElementById('menu-toggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.toggle('hidden');
  });
  document.getElementById('sidebar-overlay')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
  });

  // Logout
  document.getElementById('btn-logout')?.addEventListener('click', async () => {
    try { await logout(); } catch (e) { console.error(e); }
  });
}
