import {api} from './api.js';import {toast} from './ui.js';
const f=document.getElementById('f'),b=f.querySelector('button');
document.getElementById('ver').onchange=e=>f.clave.type=e.target.checked?'text':'password';
f.onsubmit=async e=>{e.preventDefault();b.disabled=true;b.textContent='Ingresando…';
  try{await api('/login','POST',Object.fromEntries(new FormData(f)));location='index.html';}
  catch(x){toast(x.message);b.disabled=false;b.textContent='Ingresar';}};