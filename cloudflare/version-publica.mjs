/* Qué cambia cuando la web se publica sin inicio de sesión ("ABIERTA": "si" en wrangler.jsonc).
   Los archivos originales no se tocan: esto se aplica solo a la copia que se sube. */

export const CAMBIOS = {
  'acceso.html': [
    ['href="/entrar">Entrar con mi correo<', 'href="/">Abrir la rutina<'],
    ['O escribí un código de otro dispositivo', 'Para compartir el historial, escribí un código de otro dispositivo']
  ]
};

// Aviso por si alguien escribe un dato de salud en la rutina o en las reglas: si aparece alguna de estas palabras, no se publica.
export const PROHIBIDO = /alergia|anemia|artritis|artrosis|\basma\b|card[ií]ac|cirug[ií]a|diabet|diagn[oó]stic|embaraz|epilep|hernia|hipertensi|medicament|migraña|obesidad|sobrepeso|tiroid/i;
