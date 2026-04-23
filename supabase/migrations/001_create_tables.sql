-- =============================================
-- TABLA: unidades_medida
-- =============================================
CREATE TABLE unidades_medida (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  abreviatura VARCHAR(10) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

INSERT INTO unidades_medida (nombre, abreviatura) VALUES
  ('kilogramo', 'kg'),
  ('gramo', 'g'),
  ('litro', 'L'),
  ('mililitro', 'ml'),
  ('pieza', 'pz'),
  ('manojo', 'mj'),
  ('lata', 'lata'),
  ('sobre', 'sobre');

-- =============================================
-- TABLA: ingredientes
-- =============================================
CREATE TABLE ingredientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  unidad_id UUID NOT NULL REFERENCES unidades_medida(id),
  costo_por_unidad DECIMAL(10,4) NOT NULL DEFAULT 0,
  porcentaje_merma DECIMAL(5,2) NOT NULL DEFAULT 0,
  proveedor VARCHAR(200),
  notas TEXT,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- =============================================
-- TABLA: guarniciones
-- =============================================
CREATE TABLE guarniciones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  costo_total DECIMAL(10,2) DEFAULT 0,
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE guarnicion_ingredientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  guarnicion_id UUID NOT NULL REFERENCES guarniciones(id) ON DELETE CASCADE,
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  cantidad DECIMAL(10,4) NOT NULL,
  UNIQUE(guarnicion_id, ingrediente_id)
);

-- =============================================
-- TABLA: platillos (recetas)
-- =============================================
CREATE TABLE platillos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  descripcion TEXT,
  precio_publico DECIMAL(10,2) NOT NULL DEFAULT 0,
  guarnicion_id UUID REFERENCES guarniciones(id),
  incluye_agua BOOLEAN DEFAULT false,
  costo_agua DECIMAL(10,2) DEFAULT 0,
  foto_url TEXT,
  categoria VARCHAR(100),
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE receta_ingredientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  platillo_id UUID NOT NULL REFERENCES platillos(id) ON DELETE CASCADE,
  ingrediente_id UUID NOT NULL REFERENCES ingredientes(id),
  cantidad DECIMAL(10,4) NOT NULL,
  notas VARCHAR(200),
  UNIQUE(platillo_id, ingrediente_id)
);

-- =============================================
-- TABLA: pedidos (fase 2)
-- =============================================
CREATE TABLE pedidos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_nombre VARCHAR(200),
  mesa_numero INT,
  estado VARCHAR(50) DEFAULT 'pendiente',
  total DECIMAL(10,2) DEFAULT 0,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE detalle_pedido (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  platillo_id UUID NOT NULL REFERENCES platillos(id),
  cantidad INT NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL
);

-- =============================================
-- SEED: Ingredientes del restaurante
-- Fuente: Recetas.xlsx — Lista de Precios
-- Costos normalizados a precio por unidad (g, ml, pz)
-- =============================================
DO $$
DECLARE
  uid_g   UUID;
  uid_ml  UUID;
  uid_pz  UUID;
  uid_kg  UUID;
