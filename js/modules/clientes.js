import {crud} from '../crud.js';
export default (el,u)=>crud(el,{titulo:'Clientes',ruta:'clientes',nuevo:'Nuevo cliente',
  cols:[['Nombre',r=>r.nombre],['Teléfono',r=>r.telefono||'—'],['Visitas',r=>r.visitas]],
  campos:async()=>[{k:'nombre',label:'Nombre y apellido',req:1},{k:'telefono',label:'Teléfono',type:'tel'}]},u);
