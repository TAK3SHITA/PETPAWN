import { getUsuarioAtual } from './lib/auth.js';

const BASE = import.meta.env.BASE_URL || './';

(async () => {
  const user = await getUsuarioAtual();
  if (user) {
    window.location.href = `${BASE}pages/inicio.html`;
  } else {
    window.location.href = `${BASE}pages/login.html`;
  }
})();