BEGIN
  SELECT id INTO uid_g  FROM unidades_medida WHERE abreviatura = 'g';
  SELECT id INTO uid_ml FROM unidades_medida WHERE abreviatura = 'ml';
  SELECT id INTO uid_pz FROM unidades_medida WHERE abreviatura = 'pz';
  SELECT id INTO uid_kg FROM unidades_medida WHERE abreviatura = 'kg';

  -- === ALIMENTOS ===
  -- Alcaparras: $24 / 60g = $0.40/g (pasiega)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Alcaparras', uid_g, 0.4000, 'Pasiega', 'Presentación 60g');

  -- Harina: $86 / 1000g = $0.086/g (Stagioni)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Harina', uid_g, 0.0860, 'Stagioni', 'Harina para pizza 1kg');

  -- Tomate triturado (lata): $65 / 800g = $0.0813/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Tomate triturado', uid_g, 0.0813, 'Cidacos', 'Lata 800g');

  -- Leche: $54 / 1500ml = $0.036/ml
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Leche', uid_ml, 0.0360, 'Santa Clara');

  -- Queso parmesano: $74.40 (cantidad no especificada — verificar con proveedor)
  -- Estimado como $74.40 / 200g = $0.372/g basado en precio de mercado
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, notas)
  VALUES ('Queso parmesano', uid_g, 0.3720, 'Verificar cantidad de presentación en lista de precios');

  -- Cebolla blanca: $15 / 1000g = $0.015/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, porcentaje_merma)
  VALUES ('Cebolla blanca', uid_g, 0.0150, 'Mercado', 10);

  -- Ajo: $68 / 1000g = $0.068/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, porcentaje_merma)
  VALUES ('Ajo', uid_g, 0.0680, 'Mercado', 15);

  -- Jamón serrano: $641.42 / 1000g = $0.641/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Jamón serrano', uid_g, 0.6414, 'Sam''s Club');

  -- Pepperoni: $245.52 / 750g = $0.3274/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Pepperoni', uid_g, 0.3274, 'La Serrana');

  -- Queso edam: $228.13 / 870g = $0.2622/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Queso edam', uid_g, 0.2622, 'Kroon');

  -- Huevo: $45 / 1000g = $0.045/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Huevo', uid_g, 0.0450, 'Tienda');

  -- Queso mozzarella: $204.60 / 906g = $0.2259/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Queso mozzarella', uid_g, 0.2259, 'Belgioioso');

  -- Queso de cabra: $130.94 / 500g = $0.2619/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Queso de cabra', uid_g, 0.2619, 'Sam''s Club');

  -- Queso azul: $317.13 / 700g = $0.4530/g
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Queso azul', uid_g, 0.4530, 'Winter Park');

  -- Aceite de oliva: $582.08 / 4000ml (2x2L) = $0.1455/ml
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Aceite de oliva', uid_ml, 0.1455, 'Sam''s Club', 'Presentación 2 botellas de 2L');

  -- Ingredientes de recetas sin precio en lista (agregar precio cuando se consiga)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, notas)
  VALUES ('Levadura', uid_g, 0.0000, 'Precio pendiente — agregar costo por gramo');

  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, notas)
  VALUES ('Mantequilla', uid_g, 0.0000, 'Precio pendiente — agregar costo por gramo');

  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, notas)
  VALUES ('Sal', uid_g, 0.0020, 'Estimado: ~$2/kg');

  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, notas)
  VALUES ('Pimienta negra', uid_g, 0.0000, 'Precio pendiente — agregar costo por gramo');

  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, porcentaje_merma, notas)
  VALUES ('Arúgula', uid_g, 0.0000, 20, 'Precio pendiente — agregar costo por gramo');

  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, notas)
  VALUES ('Carne molida', uid_g, 0.0000, 'Precio pendiente — agregar costo por gramo');

  -- === BEBIDAS (costo por pieza individual) ===
  -- Agua 500ml: $122.76 / 45 botellas = $2.73/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Agua 500ml', uid_pz, 2.7280, 'Sam''s Club', '45 botellas de 500ml por caja');

  -- Coca-Cola lata 355ml: $331.45 / 24 = $13.81/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Coca-Cola lata 355ml', uid_pz, 13.8104, 'Coca-Cola', '24 latas por caja');

  -- Coca-Cola 2/3L: $99 / 2 = $49.50/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Coca-Cola 2/3L', uid_pz, 49.5000, 'Coca-Cola', 'Presentación 2 botellas de 2/3L');

  -- Agua Tónica 296ml: $106 / 6 = $17.67/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Agua tónica 296ml', uid_pz, 17.6667, 'Schweppes', '6 latas de 296ml por paquete');

  -- Agua mineral 2L: $34/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor)
  VALUES ('Agua mineral 2L', uid_pz, 34.0000, 'Peña Fiel');

  -- Fernet: $599/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Fernet', uid_pz, 599.0000, 'Fernet Branca', '750ml');

  -- Albariño: $425/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vino Albariño', uid_pz, 425.0000, 'Rias Baixas', '750ml');

  -- Jugo arándano: $210.73 / 2 = $105.37/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Jugo de arándano', uid_pz, 105.3650, 'Ocean Spray', '2 botellas de 2.83L por paquete');

  -- Vodka 1L: $294.63/pz
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vodka', uid_pz, 294.6300, 'Stoli', '1L');

  -- Vino chardonnay: $424.54/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vino blanco Chardonnay', uid_pz, 424.5400, 'Monte Xanic', '750ml');

  -- Vino Syrah: $510.48/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vino tinto Syrah', uid_pz, 510.4800, 'Monte Xanic', '750ml');

  -- Ginebra: $499/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Ginebra', uid_pz, 499.0000, 'Bombay', '750ml');

  -- Vino tinto Beronia: $351/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vino tinto Beronia', uid_pz, 351.0000, 'Beronia', '750ml');

  -- Vino blanco Verdejo: $195/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vino blanco Verdejo', uid_pz, 195.0000, 'Sol Nieve', '750ml');

  -- Vino tinto Malbec: $159/pz (750ml)
  INSERT INTO ingredientes (nombre, unidad_id, costo_por_unidad, proveedor, notas)
  VALUES ('Vino tinto Malbec', uid_pz, 159.0000, 'Trapiche', '750ml');

END $$;

-- =============================================
-- SEED: Guarniciones (salsas base)
-- Fuente: Recetas.xlsx — Hoja Recetas
-- Las salsas se usan como base en las pizzas
-- =============================================
DO $$
DECLARE
  g_tomate    UUID;
  g_bechamel  UUID;
  i_id        UUID;
