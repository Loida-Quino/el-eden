import {crud} from '../crud.js';import {bs} from '../ui.js';
export default (el,u)=>crud(el,{titulo:'Tarifas por tipo de sauna',ruta:'tipos',soloAdmin:true,
  cols:[['Tipo',r=>r.nombre],['Personas',r=>r.capacidad],['Tarifa',r=>bs(r.tarifa)]],
  campos:async()=>[{k:'nombre',label:'Tipo',req:1},{k:'capacidad',label:'Personas (máximo)',type:'number',min:1,req:1},{k:'tarifa',label:'Tarifa (Bs)',type:'number',min:0,req:1}]},u);
