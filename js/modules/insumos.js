import {crud} from '../crud.js';
export default (el,u)=>crud(el,{titulo:'Insumos',ruta:'insumos',nuevo:'Nuevo insumo',
  cols:[['Insumo',r=>r.nombre],['Existencias',r=>r.stock],['Mínimo',r=>r.minimo],['Estado',r=>r.stock<=r.minimo?`<span class="bajo">Reponer</span>`:'Suficiente',true]],
  campos:async()=>[{k:'nombre',label:'Insumo',req:1},{k:'stock',label:'Existencias',type:'number',min:0,req:1},{k:'minimo',label:'Avisar cuando queden',type:'number',min:0,req:1}]},u);
