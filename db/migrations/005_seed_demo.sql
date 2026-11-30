INSERT INTO hce_app.catalogo_prueba VALUES
 ('LAB_SIM_A','Potasio sérico','2823-3','mmol/L'),('LAB_SIM_B','Glucosa','2345-7','mg/dL'),('LAB_SIM_C','Hemoglobina','718-7','g/dL') ON CONFLICT DO NOTHING;
INSERT INTO hce_app.catalogo_diagnostico SELECT 'SIM_D0'||n,'Diagnóstico de prueba '||n FROM generate_series(1,4) n ON CONFLICT DO NOTHING;
INSERT INTO hce_app.medicamento
SELECT 'MED'||lpad(n::text,2,'0'),nombre,'Presentación de prueba' FROM unnest(ARRAY[
 'Paracetamol','Ibuprofeno','Amoxicilina','Loratadina','Omeprazol','Metformina','Losartán','Enalapril',
 'Salbutamol','Clotrimazol','Ácido fólico','Sulfato ferroso','Cefalexina','Naproxeno','Cetirizina']) WITH ORDINALITY AS m(nombre,n)
ON CONFLICT DO NOTHING;
