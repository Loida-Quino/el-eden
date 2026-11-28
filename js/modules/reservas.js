import {crud} from '../crud.js';import {api} from '../api.js';import {hoy} from '../ui.js';
export default (el,u)=>crud(el,{titulo:'Reservas',ruta:'reservas',nuevo:'Nueva reserva',
  cols:[['Fecha',r=>r.fecha],['Hora',r=>r.hora],['Cliente',r=>r.cliente],['Sauna',r=>r.tipo],['Estado',r=>`<span class="est-${r.estado}">${r.estado}</span>`,true]],
  campos:async()=>{const[c,t]=await Promise.all([api('/clientes'),api('/tipos')]);return[
    {k:'cliente_id',label:'Cliente',opts:c.map(x=>[x.id,x.nombre])},{k:'tipo_id',label:'Tipo de sauna',opts:t.map(x=>[x.id,x.nombre])},
    {k:'fecha',label:'Fecha',type:'date',def:hoy(),req:1},{k:'hora',label:'Hora (llegar 10 min antes)',type:'time',req:1},
    {k:'estado',label:'Estado',opts:['pendiente','cumplida','cancelada'].map(e=>[e,e])}];}},u);