BEGIN
  -- Salsa tomate
  INSERT INTO guarniciones (nombre, descripcion)
  VALUES ('Salsa de tomate', 'Salsa base para pizza: tomate triturado, cebolla, ajo, aceite')
  RETURNING id INTO g_tomate;

  -- Salsa bechamel
  INSERT INTO guarniciones (nombre, descripcion)
  VALUES ('Salsa bechamel', 'Salsa blanca base para pizza: harina, mantequilla, leche')
  RETURNING id INTO g_bechamel;

  -- Ingredientes Salsa tomate (cantidades por porción de 40ml usada en 1 pizza)
  -- Receta completa: 800g tomate → ~20 porciones de 40ml ≈ 40g/porción
  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Tomate triturado';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_tomate, i_id, 40.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Cebolla blanca';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_tomate, i_id, 5.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Ajo';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_tomate, i_id, 0.25);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Aceite de oliva';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_tomate, i_id, 3.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Sal';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_tomate, i_id, 1.0);

  -- Ingredientes Salsa bechamel (cantidades por porción de 40ml)
  -- Receta completa: 500ml leche → ~12 porciones de 40ml
  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Harina';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_bechamel, i_id, 3.3);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Mantequilla';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_bechamel, i_id, 3.3);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Leche';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_bechamel, i_id, 41.7);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Sal';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_bechamel, i_id, 0.8);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Pimienta negra';
  INSERT INTO guarnicion_ingredientes (guarnicion_id, ingrediente_id, cantidad) VALUES (g_bechamel, i_id, 0.4);

END $$;

-- =============================================
-- SEED: Platillos (pizzas)
-- Fuente: Recetas.xlsx — Hoja Recetas
-- Masa incluida como ingrediente por pizza
-- (~1kg harina rinde ~6 pizzas: 167g masa/pizza)
-- =============================================
DO $$
DECLARE
  p_id         UUID;
  g_tomate     UUID;
  g_bechamel   UUID;
  i_id         UUID;
BEGIN
  SELECT id INTO g_tomate   FROM guarniciones WHERE nombre = 'Salsa de tomate';
  SELECT id INTO g_bechamel FROM guarniciones WHERE nombre = 'Salsa bechamel';

  -- ---- Pizza vuoto ----
  INSERT INTO platillos (nombre, descripcion, precio_publico, guarnicion_id, categoria, incluye_agua)
  VALUES ('Pizza vuoto', 'Pizza base con mozzarella', 0, g_tomate, 'Pizza', false)
  RETURNING id INTO p_id;

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Harina';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad, notas) VALUES (p_id, i_id, 167.0, 'Masa: ~1/6 de receta base');

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso mozzarella';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 65.0);

  -- ---- Pizza Maiale (jamón serrano) ----
  INSERT INTO platillos (nombre, descripcion, precio_publico, guarnicion_id, categoria, incluye_agua)
  VALUES ('Pizza Maiale', 'Mozzarella, jamón serrano, arúgula', 0, g_tomate, 'Pizza', false)
  RETURNING id INTO p_id;

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Harina';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad, notas) VALUES (p_id, i_id, 167.0, 'Masa: ~1/6 de receta base');

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso mozzarella';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 65.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Jamón serrano';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 20.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Arúgula';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 4.0);

  -- ---- Pizza Mucca (carne molida) ----
  INSERT INTO platillos (nombre, descripcion, precio_publico, guarnicion_id, categoria, incluye_agua)
  VALUES ('Pizza Mucca', 'Mozzarella, carne molida, alcaparras, arúgula', 0, g_bechamel, 'Pizza', false)
  RETURNING id INTO p_id;

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Harina';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad, notas) VALUES (p_id, i_id, 167.0, 'Masa: ~1/6 de receta base');

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso mozzarella';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 65.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Carne molida';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 30.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Alcaparras';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 7.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Arúgula';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 4.0);

  -- ---- Pizza il Solito (pepperoni) ----
  INSERT INTO platillos (nombre, descripcion, precio_publico, guarnicion_id, categoria, incluye_agua)
  VALUES ('Pizza il Solito', 'Mozzarella, parmesano, pepperoni', 0, g_tomate, 'Pizza', false)
  RETURNING id INTO p_id;

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Harina';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad, notas) VALUES (p_id, i_id, 167.0, 'Masa: ~1/6 de receta base');

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso mozzarella';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 65.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso parmesano';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 15.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Pepperoni';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 60.0);

  -- ---- Pizza 4 Formaggi ----
  INSERT INTO platillos (nombre, descripcion, precio_publico, guarnicion_id, categoria, incluye_agua)
  VALUES ('Pizza 4 Formaggi', 'Cuatro quesos: mozzarella, cabra, parmesano, azul', 0, g_bechamel, 'Pizza', false)
  RETURNING id INTO p_id;

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Harina';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad, notas) VALUES (p_id, i_id, 167.0, 'Masa: ~1/6 de receta base');

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso mozzarella';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 65.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso de cabra';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 30.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso parmesano';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 15.0);

  SELECT id INTO i_id FROM ingredientes WHERE nombre = 'Queso azul';
  INSERT INTO receta_ingredientes (platillo_id, ingrediente_id, cantidad) VALUES (p_id, i_id, 15.0);

END $$;
