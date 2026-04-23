-- Función: calcular costo de un platillo
CREATE OR REPLACE FUNCTION calcular_costo_platillo(p_platillo_id UUID)
RETURNS DECIMAL(10,2) AS $$
DECLARE
  costo_ingredientes DECIMAL(10,2);
  costo_guarnicion   DECIMAL(10,2);
  costo_agua         DECIMAL(10,2);
BEGIN
  SELECT COALESCE(SUM(
    ri.cantidad * i.costo_por_unidad * (1 + i.porcentaje_merma / 100)
  ), 0)
  INTO costo_ingredientes
  FROM receta_ingredientes ri
  JOIN ingredientes i ON i.id = ri.ingrediente_id
  WHERE ri.platillo_id = p_platillo_id;

  SELECT COALESCE(g.costo_total, 0)
  INTO costo_guarnicion
  FROM platillos p
  LEFT JOIN guarniciones g ON g.id = p.guarnicion_id
  WHERE p.id = p_platillo_id;

  SELECT CASE WHEN incluye_agua THEN COALESCE(p.costo_agua, 0) ELSE 0 END
  INTO costo_agua
  FROM platillos p
  WHERE p.id = p_platillo_id;

  RETURN costo_ingredientes + costo_guarnicion + costo_agua;
END;
$$ LANGUAGE plpgsql;

-- Función: calcular costo de una guarnición
CREATE OR REPLACE FUNCTION calcular_costo_guarnicion(p_guarnicion_id UUID)
RETURNS DECIMAL(10,2) AS $$
DECLARE
  costo DECIMAL(10,2);
BEGIN
  SELECT COALESCE(SUM(
    gi.cantidad * i.costo_por_unidad * (1 + i.porcentaje_merma / 100)
  ), 0)
  INTO costo
  FROM guarnicion_ingredientes gi
  JOIN ingredientes i ON i.id = gi.ingrediente_id
  WHERE gi.guarnicion_id = p_guarnicion_id;

  RETURN costo;
END;
$$ LANGUAGE plpgsql;

-- Función: costeo para N platillos (producción)
CREATE OR REPLACE FUNCTION costeo_produccion(p_platillo_id UUID, p_cantidad INT)
RETURNS TABLE (
  nombre_platillo          VARCHAR,
  costo_unitario           DECIMAL,
  costo_total_produccion   DECIMAL,
  precio_publico           DECIMAL,
  ingreso_total            DECIMAL,
  ganancia                 DECIMAL,
  margen_porcentaje        DECIMAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.nombre,
    calcular_costo_platillo(p.id),
    calcular_costo_platillo(p.id) * p_cantidad,
    p.precio_publico,
    p.precio_publico * p_cantidad,
    (p.precio_publico * p_cantidad) - (calcular_costo_platillo(p.id) * p_cantidad),
    CASE WHEN p.precio_publico > 0
      THEN ROUND(((p.precio_publico - calcular_costo_platillo(p.id)) / p.precio_publico) * 100, 2)
      ELSE 0
    END
  FROM platillos p
  WHERE p.id = p_platillo_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger: recalcular costo_total de guarnición cuando cambian sus ingredientes
CREATE OR REPLACE FUNCTION trigger_actualizar_costo_guarnicion()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE guarniciones
  SET
    costo_total = calcular_costo_guarnicion(COALESCE(NEW.guarnicion_id, OLD.guarnicion_id)),
    updated_at  = now()
  WHERE id = COALESCE(NEW.guarnicion_id, OLD.guarnicion_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_guarnicion_ingredientes
AFTER INSERT OR UPDATE OR DELETE ON guarnicion_ingredientes
FOR EACH ROW EXECUTE FUNCTION trigger_actualizar_costo_guarnicion();

-- Actualizar costo_total de guarniciones después del seed inicial
UPDATE guarniciones
SET costo_total = calcular_costo_guarnicion(id);
