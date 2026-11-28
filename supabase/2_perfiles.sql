insert into perfiles(id,nombre,rol) select id,'Mary Colque Garcia','admin'    from auth.users where email='propietaria@ejemplo.com';
insert into perfiles(id,nombre,rol) select id,'Recepción',         'recepcion' from auth.users where email='recepcion@ejemplo.com';
