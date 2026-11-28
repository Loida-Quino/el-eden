import {api,descargarCsv} from '../api.js';import {bs,hoy,esc,tabla,toast,$} from '../ui.js';
const barras=(rows,k,v,f=x=>x)=>{const m=Math.max(...rows.map(r=>r[v]),1);return rows.length?`<div class="barras">${rows.map(r=>`<div><span>${esc(r[k])}</span><i style="width:${r[v]/m*100}%"></i><b>${f(r[v])}</b></div>`).join('')}</div>`:'<p class="vacio">Sin datos en este periodo.</p>';};
const dias=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('sv');};
export default async function(el){
  let desde=hoy(),hasta=hoy(),tab='resumen';
  async function pintar(){
    try{
      const r=await api(`/reportes?desde=${desde}&hasta=${hasta}`),url=localStorage.getItem('pbi_url')||'';
      const resumen=`<div class="stats"><div><small>Ingresos  </small><b>${bs(r.total.total)}</b></div><div><small>Usos de sauna   </small><b>${r.total.usos}</b></div><div><small>Promedio por uso  </small><b>${bs(r.total.usos?r.total.total/r.total.usos:0)}</b></div></div>
        <h2>Ingresos por día</h2>${barras(r.porDia,'dia','total',bs)}<h2>Servicios más usados</h2>${barras(r.porTipo,'nombre','usos')}
        <h2>Tiempo elegido</h2>${barras(r.porDuracion,'nombre','usos')}<h2>Ocupación por horario</h2>${barras(r.porHora,'hora','usos')}
        <h2>Clientes frecuentes</h2>${tabla([['Cliente',c=>c.nombre],['Visitas',c=>c.visitas],['Total',c=>bs(c.total)]],r.clientes)}
        <h2>Insumos por reponer</h2>${r.insumos.length?tabla([['Insumo',i=>i.nombre],['Existencias',i=>i.stock]],r.insumos):'<p class="vacio">Todo en nivel suficiente.</p>'}`;
      const pbi=url?`<iframe class="pbi" src="${esc(url)}" title="Panel Power BI" allowfullscreen></iframe><p><button class="sec" id="quitar">Cambiar enlace</button></p>`
        :`<div class="vacio"><p><b>Conecta tu panel de Power BI.</b> Descarga el CSV, constrúyelo en Power BI Desktop (guía en <code>guias/PowerBI.md</code>), publícalo con <i>Archivo › Insertar informe › Publicar en la web</i> y pega el enlace aquí. Ese enlace es público: usa solo datos de prueba.</p><div class="fila" style="justify-content:flex-start"><input id="u" placeholder="https://app.powerbi.com/view?r=…" style="max-width:480px"><button id="g">Guardar</button></div></div>`;
      el.innerHTML=`<header class="cab"><div><h1>Reportes</h1><p class="sub">Del ${desde} al ${hasta}</p></div><div class="acciones"><button class="sec" id="csv">Descargar CSV</button><button class="sec" onclick="print()">Imprimir</button></div></header>
      <div class="filtros"><label>Desde<input type="date" id="d" value="${desde}"></label><label>Hasta<input type="date" id="h" value="${hasta}"></label><button class="sec" data-n="0">Hoy</button><button class="sec" data-n="6">7 días</button><button class="sec" data-n="29">30 días</button></div>
      <div class="tabs"><button class="${tab==='resumen'?'on':''}" data-t="resumen">Resumen</button><button class="${tab==='pbi'?'on':''}" data-t="pbi">Power BI</button></div>${tab==='pbi'?pbi:resumen}`;
      $('#csv',el).onclick=()=>descargarCsv(desde,hasta);$('#d',el).onchange=e=>{desde=e.target.value;pintar();};$('#h',el).onchange=e=>{hasta=e.target.value;pintar();};
      el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{desde=dias(+b.dataset.n);hasta=hoy();pintar();});
      el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;pintar();});
      $('#g',el)&&($('#g',el).onclick=()=>{const v=$('#u',el).value.trim();if(!v.startsWith('https://app.powerbi.com/'))return toast('Pega el enlace https://app.powerbi.com/…');localStorage.setItem('pbi_url',v);pintar();});
      $('#quitar',el)&&($('#quitar',el).onclick=()=>{localStorage.removeItem('pbi_url');pintar();});
    }catch(x){toast(x.message);}
  }
  await pintar();
}
