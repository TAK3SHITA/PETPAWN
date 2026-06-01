import '../../css/style.css';
import { supabase } from '../lib/supabase.js';
import Swal from 'sweetalert2';

const BASE = import.meta.env.BASE_URL || '../';

// Se já logado, vai pra início
(async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (user) window.location.href = `${BASE}pages/inicio.html`;
})();

// Toggle cadastro
document.getElementById('btn-mostrar-cadastro')?.addEventListener('click', () => {
  document.getElementById('painel-cadastro').classList.toggle('hidden');
});

// ─── Login ─────────────────────────────────────────────────────────────────
document.getElementById('form-login')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const senha = document.getElementById('senha').value;
  const btn   = document.getElementById('btn-entrar');

  btn.disabled    = true;
  btn.textContent = 'Entrando...';

  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });

    if (error) {
      // Trata o erro de e-mail não confirmado com instrução clara
      if (
        error.message.includes('Email not confirmed') ||
        error.message.includes('email_not_confirmed')
      ) {
        await Swal.fire({
          icon: 'warning',
          title: 'E-mail não confirmado',
          html: `
            <p class="text-sm text-gray-600 mb-3">
              Sua conta ainda não foi confirmada. Você tem duas opções:
            </p>
            <ol class="text-sm text-left text-gray-700 space-y-1 list-decimal list-inside">
              <li>Verifique sua caixa de entrada e clique no link de confirmação.</li>
              <li><strong>Recomendado para testes:</strong> No painel do Supabase, vá em
                <em>Authentication → Providers → Email</em> e desative
                <strong>"Confirm email"</strong>. Depois tente entrar novamente.
              </li>
            </ol>`,
          confirmButtonText: 'Entendido',
        });
      } else {
        throw error;
      }

      btn.disabled = false;
      btn.innerHTML = btnEntrarHTML();
      return;
    }

    await Swal.fire({
      icon: 'success',
      title: 'Bem-vindo! 🐾',
      text: 'Login realizado com sucesso.',
      timer: 1200,
      showConfirmButton: false,
    });

    window.location.href = `${BASE}pages/inicio.html`;
  } catch (err) {
    const msg = traduzirErro(err.message);
    Swal.fire({ icon: 'error', title: 'Erro ao entrar', text: msg });
    btn.disabled = false;
    btn.innerHTML = btnEntrarHTML();
  }
});

// ─── Cadastro ──────────────────────────────────────────────────────────────
document.getElementById('form-cadastro')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nome  = document.getElementById('nome-cadastro').value.trim();
  const email = document.getElementById('email-cadastro').value.trim();
  const senha = document.getElementById('senha-cadastro').value;

  if (senha.length < 6) {
    Swal.fire({ icon: 'warning', title: 'Senha curta', text: 'A senha deve ter ao menos 6 caracteres.' });
    return;
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { nome } },
    });
    if (error) throw error;

    // Se o Supabase retornou sessão ativa (confirmação desabilitada),
    // faz login direto sem precisar verificar e-mail
    if (data.session) {
      await Swal.fire({
        icon: 'success',
        title: 'Conta criada! 🐾',
        text: 'Bem-vindo ao PetPaw!',
        timer: 1500,
        showConfirmButton: false,
      });
      window.location.href = `${BASE}pages/inicio.html`;
      return;
    }

    // Confirmação de e-mail ainda habilitada no Supabase
    await Swal.fire({
      icon: 'info',
      title: 'Confirme seu e-mail',
      html: `
        <p class="text-sm text-gray-600">
          Um link de confirmação foi enviado para <strong>${email}</strong>.
          Clique nele para ativar sua conta e depois faça login.
        </p>
        <p class="text-xs text-gray-400 mt-3">
          Dica: se não quiser confirmar e-mail, desative
          <em>"Confirm email"</em> em
          <em>Supabase → Authentication → Providers → Email</em>.
        </p>`,
      confirmButtonText: 'OK',
    });

    document.getElementById('form-cadastro').reset();
    document.getElementById('painel-cadastro').classList.add('hidden');
  } catch (err) {
    const msg = traduzirErro(err.message);
    Swal.fire({ icon: 'error', title: 'Erro ao cadastrar', text: msg });
  }
});

// ─── Helpers ───────────────────────────────────────────────────────────────

function btnEntrarHTML() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/></svg> Entrar`;
}

function traduzirErro(msg) {
  const erros = {
    'Invalid login credentials':     'E-mail ou senha incorretos.',
    'Email not confirmed':            'Confirme seu e-mail antes de entrar.',
    'User already registered':        'Este e-mail já está cadastrado.',
    'Password should be at least 6':  'A senha deve ter ao menos 6 caracteres.',
    'Unable to validate email':       'E-mail inválido.',
    'signup_disabled':                'Novos cadastros estão desabilitados no momento.',
  };
  for (const [key, value] of Object.entries(erros)) {
    if (msg.includes(key)) return value;
  }
  return msg;
}
