import {api} from './api.js';import {$,esc} from './ui.js';
const RUTAS={ventas:'Saunas',reservas:'Reservas',clientes:'Clientes',servicios:'Tarifas',insumos:'Insumos',reportes:'Reportes'};
const user=await api('/me');
const menu=Object.entries(RUTAS).filter(([k])=>k!=='reportes'||user.rol==='admin');
$('#nav').innerHTML=`<div class="marca">El Edén<small>Gestión de ventas</small></div><div class="links">${menu.map(([k,t])=>`<a href="#${k}" data-k="${k}">${t}</a>`).join('')}</div><div class="pie"><span>${esc(user.nombre)}</span><button class="sec" id="salir">Salir</button></div>`;
$('#salir').onclick=async()=>{await api('/logout','POST');location='login.html';};
async function ir(){
  const k=RUTAS[location.hash.slice(1)]?location.hash.slice(1):'ventas';
  document.querySelectorAll('nav a').forEach(a=>{a.classList.toggle('on',a.dataset.k===k);a.toggleAttribute('aria-current',a.dataset.k===k);});scrollTo(0,0);
  try{(await import(`./modules/${k}.js`)).default($('#vista'),user);}catch(e){$('#vista').innerHTML=`<p class="vacio">${esc(e.message)}</p>`;}
}
addEventListener('hashchange',ir);ir();
