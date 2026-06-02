import"./supabase-BqK3nvqU.js";import{v as y}from"./auth-Ck97xzS1.js";import{r as E}from"./layout-CdTCF5KL.js";import{b as $}from"./dogapi--z8e69e4.js";import{S as w}from"./sweetalert2.esm.all-0Z_61IYw.js";const p=12;let u=[],c=[],o=1;(async()=>await y()&&(await E(document.getElementById("layout-root"),"Raças"),await I(),B()))();async function I(){const t=document.getElementById("lista-racas");t.innerHTML=`
    <div class="col-span-full flex flex-col items-center py-16 text-bark-400 gap-3">
      <div class="w-10 h-10 border-4 border-paw-200 border-t-paw-500 rounded-full animate-spin"></div>
      <p class="text-sm font-medium">Carregando raças e imagens...</p>
      <p class="text-xs text-bark-300">Isso pode levar alguns segundos na primeira vez.</p>
    </div>`;try{u=await $(),c=[...u];const e=[...new Set(u.map(a=>a.breed_group).filter(Boolean))].sort(),n=document.getElementById("filtro-grupo");e.forEach(a=>{const r=document.createElement("option");r.value=a,r.textContent=a,n.appendChild(r)}),f()}catch(e){w.fire({icon:"error",title:"Erro ao carregar raças",text:e.message})}}function B(){var e,n,a,r,s;let t;(e=document.getElementById("busca-raca"))==null||e.addEventListener("input",i=>{clearTimeout(t),t=setTimeout(()=>{x()},300)}),(n=document.getElementById("filtro-grupo"))==null||n.addEventListener("change",()=>x()),(a=document.getElementById("btn-anterior-racas"))==null||a.addEventListener("click",()=>{o>1&&(o--,f())}),(r=document.getElementById("btn-proxima-racas"))==null||r.addEventListener("click",()=>{const i=Math.ceil(c.length/p);o<i&&(o++,f())}),(s=document.getElementById("fechar-modal-raca"))==null||s.addEventListener("click",()=>{document.getElementById("modal-raca").classList.add("hidden")})}function x(){const t=document.getElementById("busca-raca").value.toLowerCase().trim(),e=document.getElementById("filtro-grupo").value;c=u.filter(n=>{const a=!t||n.name.toLowerCase().includes(t),r=!e||n.breed_group===e;return a&&r}),o=1,f()}function f(){const t=document.getElementById("lista-racas"),e=(o-1)*p,n=c.slice(e,e+p),a=Math.max(1,Math.ceil(c.length/p));if(!n.length){t.innerHTML=`
      <div class="col-span-full text-center py-12 text-bark-400">
        <div class="text-5xl mb-3">🔍</div>
        <p class="text-sm">Nenhuma raça encontrada.</p>
      </div>`,document.getElementById("paginacao-racas").classList.add("hidden");return}t.innerHTML=n.map(s=>{var l,d;const i=(l=s.image)==null?void 0:l.url,v=s.life_span||"—",b=(d=s.weight)!=null&&d.metric?`${s.weight.metric} kg`:"—",g=s.breed_group||"Sem grupo";return`
      <div onclick="verDetalhes(${s.id})" class="card card-hover cursor-pointer flex flex-col">
        <div class="w-full h-40 rounded-3xl bg-paw-50 flex items-center justify-center text-4xl mb-4 overflow-hidden">
          ${i?`<img
                src="${i}"
                alt="${s.name}"
                class="w-full h-full object-cover"
                loading="lazy"
                onerror="this.style.display='none'; this.parentElement.textContent='🐕'"
              />`:"🐕"}
        </div>
        <h3 class="font-display font-bold text-bark-900 mb-1">${s.name}</h3>
        <span class="badge bg-paw-100 text-paw-700 mb-2 self-start">${g}</span>
        <div class="text-xs text-bark-500 flex gap-3 mt-auto">
          <span>⏳ ${v}</span>
          <span>⚖️ ${b}</span>
        </div>
      </div>`}).join("");const r=document.getElementById("paginacao-racas");if(c.length<=p){r.classList.add("hidden");return}r.classList.remove("hidden"),document.getElementById("info-pagina-racas").textContent=`Página ${o} de ${a}`,document.getElementById("btn-anterior-racas").disabled=o<=1,document.getElementById("btn-proxima-racas").disabled=o>=a}window.verDetalhes=t=>{var g,l,d;const e=u.find(h=>h.id===t);if(!e)return;document.getElementById("modal-raca-nome").textContent=e.name;const n=(g=e.image)==null?void 0:g.url,a=e.temperament||"Não informado",r=e.life_span||"—",s=(l=e.weight)!=null&&l.metric?`${e.weight.metric} kg`:"—",i=(d=e.height)!=null&&d.metric?`${e.height.metric} cm`:"—",v=e.breed_group||"—",b=e.origin||"—";document.getElementById("modal-raca-conteudo").innerHTML=`
    ${n?`<img
          src="${n}"
          alt="${e.name}"
          class="w-full h-56 object-cover rounded-3xl mb-5"
          onerror="this.style.display='none'"
        />`:""}
    <div class="grid grid-cols-2 gap-3 mb-4">
      ${m("Grupo",v)}
      ${m("Origem",b)}
      ${m("Expectativa de vida",r)}
      ${m("Peso",s)}
      ${m("Altura",i)}
    </div>
    <div>
      <p class="label">Temperamento</p>
      <p class="text-sm text-bark-700">${a}</p>
    </div>
    ${e.bred_for?`<div class="mt-3"><p class="label">Criado para</p><p class="text-sm text-bark-700">${e.bred_for}</p></div>`:""}
  `,document.getElementById("modal-raca").classList.remove("hidden")};function m(t,e){return`
    <div class="bg-paw-50 rounded-2xl p-3">
      <p class="text-xs text-bark-500 mb-0.5">${t}</p>
      <p class="text-sm font-medium text-bark-800">${e}</p>
    </div>`}
