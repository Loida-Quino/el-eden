/* Capa de datos: Supabase (PostgreSQL en la nube). Expone la misma interfaz api(ruta, método, cuerpo) que usan los módulos. */
import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
const sb=SUPABASE_URL.includes('TU_PROYECTO')?null:createClient(SUPABASE_URL,SUPABASE_KEY);
const DUR=[30,60,90,120];
const ok=async p=>{const{data,error}=await p;if(error)throw new Error(error.code==='23505'?'Esa sauna ya está ocupada':error.message);return data;};
const loc=s=>s?new Date(s).toLocaleString('sv'):null,iso=(m=0)=>new Date(Date.now()+m*6e4).toISOString(),hoy=()=>new Date().toLocaleDateString('sv');
const dia=(f,fin)=>new Date(f+(fin?'T23:59:59':'T00:00:00')).toISOString();
const CR={clientes:['nombre','telefono'],insumos:['nombre','stock','minimo'],reservas:['cliente_id','tipo_id','fecha','hora','estado'],tipos:['nombre','capacidad','tarifa']};
const NUM={insumos:['stock','minimo'],tipos:['capacidad','tarifa'],reservas:['cliente_id','tipo_id']};
let yoC=null;
async function yo(){
  if(yoC)return yoC;
  const{data:{session}}=await sb.auth.getSession();if(!session)return null;
  const p=await ok(sb.from('perfiles').select('nombre,rol').eq('id',session.user.id).maybeSingle());
  return yoC={id:session.user.id,nombre:p?.nombre||session.user.email,rol:p?.rol||'recepcion'};}
async function ventasRango(desde,hasta){
  const r=await ok(sb.from('ventas').select('ingreso,fin,salida,duracion,monto,saunas(numero,tipos(nombre)),clientes(nombre)').gte('ingreso',dia(desde)).lte('ingreso',dia(hasta,1)).order('ingreso').limit(10000));
  return r.map(v=>({ingreso:loc(v.ingreso),fin:loc(v.fin),salida:loc(v.salida),duracion:v.duracion,monto:+v.monto,sauna:v.saunas.numero,tipo:v.saunas.tipos.nombre,cliente:v.clientes?.nombre??''}));}
const agrupa=(vs,key)=>{const m=new Map();vs.forEach(v=>{const k=key(v),o=m.get(k)||{k,usos:0,total:0};o.usos++;o.total+=v.monto;m.set(k,o);});return[...m.values()];};

