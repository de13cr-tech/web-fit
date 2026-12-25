# Publicar la web en Cloudflare

La web queda en un subdominio propio y se ve **sin iniciar sesión**: la puede abrir cualquiera que tenga la dirección. Si `npm run publicar` encuentra en los textos alguna de las palabras de `version-publica.mjs`, se detiene sin subir nada.

El registro de entrenamiento no queda a la vista. Cada dispositivo guarda el suyo, y solo se comparte entre los que se conectan con un código.

## Qué se crea en la cuenta

| Pieza | Para qué |
|---|---|
| Worker `rutina` | Sirve la web y comprueba quién entra |
| Base D1 `rutina` | Guarda un solo registro para todos los dispositivos |
| Subdominio | Lo crea el propio Worker al publicar; no hay que tocar el DNS |
| Aplicación de Access (opcional) | Permite entrar con el correo |

Todo cabe en los planes gratuitos. Hoy no se usa Access. Zero Trust, donde vive Access, pide una forma de pago al activarse aunque el plan sea gratis; Cloudflare indica que no la cobra.

## Primera vez

Hace falta Node 22 o más reciente. Dentro de este folder:

1. `npm install`
2. `npx wrangler login` y aceptar en el navegador.
3. `npx wrangler d1 create rutina` y poner el `database_id` que devuelve en `wrangler.jsonc`.
4. Revisar el subdominio en `routes`, también en `wrangler.jsonc`.
5. `npm run publicar`
6. `npm run codigo` da un código para conectar el primer dispositivo (Progreso → «Escribir un código»). Con `-- --dia` dura un día en vez de 10 minutos. Los siguientes se conectan desde ese: Progreso → «Vincular otro dispositivo».

### Cerrar la web y entrar con el correo

Para que no se vea nada sin iniciar sesión, y se suba completa:

1. En Cloudflare, abrir Zero Trust. Si es la primera vez, pide un nombre de equipo, el plan (Free) y la forma de pago.
2. Agregar «One-time PIN» en Integrations → Identity providers, para recibir un código por correo.
3. Crear en Access una aplicación «Self-hosted» con el subdominio y la ruta **`entrar`**, no el sitio completo. Política: Allow, solo el correo propio.
4. Copiar a `vars`, en `wrangler.jsonc`: `TEAM_DOMAIN` (`https://<equipo>.cloudflareaccess.com`), `POLICY_AUD` (el «Application Audience» de la aplicación) y `CORREO`. Poner `ABIERTA` en `"no"`.
5. `npm run publicar`

Access protege solo `/entrar` a propósito. Ahí se comprueba el correo y la web entrega su propia sesión, que dura 390 días y se renueva con el uso. Si protegiera todo, la app instalada en el iPhone podría quedarse sin poder volver a entrar.

## Después

- **Cambió la rutina, los discos o una figura:** `npm run publicar`. Los dispositivos la reciben la próxima vez que abran la web con internet.
- **Se perdió un teléfono:** en Progreso, «Cerrar sesión» → «Cerrar en todos».
- **Ningún dispositivo está conectado:** `npm run codigo`.
- **Copia de seguridad:** «Exportar .json» en Progreso. D1 además permite volver a un punto anterior con `npx wrangler d1 time-travel`.
- **Probar sin publicar:** `npm run probar` y, en otra ventana, `npm run codigo -- --local`.
