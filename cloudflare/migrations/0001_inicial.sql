-- Sesiones de entrenamiento. "rev" crece con cada cambio y sirve para pedir solo lo nuevo.
CREATE TABLE registro (
  id TEXT PRIMARY KEY,
  datos TEXT,
  modificado INTEGER NOT NULL,
  borrada INTEGER NOT NULL DEFAULT 0,
  rev INTEGER NOT NULL
);
CREATE INDEX registro_rev ON registro (rev);

-- Dispositivos con la sesión iniciada. Se guarda el hash de la cookie, nunca la cookie.
CREATE TABLE accesos (
  hash TEXT PRIMARY KEY,
  creado INTEGER NOT NULL,
  usado INTEGER NOT NULL,
  vence INTEGER NOT NULL,
  dispositivo TEXT
);

-- Códigos de un solo uso para vincular otro dispositivo.
CREATE TABLE codigos (
  hash TEXT PRIMARY KEY,
  vence INTEGER NOT NULL
);
