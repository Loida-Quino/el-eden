export const $=(s,r=document)=>r.querySelector(s);
export const bs=n=>'Bs '+Number(n||0).toFixed(2);
export const hoy=()=>new Date().toLocaleDateString('sv');
export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function toast(t,ok){
  let c=$('#toasts');if(!c){c=document.createElement('div');c.id='toasts';c.setAttribute('role','status');c.setAttribute('aria-live','polite');document.body.append(c);}
  const d=document.createElement('div');d.className='toast'+(ok?' ok':'');d.textContent=t;c.append(d);if(ok)navigator.vibrate?.(20);setTimeout(()=>d.remove(),ok?3000:5500);}
/* cols: [titulo, fn(fila), raw?]  — raw=true deja pasar HTML propio */
export const tabla=(cols,rows,vacio='Todavía no hay registros.')=>rows.length?`<div class="tw"><table><thead><tr>${cols.map(c=>`<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${cols.map(c=>`<td data-label="${esc(c[0])}">${c[2]?c[1](r):esc(c[1](r))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p class="vacio">${vacio}</p>`;
const dlg=html=>{const d=document.createElement('dialog');d.innerHTML=html;document.body.append(d);d.showModal();d.addEventListener('click',e=>{if(e.target===d)d.close();});return d;};
const campo=(c,v)=>{const val=v[c.k]??c.def??'';
  if(c.chips)return`<fieldset class="chips"><legend>${c.label}</legend>${c.chips.map(o=>`<label class="chip"><input type="radio" name="${c.k}" value="${o[0]}" ${o[0]==val?'checked':''}><span><b>${esc(o[1])}</b><small>${esc(o[2]||'')}</small></span></label>`).join('')}</fieldset>`;
  return`<label>${c.label}${c.opts?`<select name="${c.k}">${c.opts.map(o=>`<option value="${o[0]}" ${o[0]==val?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`
    :`<input name="${c.k}" type="${c.type||'text'}" step="any" value="${esc(val)}" placeholder="${esc(c.ph||'')}" ${c.lista?`list="l_${c.k}" autocomplete="off" autocapitalize="words"`:''} ${c.type==='number'?'inputmode="decimal"':''} enterkeyhint="done" ${c.req?'required':''} ${c.min!=null?`min="${c.min}"`:''}>${c.lista?`<datalist id="l_${c.k}">${c.lista.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>`:''}`}</label>`;};
export const modal=(titulo,campos,v={},btn='Guardar')=>new Promise(ok=>{
  const d=dlg(`<form method="dialog"><h2>${titulo}</h2>${campos.map(c=>campo(c,v)).join('')}<div class="fila"><button value="x" class="sec" formnovalidate>Cancelar</button><button value="ok">${btn}</button></div></form>`);
  d.onclose=()=>{ok(d.returnValue==='ok'?Object.fromEntries(new FormData(d.querySelector('form'))):null);d.remove();};});
export const confirmar=(titulo,cuerpo,btn)=>new Promise(ok=>{
  const d=dlg(`<form method="dialog"><h2>${titulo}</h2>${cuerpo}<div class="fila"><button value="x" class="sec">Cancelar</button><button value="ok">${btn}</button></div></form>`);
  d.onclose=()=>{ok(d.returnValue==='ok');d.remove();};});