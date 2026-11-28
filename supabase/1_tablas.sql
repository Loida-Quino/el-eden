-- Ejecutar en Supabase › SQL Editor › New query › Run
create table perfiles(id uuid primary key references auth.users on delete cascade,nombre text not null,rol text not null check(rol in('admin','recepcion')));
create table tipos(id serial primary key,nombre text not null,capacidad int not null,tarifa numeric not null);
create table saunas(id serial primary key,numero int unique not null,tipo_id int not null references tipos(id));
create table clientes(id serial primary key,nombre text not null,telefono text,creado timestamptz default now());
create table reservas(id serial primary key,cliente_id int not null references clientes(id),tipo_id int not null references tipos(id),fecha date not null,hora text not null,estado text not null default 'pendiente' check(estado in('pendiente','cumplida','cancelada')));
create table ventas(id serial primary key,sauna_id int not null references saunas(id),cliente_id int references clientes(id),ingreso timestamptz not null default now(),fin timestamptz,duracion int not null check(duracion in(30,60,90,120)),salida timestamptz,monto numeric not null,usuario_id uuid references auth.users);
create unique index una_venta_abierta on ventas(sauna_id) where salida is null; -- una sauna no puede tener dos ingresos abiertos
create table insumos(id serial primary key,nombre text not null,stock int not null default 0,minimo int not null default 0);

-- Datos iniciales (relevamiento del 27/04/2026)
insert into tipos(nombre,capacidad,tarifa) values('Individual',1,12),('Doble',2,22),('Triple',3,25),('Familiar',5,28);
insert into saunas(numero,tipo_id) select n,case when n<=8 then 1 when n<=13 then 2 when n<=16 then 3 else 4 end from generate_series(1,21) n;
insert into insumos(nombre,stock,minimo) values('Toallas',60,20),('Shampoo',40,10),('Chinelas',30,10);

-- Seguridad (RLS): solo usuarios con sesión leen y escriben; solo la propietaria cambia tarifas
do $$ declare t text; begin
  foreach t in array array['perfiles','tipos','saunas','clientes','reservas','ventas','insumos'] loop
    execute format('alter table %I enable row level security',t);
    execute format('create policy "leer_%1$s" on %1$I for select to authenticated using(true)',t);
  end loop;
  foreach t in array array['clientes','reservas','ventas','insumos'] loop
    execute format('create policy "escribir_%1$s" on %1$I for all to authenticated using(true) with check(true)',t);
  end loop;
end $$;
create policy "tipos_admin" on tipos for all to authenticated
  using(exists(select 1 from perfiles where id=auth.uid() and rol='admin'))
  with check(exists(select 1 from perfiles where id=auth.uid() and rol='admin'));
