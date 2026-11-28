-- Ejecutar DESPUÉS de crear los usuarios en Authentication › Users (Add user, con "Auto Confirm User").
-- Cambia los correos por los que creaste.
insert into perfiles(id,nombre,rol) select id,'Mary Colque Garcia','admin'    from auth.users where email='propietaria@ejemplo.com';
insert into perfiles(id,nombre,rol) select id,'Recepción',         'recepcion' from auth.users where email='recepcion@ejemplo.com';
    