import {api} from './api.js';import {toast} from './ui.js';
document.getElementById('f').onsubmit=async e=>{e.preventDefault();
  try{await api('/login','POST',Object.fromEntries(new FormData(e.target)));location='index.html';}catch(x){toast(x.message);}};
