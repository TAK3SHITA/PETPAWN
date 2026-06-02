import{s as m}from"./supabase-BqK3nvqU.js";import{v as x}from"./auth-Ck97xzS1.js";import{r as f}from"./layout-CdTCF5KL.js";import{b as g}from"./dogapi--z8e69e4.js";import{S as h}from"./sweetalert2.esm.all-0Z_61IYw.js";const b="/PETPAWN/";(async()=>{var t,s;const e=await x();if(!e)return;await f(document.getElementById("layout-root"),"Início");const n=((t=e.user_metadata)==null?void 0:t.nome)||((s=e.email)==null?void 0:s.split("@")[0])||"Tutore";document.getElementById("welcome-nome").textContent=`Olá, ${n}! 🐾`;try{const[a,o,d]=await Promise.all([m.from("pets").select("id, nome, raca, foto_url, created_at",{count:"exact"}).eq("user_id",e.id).order("created_at",{ascending:!1}).limit(3),m.from("vacinas").select("id, pet_id, nome_vacina, proxima_dose",{count:"exact"}),g().catch(()=>[])]);if(a.error)throw a.error;const y=(a.data||[]).map(r=>r.id),p=o.count??0,i=new Date;i.setHours(0,0,0,0);const c=(o.data||[]).filter(r=>{if(!r.proxima_dose)return!1;const u=new Date(r.proxima_dose+"T00:00:00"),l=Math.ceil((u-i)/864e5);return l>=0&&l<=30});document.getElementById("stat-total-pets").textContent=a.count??0,document.getElementById("stat-racas").textContent=d.length||"—",document.getElementById("stat-vacinas").textContent=p,c.length&&(document.getElementById("stat-proximas").textContent=c.length,document.getElementById("stat-proximas-label").textContent="Dose(s) nos próx. 30 dias",document.getElementById("card-proximas").classList.add("border-amber-200","bg-amber-50")),v(a.data||[])}catch(a){h.fire({icon:"error",title:"Erro ao carregar dados",text:a.message})}})();function v(e){const n=document.getElementById("lista-pets-recentes");if(!e.length){n.innerHTML=`
      <div class="text-center py-8 text-bark-400">
        <div class="text-4xl mb-2">🐾</div>
        <p class="text-sm">Você ainda não cadastrou nenhum pet.</p>
        <a href="${b}pages/pets.html" class="btn-primary mt-3 inline-flex text-sm">Cadastrar primeiro pet</a>
      </div>`;return}n.innerHTML=e.map(t=>`
    <div class="flex items-center gap-4 p-3 rounded-2xl hover:bg-paw-50 transition-colors">
      <div class="w-12 h-12 rounded-2xl bg-paw-100 flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden">
        ${t.foto_url?`<img src="${t.foto_url}" class="w-full h-full object-cover" alt="${t.nome}" onerror="this.style.display='none';this.parentElement.innerHTML='🐶'" />`:"🐶"}
      </div>
      <div class="flex-1 min-w-0">
        <p class="font-medium text-bark-800 truncate">${t.nome}</p>
        <p class="text-xs text-bark-500 truncate">${t.raca||"Raça não informada"}</p>
      </div>
      <span class="badge bg-paw-100 text-paw-700">Pet</span>
    </div>
  `).join("")}