export async function api(url,metodo='GET',b={}){
  const[ruta,qs]=url.split('?'),[, r,id]=ruta.split('/'),q=new URLSearchParams(qs||''),fail=m=>{throw new Error(m);};
  if(!sb){if(r==='login')fail('Falta configurar js/config.js con los datos de Supabase');location.href='login.html';return new Promise(()=>{});}
  if(r==='login'){yoC=null;const{error}=await sb.auth.signInWithPassword({email:String(b.usuario||'').trim(),password:b.clave});if(error)fail(error.message==='Invalid login credentials'?'Correo o contraseña incorrectos':'Error de Supabase: '+error.message);return yo();}
  const me=await yo();if(!me){location.href='login.html';return new Promise(()=>{});}
  const admin=me.rol==='admin';
  if(r==='logout'){yoC=null;await sb.auth.signOut();return{};}
  if(r==='me')return me;
  if(r==='reportes'){
    if(!admin)fail('Solo la propietaria ve los reportes');
    const des=q.get('desde')||hoy(),has=q.get('hasta')||des,[vs,ins]=await Promise.all([ventasRango(des,has),ok(sb.from('insumos').select('*'))]),ord=(a,k)=>a.sort((x,y)=>String(x[k]).localeCompare(String(y[k])));
    return{total:{total:vs.reduce((a,v)=>a+v.monto,0),usos:vs.length},
      porDia:ord(agrupa(vs,v=>v.ingreso.slice(0,10)).map(o=>({dia:o.k,total:o.total})),'dia'),
      porTipo:agrupa(vs,v=>v.tipo).map(o=>({nombre:o.k,usos:o.usos,total:o.total})).sort((a,b)=>b.usos-a.usos),
      porHora:ord(agrupa(vs,v=>v.ingreso.slice(11,13)+':00').map(o=>({hora:o.k,usos:o.usos})),'hora'),
      porDuracion:agrupa(vs,v=>v.duracion).sort((a,b)=>a.k-b.k).map(o=>({nombre:o.k+' min',usos:o.usos})),
      clientes:agrupa(vs.filter(v=>v.cliente),v=>v.cliente).map(o=>({nombre:o.k,visitas:o.usos,total:o.total})).sort((a,b)=>b.visitas-a.visitas).slice(0,10),
      insumos:ins.filter(i=>i.stock<=i.minimo)};}
  if(r==='saunas'){
    const[sa,ab]=await Promise.all([ok(sb.from('saunas').select('id,numero,tipos(nombre,tarifa)').order('numero')),ok(sb.from('ventas').select('id,sauna_id,ingreso,fin,clientes(nombre)').is('salida',null))]);
    return sa.map(s=>{const v=ab.find(x=>x.sauna_id===s.id);return{id:s.id,numero:s.numero,tipo:s.tipos.nombre,tarifa:+s.tipos.tarifa,venta_id:v?.id??null,ingreso:loc(v?.ingreso),fin:loc(v?.fin),cliente:v?.clientes?.nombre??null};});}
  if(r==='ventas'){
    if(metodo==='GET'){const f=q.get('fecha')||hoy();
      return(await ok(sb.from('ventas').select('*,saunas(numero,tipos(nombre)),clientes(nombre)').gte('ingreso',dia(f)).lte('ingreso',dia(f,1)).order('id',{ascending:false}))).map(v=>({...v,monto:+v.monto,ingreso:loc(v.ingreso),fin:loc(v.fin),salida:loc(v.salida),numero:v.saunas.numero,tipo:v.saunas.tipos.nombre,cliente:v.clientes?.nombre}));}
    if(metodo==='PUT'){await ok(sb.from('ventas').update({salida:iso()}).eq('id',id).is('salida',null));return{ok:1};}
    const s=await ok(sb.from('saunas').select('id,tipos(capacidad,tarifa)').eq('id',b.sauna_id).maybeSingle())||fail('Sauna no válida'),
      dur=+b.duracion,nombre=String(b.nombre||'').trim(),tarifa=+s.tipos.tarifa;
    if(!nombre)fail('Escribe el nombre o apellido del cliente');
    if(!DUR.includes(dur))fail('El tiempo debe ser 30 min, 1 h, 1 h 30 o 2 h');
    let c=(await ok(sb.from('clientes').select('id').ilike('nombre',nombre.replace(/[%_]/g,'\\$&')).limit(1)))[0];
    if(!c)c=await ok(sb.from('clientes').insert({nombre}).select('id').single());
    // Supuesto: la tarifa del tipo es por 1 hora; el monto es proporcional al tiempo elegido.
    await ok(sb.from('ventas').insert({sauna_id:s.id,cliente_id:c.id,fin:iso(dur),duracion:dur,monto:tarifa*dur/60,usuario_id:me.id}));
    return{ok:1};}
  if(!CR[r])fail('No existe');
  if(metodo==='GET'){
    if(r==='clientes')return(await ok(sb.from('clientes').select('*,ventas(count)').order('nombre'))).map(c=>({...c,visitas:c.ventas[0]?.count??0}));
    if(r==='reservas')return(await ok(sb.from('reservas').select('*,clientes(nombre),tipos(nombre)').order('fecha',{ascending:false}).order('hora'))).map(x=>({...x,cliente:x.clientes?.nombre,tipo:x.tipos?.nombre}));
    return(await ok(sb.from(r).select('*').order(r==='tipos'?'id':'nombre'))).map(x=>r==='tipos'?{...x,tarifa:+x.tarifa}:x);}
  if(r==='tipos'&&!admin)fail('Solo la propietaria puede hacer esto');
  if(r==='clientes'&&!String(b.nombre||'').trim())fail('Escribe el nombre del cliente');
  if(r==='reservas'&&b.estado!=='cancelada'){
    const[c1,c2]=await Promise.all([sb.from('saunas').select('id',{count:'exact',head:true}).eq('tipo_id',b.tipo_id),sb.from('reservas').select('id',{count:'exact',head:true}).eq('tipo_id',b.tipo_id).eq('fecha',b.fecha).eq('hora',b.hora).eq('estado','pendiente').neq('id',id||0)]);
    if(c2.count>=c1.count)fail('Ya no quedan saunas de ese tipo a esa hora');}
  const fila={};CR[r].forEach(c=>fila[c]=NUM[r]?.includes(c)?+b[c]:(b[c]===''?null:b[c]??null));
  await ok(metodo==='POST'?sb.from(r).insert(fila):sb.from(r).update(fila).eq('id',id));
  return{ok:1};
}
export async function descargarCsv(desde,hasta){
  const H=['fecha','ingreso','fin','salida','sauna','tipo','cliente','duracion_min','monto'],vs=await ventasRango(desde||'2000-01-01',hasta||'2999-12-31');
  const csv='\ufeff'+[H.join(','),...vs.map(v=>({...v,fecha:v.ingreso.slice(0,10),duracion_min:v.duracion})).map(x=>H.map(k=>`"${String(x[k]??'').replace(/"/g,'""')}"`).join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='ventas_sauna_eden.csv';a.click();URL.revokeObjectURL(a.href);
}
