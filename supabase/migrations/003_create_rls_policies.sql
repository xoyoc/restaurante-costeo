-- Habilitar RLS en todas las tablas
ALTER TABLE ingredientes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE guarniciones           ENABLE ROW LEVEL SECURITY;
ALTER TABLE guarnicion_ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE platillos              ENABLE ROW LEVEL SECURITY;
ALTER TABLE receta_ingredientes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos                ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_pedido         ENABLE ROW LEVEL SECURITY;
ALTER TABLE unidades_medida        ENABLE ROW LEVEL SECURITY;

-- Lectura para usuarios autenticados
CREATE POLICY "Lectura autenticados" ON ingredientes            FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lectura autenticados" ON guarniciones            FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lectura autenticados" ON guarnicion_ingredientes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lectura autenticados" ON platillos               FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lectura autenticados" ON receta_ingredientes     FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lectura autenticados" ON unidades_medida         FOR SELECT TO authenticated USING (true);

-- Menú público: platillos activos sin autenticación
CREATE POLICY "Menu publico" ON platillos FOR SELECT TO anon USING (activo = true);

-- Escritura para usuarios autenticados
CREATE POLICY "Escritura autenticados" ON ingredientes            FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Escritura autenticados" ON guarniciones            FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Escritura autenticados" ON guarnicion_ingredientes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Escritura autenticados" ON platillos               FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Escritura autenticados" ON receta_ingredientes     FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Escritura autenticados" ON pedidos                 FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Escritura autenticados" ON detalle_pedido          FOR ALL TO authenticated USING (true) WITH CHECK (true);
