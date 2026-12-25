# web-fit

Rutina de fuerza en casa con mancuernas, publicada en [fit.douglas.cr](https://fit.douglas.cr). Lleva la sesión serie por serie al tempo de cada ejercicio, dice qué discos poner y guarda el avance. Se instala en el iPhone y funciona sin internet.

Es HTML, CSS y JavaScript sin dependencias ni paso de compilación.

## Verla

Doble clic en `index.html`. No hace falta instalar nada.

## Cambiar la rutina

Editá `data/rutina.json` o `data/ejercicios.json` y corré:

```
node herramientas/actualizar-datos.mjs
```

## Publicarla

Requiere Node 22 o más reciente y una sesión de Cloudflare iniciada con `npx wrangler login`.

```
cd cloudflare
npm install
npm run publicar
```

Los pasos de la primera vez, y cómo cerrar la web para que pida iniciar sesión, están en [cloudflare/LEEME.md](cloudflare/LEEME.md).

## Más detalle

[COMO-USAR.md](COMO-USAR.md) explica cada pantalla y qué contiene cada archivo.

Las letras y el mapa del cuerpo son de otros autores; sus licencias están en [LICENCIAS-DE-TERCEROS.md](LICENCIAS-DE-TERCEROS.md).
