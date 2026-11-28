import {api} from '../api.js';import {bs,tabla,modal,confirmar,toast,esc} from '../ui.js';
const DUR=[30,60,90,120],etq=m=>({30:'30 min',60:'1 hora',90:'1 h 30 min',120:'2 horas'}[m]||m+' min');
const hm=s=>s?s.slice(11,16):'—',ms=s=>new Date(s.replace(' ','T')).getTime();
let timer,filtro='todas';
export default async function(el){
  clearInterval(timer);
  el.innerHTML='<p class="cargando">Cargando saunas…</p>';
  async function pintar(){
    const[sa,vs,cl]=await Promise.all([api('/saunas'),api('/ventas'),api('/clientes')]);
    const ahora=Date.now(),est=s=>s.venta_id?(ms(s.fin)<=ahora?'termino':'ocupada'):'libre',n=k=>sa.filter(s=>est(s)===k).length;
    const card=s=>{const e=est(s);
      if(e==='libre')return`<button class="sauna libre" data-s="${s.id}" aria-label="Sauna ${s.numero}, libre. Registrar ingreso"><b>${s.numero}</b><span>Libre</span></button>`;
      const a=ms(s.ingreso),f=ms(s.fin),p=Math.min(100,Math.max(0,(ahora-a)/(f-a)*100)),resto=Math.max(0,Math.ceil((f-ahora)/60000));
      return`<button class="sauna ${e}" data-s="${s.id}" aria-label="Sauna ${s.numero}, ${esc(s.cliente)}, ${e==='termino'?'tiempo cumplido':resto+' minutos restantes'}. Liberar"><b>${s.numero}</b><strong>${esc(s.cliente)}</strong><span>${hm(s.ingreso)} a ${hm(s.fin)}</span><em>${e==='termino'?'Tiempo cumplido':'Quedan '+resto+' min'}</em><i class="prog" style="--p:${p}%"></i></button>`;};
    const stat=(k,t)=>`<button class="stat ${k}" data-f="${k}" aria-pressed="${filtro===k}"><small>${t}</small><b>${n(k)}</b></button>`;
    const grupos=[...new Set(sa.map(s=>s.tipo))].map(t=>{const g=sa.filter(s=>s.tipo===t),v=g.filter(s=>filtro==='todas'||est(s)===filtro);
      return v.length?`<section class="grupo"><div class="grupo-cab"><h2>${t}</h2><p>${bs(g[0].tarifa)} por hora, ${g.filter(s=>est(s)==='libre').length} libres de ${g.length}</p></div><div class="mapa">${v.map(card).join('')}</div></section>`:'';}).join('');
    el.innerHTML=`<header class="cab"><div><h1>Saunas</h1><p class="sub">Toca una sauna libre para registrar el ingreso, u ocupada para liberarla.</p></div></header>
      <div class="stats"><div class="stat dia"><small>Cobrado hoy</small><b>${bs(vs.reduce((a,v)=>a+v.monto,0))}</b></div>${stat('libre','Libres')}${stat('ocupada','Ocupadas')}${stat('termino','Por liberar')}</div>
      ${grupos||'<p class="vacio">Ninguna sauna está en este estado. Toca el filtro activo para ver todas.</p>'}
      <h2 class="tit">Ventas de hoy</h2>${tabla([['Sauna',v=>`${v.numero} (${v.tipo})`],['Cliente',v=>v.cliente||'—'],['Horario',v=>`${hm(v.ingreso)} a ${hm(v.fin)}`],['Tiempo',v=>etq(v.duracion)],['Estado',v=>v.salida?'Liberada '+hm(v.salida):'En uso'],['Monto',v=>bs(v.monto)]],vs,'Aún no hay ventas hoy. Toca una sauna libre para registrar la primera.')}`;
    el.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filtro=filtro===b.dataset.f?'todas':b.dataset.f;pintar();});
    el.querySelectorAll('.sauna').forEach(b=>b.onclick=async()=>{
      const s=sa.find(x=>x.id==b.dataset.s);
      try{
        if(s.venta_id){
          if(!await confirmar(`Liberar sauna ${s.numero}`,`<p><b>${esc(s.cliente)}</b>, de ${hm(s.ingreso)} a ${hm(s.fin)}.</p><p>Quedará disponible para el siguiente cliente.</p>`,'Liberar sauna'))return;
          await api('/ventas/'+s.venta_id,'PUT',{});toast(`Sauna ${s.numero} liberada`,1);
        }else{
          const d=await modal(`Sauna ${s.numero}, ${s.tipo}`,[{k:'nombre',label:'Nombre o apellido del cliente',ph:'Ej. Quispe',req:1,lista:cl.map(c=>c.nombre)},{k:'duracion',label:'Tiempo',def:60,chips:DUR.map(m=>[m,etq(m),bs(s.tarifa*m/60)])}],{},'Registrar ingreso');
          if(!d)return;await api('/ventas','POST',{...d,sauna_id:s.id});toast(`Sauna ${s.numero} ocupada por ${etq(+d.duracion)}`,1);
        }
        pintar();
      }catch(x){toast(x.message);}});
  }
  try{await pintar();}catch(x){el.innerHTML=`<p class="vacio">No se pudo cargar: ${esc(x.message)}. Revisa tu conexión y recarga la página.</p>`;}
  document.onvisibilitychange=()=>{if(!document.hidden&&(!location.hash||location.hash==='#ventas')&&!document.querySelector('dialog'))pintar().catch(()=>{});}; // al volver a la app, se actualiza
  timer=setInterval(()=>{const h=location.hash.slice(1);if(h&&h!=='ventas')return clearInterval(timer);if(!document.querySelector('dialog'))pintar().catch(()=>{});},30000);
}