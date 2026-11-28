-- Ejecutar UNA vez en Supabase › SQL Editor si ya habías creado las tablas con 1_tablas.sql anterior.
alter table ventas drop column if exists adultos, drop column if exists menores;
