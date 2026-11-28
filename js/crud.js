import {api} from './api.js';import {tabla,modal,toast,$} from './ui.js';
/* Módulo genérico listar / buscar / crear / editar. cfg: titulo, ruta, cols, campos(), nuevo, soloAdmin */
export async function crud(el,cfg,user){
  const edita=!cfg.soloAdmin||user.rol==='admin';
  async function pintar(){
    const rows=await api('/'+cfg.ruta);
    const cols=[...cfg.cols,...(edita?[['',r=>`<button class="sec" data-id="${r.id}">Editar</button>`,true]]:[])];
    el.innerHTML=`<header class="cab"><h1>${cfg.titulo}</h1>${edita&&cfg.nuevo?`<button id="nuevo">${cfg.nuevo}</button>`:''}</header><input class="buscar" type="search" placeholder="Buscar" aria-label="Buscar">${tabla(cols,rows)}`;
    $('.buscar',el).oninput=e=>el.querySelectorAll('tbody tr').forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
    const guardar=async(fila)=>{const d=await modal(fila?'Editar':cfg.nuevo,await cfg.campos(),fila||{});if(!d)return;
      try{await api('/'+cfg.ruta+(fila?'/'+fila.id:''),fila?'PUT':'POST',d);toast('Guardado',1);pintar();}catch(x){toast(x.message);}};
    $('#nuevo',el)&&($('#nuevo',el).onclick=()=>guardar());
    el.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>guardar(rows.find(r=>r.id==b.dataset.id)));
  }
  await pintar();
}
