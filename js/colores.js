/* Todos los colores de la web. dias: [fondo, círculo] de A, B y C; general: Ejercicios y Progreso; fichas: el disco con la letra de cada día. */
window.COLORES = {
  tinta: '#f2ede4', papel: '#15191c', sombra: 'rgba(0,0,0,.32)',
  dias: [['#123a50', '#b44c26'], ['#33452f', '#906219'], ['#5a1f24', '#3a687e']],
  general: ['#20262a', '#b44c26'],
  fichas: ['#1f5f82', '#56743f', '#94333a']
};
(r => { r.setProperty('--tinta', COLORES.tinta); r.setProperty('--papel', COLORES.papel); r.setProperty('--fondo', COLORES.dias[0][0]); r.setProperty('--disco', COLORES.dias[0][1]); })(document.documentElement.style);
