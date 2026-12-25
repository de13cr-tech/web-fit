/* Generado por herramientas/actualizar-datos.mjs. No editar a mano: cambiá data/*.json o los .md y volvé a generarlo. */
window.DATOS = {
 "rutina": {
  "programa": {
   "nombre": "Bloque 2 — Hipertrofia en casa con mancuernas",
   "objetivo": "Ganar masa muscular.",
   "diasPorSemana": 3,
   "ordenSemanal": [
    "A",
    "B",
    "C"
   ],
   "duracionMin": "45-50",
   "rpeGeneral": "7-8",
   "rpePequenos": "8-9",
   "techoMancuernaKg": 12,
   "techoUnaMancuernaKg": 20.1,
   "descansoSeg": 90,
   "arranque": {
    "semanas": 2,
    "series": 2,
    "duracionMin": "30-35",
    "regla": "Si a las repeticiones mínimas te sobran más de 4, subí un escalón la próxima sesión."
   },
   "duracionBloqueRango": "8-12",
   "descarga": {
    "modo": "rendimiento",
    "sesionesBajando": 2,
    "regla": "Una semana con 2 series y un escalón menos si el rendimiento baja dos sesiones seguidas, o tras enfermedad o varios días de mal sueño."
   },
   "fechaInicio": null,
   "nota": "techoMancuernaKg vale para los ejercicios con dos mancuernas. Los que tienen unaMancuerna=true pueden pasar de 12 kg juntando discos en una sola barra; techoUnaMancuernaKg es provisional hasta saber cuántos discos caben. discosPorLadoLb es la carga inicial. Los rangos llegan a 20 o 30 repeticiones porque cada escalón sube 2,3 kg; con 4 discos de 1,25 lb pueden volver a 15 y 25. Ver progresion-y-cambios.md.",
   "equipo": {
    "discosLb": [
     {
      "lb": 10,
      "cantidad": 2
     },
     {
      "lb": 5,
      "cantidad": 4
     },
     {
      "lb": 2.5,
      "cantidad": 4
     }
    ],
    "barraKg": null,
    "barraKgSupuesta": 2,
    "nota": "Los kg suman discos más una barra supuesta de 2 kg; corregir cuando se pese. Subir y bajar solo por estos escalones: no hay pasos de 1 kg.",
    "escalonesDosMancuernas": [
     {
      "lbPorLado": 2.5,
      "kg": 4.3,
      "mancuerna1": [
       2.5
      ],
      "mancuerna2": [
       2.5
      ]
     },
     {
      "lbPorLado": 5,
      "kg": 6.5,
      "mancuerna1": [
       5
      ],
      "mancuerna2": [
       5
      ]
     },
     {
      "lbPorLado": 7.5,
      "kg": 8.8,
      "mancuerna1": [
       5,
       2.5
      ],
      "mancuerna2": [
       5,
       2.5
      ]
     },
     {
      "lbPorLado": 10,
      "kg": 11.1,
      "mancuerna1": [
       10
      ],
      "mancuerna2": [
       5,
       5
      ]
     },
     {
      "lbPorLado": 12.5,
      "kg": 13.3,
      "mancuerna1": [
       10,
       2.5
      ],
      "mancuerna2": [
       5,
       5,
       2.5
      ]
     }
    ],
    "escalonesUnaMancuerna": [
     {
      "lbPorLado": 2.5,
      "kg": 4.3,
      "discos": [
       2.5
      ]
     },
     {
      "lbPorLado": 5,
      "kg": 6.5,
      "discos": [
       5
      ]
     },
     {
      "lbPorLado": 7.5,
      "kg": 8.8,
      "discos": [
       5,
       2.5
      ]
     },
     {
      "lbPorLado": 10,
      "kg": 11.1,
      "discos": [
       10
      ]
     },
     {
      "lbPorLado": 12.5,
      "kg": 13.3,
      "discos": [
       10,
       2.5
      ]
     },
     {
      "lbPorLado": 15,
      "kg": 15.6,
      "discos": [
       10,
       5
      ]
     },
     {
      "lbPorLado": 17.5,
      "kg": 17.9,
      "discos": [
       10,
       5,
       2.5
      ]
     },
     {
      "lbPorLado": 20,
      "kg": 20.1,
      "discos": [
       10,
       5,
       5
      ]
     }
    ]
   }
  },
  "dias": [
   {
    "id": "A",
    "nombre": "Día A — piernas · espalda · pecho · hombro",
    "superseries": [
     {
      "grupo": "A",
      "ejercicios": [
       {
        "exerciseId": "sentadilla-goblet",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 8.8,
        "cargaKgMax": 11.1,
        "rpe": "7-8",
        "tempo": "3-0-1",
        "porLado": false,
        "cargaNota": "1 mancuerna al pecho",
        "unaMancuerna": true,
        "discosPorLadoLb": 7.5
       },
       {
        "exerciseId": "remo-una-mano",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 8.8,
        "cargaKgMax": 11.1,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": true,
        "cargaNota": "",
        "unaMancuerna": true,
        "discosPorLadoLb": 7.5
       }
      ]
     },
     {
      "grupo": "B",
      "ejercicios": [
       {
        "exerciseId": "peso-muerto-rumano",
        "series": 3,
        "repMin": 10,
        "repMax": 20,
        "cargaKgMin": 8.8,
        "cargaKgMax": 11.1,
        "rpe": "7-8",
        "tempo": "3-0-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 7.5
       },
       {
        "exerciseId": "flexiones-manos-elevadas",
        "series": 3,
        "repMin": 6,
        "repMax": 20,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": false,
        "cargaNota": ""
       }
      ]
     },
     {
      "grupo": "C",
      "ejercicios": [
       {
        "exerciseId": "elevacion-lateral",
        "series": 3,
        "repMin": 12,
        "repMax": 30,
        "cargaKgMin": 4.3,
        "cargaKgMax": 6.5,
        "rpe": "8-9",
        "tempo": "2-0-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 2.5
       },
       {
        "exerciseId": "aperturas-invertidas",
        "series": 3,
        "repMin": 12,
        "repMax": 30,
        "cargaKgMin": 4.3,
        "cargaKgMax": 6.5,
        "rpe": "8-9",
        "tempo": "2-1-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 2.5
       }
      ]
     }
    ],
    "cierre": [
     {
      "exerciseId": "elevacion-talones-una-pierna",
      "series": 3,
      "repMin": 10,
      "repMax": 20,
      "cargaKgMin": 0,
      "cargaKgMax": 8.8,
      "rpe": "8-9",
      "tempo": "2-1-2",
      "porLado": true,
      "cargaNota": "sin peso al inicio; después 1 mancuerna"
     }
    ]
   },
   {
    "id": "B",
    "nombre": "Día B — pierna a un lado · espalda · pecho · brazos",
    "superseries": [
     {
      "grupo": "A",
      "ejercicios": [
       {
        "exerciseId": "sentadilla-bulgara",
        "series": 3,
        "repMin": 8,
        "repMax": 15,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": true,
        "cargaNota": "",
        "discosPorLadoLb": 5
       },
       {
        "exerciseId": "remo-inclinado-2-mancuernas",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 5
       }
      ]
     },
     {
      "grupo": "B",
      "ejercicios": [
       {
        "exerciseId": "press-militar-pie",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "7-8",
        "tempo": "2-0-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 5
       },
       {
        "exerciseId": "curl-biceps",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "8-9",
        "tempo": "2-0-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 5
       }
      ]
     },
     {
      "grupo": "C",
      "ejercicios": [
       {
        "exerciseId": "press-piso",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 8.8,
        "cargaKgMax": 11.1,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 7.5
       },
       {
        "exerciseId": "plancha-lateral",
        "series": 2,
        "tiempoSeg": "20-40",
        "porLado": true,
        "cargaNota": ""
       }
      ]
     }
    ],
    "cierre": [
     {
      "exerciseId": "extension-triceps-sobre-cabeza",
      "series": 3,
      "repMin": 10,
      "repMax": 20,
      "cargaKgMin": 8.8,
      "cargaKgMax": 11.1,
      "rpe": "8-9",
      "tempo": "2-1-1",
      "porLado": false,
      "cargaNota": "1 mancuerna a dos manos",
      "discosPorLadoLb": 7.5
     }
    ]
   },
   {
    "id": "C",
    "nombre": "Día C — pierna a un lado · espalda · pecho · hombro",
    "superseries": [
     {
      "grupo": "A",
      "ejercicios": [
       {
        "exerciseId": "zancada-inversa",
        "series": 3,
        "repMin": 8,
        "repMax": 15,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "7-8",
        "tempo": "2-0-1",
        "porLado": true,
        "cargaNota": "",
        "discosPorLadoLb": 5
       },
       {
        "exerciseId": "remo-inclinado-2-mancuernas",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 5
       }
      ]
     },
     {
      "grupo": "B",
      "ejercicios": [
       {
        "exerciseId": "peso-muerto-rumano-una-pierna",
        "series": 3,
        "repMin": 8,
        "repMax": 15,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "7-8",
        "tempo": "3-0-1",
        "porLado": true,
        "cargaNota": "",
        "discosPorLadoLb": 5
       },
       {
        "exerciseId": "flexiones-manos-elevadas",
        "series": 3,
        "repMin": 6,
        "repMax": 20,
        "rpe": "7-8",
        "tempo": "2-1-1",
        "porLado": false,
        "cargaNota": ""
       }
      ]
     },
     {
      "grupo": "C",
      "ejercicios": [
       {
        "exerciseId": "curl-martillo",
        "series": 3,
        "repMin": 8,
        "repMax": 20,
        "cargaKgMin": 6.5,
        "cargaKgMax": 8.8,
        "rpe": "8-9",
        "tempo": "2-0-1",
        "porLado": false,
        "cargaNota": "",
        "discosPorLadoLb": 5
       },
       {
        "exerciseId": "elevacion-talones-una-pierna",
        "series": 3,
        "repMin": 10,
        "repMax": 20,
        "cargaKgMin": 0,
        "cargaKgMax": 8.8,
        "rpe": "8-9",
        "tempo": "2-1-2",
        "porLado": true,
        "cargaNota": "sin peso al inicio; después 1 mancuerna"
       }
      ]
     }
    ],
    "cierre": [
     {
      "exerciseId": "elevacion-lateral",
      "series": 3,
      "repMin": 12,
      "repMax": 30,
      "cargaKgMin": 4.3,
      "cargaKgMax": 6.5,
      "rpe": "8-9",
      "tempo": "2-0-1",
      "porLado": false,
      "cargaNota": "",
      "discosPorLadoLb": 2.5
     }
    ]
   }
  ]
 },
 "ejercicios": {
  "ejercicios": [
   {
    "id": "sentadilla-goblet",
    "nombre": "Sentadilla goblet",
    "grupos": [
     "Cuádriceps",
     "Glúteo"
    ],
    "patron": "Rodilla-dominante",
    "equipo": "1 mancuerna",
    "tecnica": [
     "Sostené una mancuerna vertical contra el pecho, codos abajo.",
     "Pies al ancho de hombros, puntas ligeramente hacia afuera.",
     "Bajá empujando la cadera atrás y las rodillas hacia afuera hasta que los muslos queden paralelos al piso.",
     "Subí empujando con los talones y exhalando."
    ],
    "errores": [
     "Levantar los talones al bajar.",
     "Redondear la espalda baja."
    ],
    "seguridad": "Exhalá al subir, no aguantés la respiración. Si pasás de 12 kg juntando discos, revisá antes de cada serie que la rosca quede bien cerrada.",
    "imagen": "img/sentadilla-goblet.jpg",
    "enRutina": true
   },
   {
    "id": "remo-una-mano",
    "nombre": "Remo a una mano con apoyo",
    "grupos": [
     "Espalda (dorsal)",
     "Bíceps"
    ],
    "patron": "Tracción horizontal",
    "equipo": "1 mancuerna",
    "tecnica": [
     "Apoyá una mano y una rodilla en una silla; espalda plana, casi paralela al piso.",
     "Con la otra mano dejá colgar la mancuerna.",
     "Llevá el codo hacia la cadera apretando la escápula.",
     "Bajá con control completo."
    ],
    "errores": [
     "Rotar el tronco para ayudarte.",
     "Encoger el hombro hacia la oreja."
    ],
    "seguridad": "Mantené la espalda neutra. Si pasás de 12 kg juntando discos, revisá antes de cada serie que la rosca quede bien cerrada.",
    "imagen": "img/remo-una-mano.jpg",
    "enRutina": true
   },
   {
    "id": "press-piso",
    "nombre": "Press de piso con mancuernas",
    "grupos": [
     "Pecho",
     "Tríceps",
     "Hombro"
    ],
    "patron": "Empuje horizontal",
    "equipo": "2 mancuernas",
    "tecnica": [
     "Acostado boca arriba, rodillas flexionadas y pies planos.",
     "Mancuernas arriba del pecho, codos a unos 45° del cuerpo.",
     "Bajá hasta que los tríceps toquen el piso (pausa breve).",
     "Empujá hacia arriba exhalando."
    ],
    "errores": [
     "Abrir los codos a 90° (estrés de hombro).",
     "Rebotar los brazos en el piso."
    ],
    "seguridad": "Para acostarte y para levantarte, llevá las mancuernas pegadas al pecho.",
    "imagen": "img/press-piso.jpg",
    "enRutina": true
   },
   {
    "id": "flexiones-manos-elevadas",
    "nombre": "Flexiones con manos elevadas",
    "grupos": [
     "Pecho",
     "Tríceps",
     "Hombro"
    ],
    "patron": "Empuje horizontal",
    "equipo": "Peso corporal",
    "tecnica": [
     "Apoyá las manos en el borde de una mesa o cama firme, un poco más abiertas que los hombros.",
     "Llevá los pies atrás hasta que el cuerpo quede en línea recta.",
     "Bajá el pecho hacia el borde con los codos a unos 45° del cuerpo y hacé una pausa breve abajo.",
     "Empujá hasta estirar los brazos, exhalando."
    ],
    "errores": [
     "Dejar caer la cadera o subirla.",
     "Abrir los codos a 90°.",
     "Usar un apoyo que se mueve o resbala."
    ],
    "seguridad": "El pecho queda más alto que la cadera. Probá el apoyo antes de cargar el cuerpo. Cuando llegués a 20 repeticiones en todas las series, usá un apoyo más bajo, hasta llegar al piso.",
    "imagen": "img/flexiones-manos-elevadas.jpg",
    "enRutina": true
   },
   {
    "id": "peso-muerto-rumano",
    "nombre": "Peso muerto rumano",
    "grupos": [
     "Isquiotibiales",
     "Glúteo"
    ],
    "patron": "Cadera-dominante",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, mancuernas al frente de los muslos.",
     "Con las rodillas casi rectas (leve flexión), llevá la cadera hacia atrás bajando las mancuernas pegadas a las piernas.",
     "Sentí el estiramiento detrás del muslo.",
     "Volvé apretando los glúteos."
    ],
    "errores": [
     "Doblar mucho las rodillas (se vuelve sentadilla).",
     "Redondear la espalda."
    ],
    "seguridad": "La cadera va atrás y la espalda queda neutra; no aguantés la respiración.",
    "imagen": "img/peso-muerto-rumano.jpg",
    "enRutina": true
   },
   {
    "id": "elevacion-lateral",
    "nombre": "Elevación lateral",
    "grupos": [
     "Hombro (deltoide medio)"
    ],
    "patron": "Aislamiento",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, mancuernas a los lados, codos con leve flexión.",
     "Subí los brazos a los lados hasta la altura de los hombros.",
     "Bajá con control."
    ],
    "errores": [
     "Usar impulso o balanceo.",
     "Subir por encima del hombro con trampa."
    ],
    "seguridad": "Cargas livianas y movimiento estricto.",
    "imagen": "img/elevacion-lateral.jpg",
    "enRutina": true
   },
   {
    "id": "curl-biceps",
    "nombre": "Curl de bíceps",
    "grupos": [
     "Bíceps"
    ],
    "patron": "Aislamiento",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, palmas hacia el frente.",
     "Flexioná los codos subiendo las mancuernas sin mover los codos del costado.",
     "Bajá con control completo."
    ],
    "errores": [
     "Balancear el cuerpo.",
     "No bajar del todo."
    ],
    "seguridad": "Codos pegados al cuerpo.",
    "imagen": "img/curl-biceps.jpg",
    "enRutina": true
   },
   {
    "id": "sentadilla-bulgara",
    "nombre": "Sentadilla búlgara",
    "grupos": [
     "Cuádriceps",
     "Glúteo"
    ],
    "patron": "Rodilla-dominante (unilateral)",
    "equipo": "2 mancuernas",
    "tecnica": [
     "Empeine de un pie sobre una silla detrás de vos; mancuernas a los lados.",
     "Bajá flexionando la pierna de adelante hasta que el muslo quede paralelo al piso.",
     "Subí empujando con el talón delantero."
    ],
    "errores": [
     "Paso muy corto (la rodilla pasa la punta del pie).",
     "Inclinar demasiado el tronco."
    ],
    "seguridad": "Empezá sin peso si el equilibrio falla; tené una pared cerca.",
    "imagen": "img/sentadilla-bulgara.jpg",
    "enRutina": true
   },
   {
    "id": "press-militar-pie",
    "nombre": "Press militar de pie",
    "grupos": [
     "Hombro",
     "Tríceps"
    ],
    "patron": "Empuje vertical",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, mancuernas a la altura de los hombros.",
     "Empujá hacia arriba hasta extender los brazos, sin arquear la espalda.",
     "Bajá con control a los hombros."
    ],
    "errores": [
     "Arquear la zona lumbar.",
     "Empujar el peso hacia adelante."
    ],
    "seguridad": "Apretá glúteos y abdomen para no arquear; exhalá al empujar.",
    "imagen": "img/press-militar-pie.jpg",
    "enRutina": true
   },
   {
    "id": "peso-muerto-rumano-una-pierna",
    "nombre": "Peso muerto rumano a una pierna",
    "grupos": [
     "Isquiotibiales",
     "Glúteo"
    ],
    "patron": "Cadera-dominante (unilateral)",
    "equipo": "2 mancuernas",
    "tecnica": [
     "Parado en una pierna, con leve flexión de rodilla.",
     "Incliná el tronco hacia adelante mientras la pierna libre va hacia atrás, bajando las mancuernas.",
     "Volvé apretando el glúteo."
    ],
    "errores": [
     "Rotar la cadera hacia un lado.",
     "Perder el equilibrio por ir muy rápido."
    ],
    "seguridad": "Control, no peso. Tené un apoyo cerca; excelente para isquios y equilibrio.",
    "imagen": "img/peso-muerto-rumano-una-pierna.jpg",
    "enRutina": true
   },
   {
    "id": "remo-inclinado-2-mancuernas",
    "nombre": "Remo inclinado con 2 mancuernas",
    "grupos": [
     "Espalda (dorsal)",
     "Bíceps"
    ],
    "patron": "Tracción horizontal",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, tronco inclinado a ~45°, espalda plana.",
     "Dejá colgar las mancuernas y remá llevando los codos hacia atrás, apretando las escápulas.",
     "Bajá con control."
    ],
    "errores": [
     "Enderezar el tronco al tirar.",
     "Encoger los hombros."
    ],
    "seguridad": "Espalda neutra; si molesta la zona lumbar, reducí el peso.",
    "imagen": "img/remo-inclinado-2-mancuernas.jpg",
    "enRutina": true
   },
   {
    "id": "extension-triceps-sobre-cabeza",
    "nombre": "Extensión de tríceps sobre la cabeza",
    "grupos": [
     "Tríceps"
    ],
    "patron": "Aislamiento",
    "equipo": "1 mancuerna",
    "tecnica": [
     "De pie, sostené una mancuerna con ambas manos sobre la cabeza.",
     "Bajá por detrás de la cabeza flexionando solo los codos.",
     "Extendé hacia arriba."
    ],
    "errores": [
     "Abrir los codos hacia afuera.",
     "Mover los codos hacia adelante y atrás."
    ],
    "seguridad": "Codos quietos apuntando hacia arriba; cargá de forma progresiva por el hombro.",
    "imagen": "img/extension-triceps-sobre-cabeza.jpg",
    "enRutina": true
   },
   {
    "id": "elevacion-talones-pie",
    "nombre": "Elevación de talones de pie",
    "grupos": [
     "Pantorrilla"
    ],
    "patron": "Aislamiento",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie (mejor con las puntas sobre un escalón), mancuernas a los lados.",
     "Subí sobre las puntas lo más alto posible; pausá 1 s arriba.",
     "Bajá lento estirando la pantorrilla."
    ],
    "errores": [
     "Rango de movimiento corto.",
     "Rebotar en el punto bajo."
    ],
    "seguridad": "Hacé la pausa arriba y apoyate en una pared si perdés el equilibrio.",
    "imagen": "img/elevacion-talones-pie.jpg",
    "enRutina": false
   },
   {
    "id": "zancada-inversa",
    "nombre": "Zancada inversa (reverse lunge)",
    "grupos": [
     "Cuádriceps",
     "Glúteo"
    ],
    "patron": "Rodilla-dominante (unilateral)",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, mancuernas a los lados.",
     "Dá un paso atrás y bajá hasta que la rodilla trasera casi toque el piso.",
     "Empujá con el talón delantero para volver."
    ],
    "errores": [
     "Paso muy corto.",
     "Inclinar demasiado el tronco al frente."
    ],
    "seguridad": "El paso atrás es más estable para la rodilla que la zancada al frente.",
    "imagen": "img/zancada-inversa.jpg",
    "enRutina": true
   },
   {
    "id": "press-piso-neutro",
    "nombre": "Press de piso agarre neutro",
    "grupos": [
     "Pecho",
     "Tríceps"
    ],
    "patron": "Empuje horizontal",
    "equipo": "2 mancuernas",
    "tecnica": [
     "Igual que el press de piso, pero con las palmas enfrentadas (agarre neutro).",
     "Codos más cerca del cuerpo.",
     "Bajá hasta tocar el piso y empujá hacia arriba."
    ],
    "errores": [
     "Abrir los codos.",
     "Rebotar en el piso."
    ],
    "seguridad": "El agarre neutro es más amable con el hombro.",
    "imagen": "img/press-piso-neutro.jpg",
    "enRutina": false
   },
   {
    "id": "puente-gluteo",
    "nombre": "Puente de glúteo con mancuerna",
    "grupos": [
     "Glúteo",
     "Isquiotibiales"
    ],
    "patron": "Cadera-dominante",
    "equipo": "1 mancuerna",
    "tecnica": [
     "Boca arriba, rodillas flexionadas, pies planos.",
     "Mancuerna sobre la cadera, sostenida con las manos.",
     "Subí la cadera apretando los glúteos hasta alinear tronco y muslo; pausá 1–2 s.",
     "Bajá con control."
    ],
    "errores": [
     "Hiperextender la zona lumbar arriba.",
     "Empujar con la punta de los pies."
    ],
    "seguridad": "Mantené la cabeza apoyada y no arqueés la espalda baja.",
    "imagen": "img/puente-gluteo.jpg",
    "enRutina": false
   },
   {
    "id": "curl-martillo",
    "nombre": "Curl martillo",
    "grupos": [
     "Bíceps",
     "Braquial"
    ],
    "patron": "Aislamiento",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie, palmas enfrentadas (agarre neutro, como un martillo).",
     "Flexioná los codos sin moverlos del costado.",
     "Bajá con control."
    ],
    "errores": [
     "Balanceo del cuerpo.",
     "Rango parcial."
    ],
    "seguridad": "Trabaja el grosor del brazo; codos fijos.",
    "imagen": "img/curl-martillo.jpg",
    "enRutina": true
   },
   {
    "id": "aperturas-invertidas",
    "nombre": "Aperturas invertidas (pájaros)",
    "grupos": [
     "Hombro (deltoide posterior)",
     "Espalda alta"
    ],
    "patron": "Aislamiento",
    "equipo": "2 mancuernas",
    "tecnica": [
     "Tronco inclinado a ~45°, mancuernas colgando.",
     "Con leve flexión de codo, abrí los brazos a los lados apretando la parte de atrás de los hombros.",
     "Bajá con control."
    ],
    "errores": [
     "Usar peso alto y hacer trampa con la espalda.",
     "Subir con impulso."
    ],
    "seguridad": "Livianas y estrictas; mejora la postura.",
    "imagen": "img/aperturas-invertidas.jpg",
    "enRutina": true
   },
   {
    "id": "farmer-carry",
    "nombre": "Caminata del granjero (farmer carry)",
    "grupos": [
     "Core",
     "Trapecio",
     "Antebrazo"
    ],
    "patron": "Acarreo",
    "equipo": "2 mancuernas",
    "tecnica": [
     "De pie con una mancuerna en cada mano, hombros hacia atrás, tronco firme.",
     "Caminá con pasos cortos y controlados durante el tiempo indicado.",
     "Respirá normal."
    ],
    "errores": [
     "Encorvarse.",
     "Aguantar la respiración."
    ],
    "seguridad": "Respirá normal. Para dejar las mancuernas en el piso, flexioná las rodillas.",
    "imagen": "img/farmer-carry.jpg",
    "enRutina": false
   },
   {
    "id": "plancha-frontal",
    "nombre": "Plancha frontal",
    "grupos": [
     "Core (anti-extensión)"
    ],
    "patron": "Isometría",
    "equipo": "Peso corporal",
    "tecnica": [
     "Antebrazos y puntas de los pies en el piso, cuerpo en línea recta.",
     "Apretá abdomen y glúteos sin dejar caer la cadera.",
     "Aguantá el tiempo respirando normal."
    ],
    "errores": [
     "Cadera muy alta o muy baja.",
     "Aguantar la respiración."
    ],
    "seguridad": "Respirá normal. Si la espalda baja se hunde, terminá la serie.",
    "imagen": "img/plancha-frontal.jpg",
    "enRutina": false
   },
   {
    "id": "suitcase-carry",
    "nombre": "Caminata maleta (suitcase carry)",
    "grupos": [
     "Core (oblicuos)",
     "Antebrazo"
    ],
    "patron": "Acarreo (unilateral)",
    "equipo": "1 mancuerna",
    "tecnica": [
     "Una sola mancuerna en una mano, como una maleta.",
     "Caminá sin inclinarte hacia el lado del peso; el tronco se mantiene vertical.",
     "Cambiá de lado."
    ],
    "errores": [
     "Inclinarse hacia el peso.",
     "Encoger el hombro."
    ],
    "seguridad": "Fortalece el costado del tronco; respirá normal.",
    "imagen": "img/suitcase-carry.jpg",
    "enRutina": false
   },
   {
    "id": "dead-bug",
    "nombre": "Dead bug (bicho muerto)",
    "grupos": [
     "Core (anti-extensión)"
    ],
    "patron": "Control",
    "equipo": "Peso corporal",
    "tecnica": [
     "Boca arriba, brazos hacia el techo, caderas y rodillas a 90°.",
     "Bajá el brazo y la pierna opuestos estirándolos, sin despegar la lumbar del piso.",
     "Volvé y alterná lados."
    ],
    "errores": [
     "Arquear la zona lumbar.",
     "Ir muy rápido."
    ],
    "seguridad": "Mantené la espalda baja pegada al piso.",
    "imagen": "img/dead-bug.jpg",
    "enRutina": false
   },
   {
    "id": "elevacion-talones-una-pierna",
    "nombre": "Elevación de talones a una pierna",
    "grupos": [
     "Pantorrilla"
    ],
    "patron": "Aislamiento (unilateral)",
    "equipo": "1 mancuerna",
    "tecnica": [
     "Parado en una pierna (mejor con la punta en un escalón), una mancuerna del mismo lado.",
     "La otra mano se apoya para el equilibrio.",
     "Subí sobre la punta, pausá arriba y bajá lento."
    ],
    "errores": [
     "Rango corto.",
     "Rebotar."
    ],
    "seguridad": "Mayor rango unilateral; sostené algo para el equilibrio.",
    "imagen": "img/elevacion-talones-una-pierna.jpg",
    "enRutina": true
   },
   {
    "id": "plancha-lateral",
    "nombre": "Plancha lateral",
    "grupos": [
     "Core (oblicuos)"
    ],
    "patron": "Isometría",
    "equipo": "Peso corporal",
    "tecnica": [
     "De lado, apoyado en un antebrazo, cuerpo en línea recta.",
     "Subí la cadera y mantené la alineación.",
     "Aguantá el tiempo y cambiá de lado."
    ],
    "errores": [
     "Dejar caer la cadera.",
     "Rotar el tronco."
    ],
    "seguridad": "Cadera alta, respiración normal.",
    "imagen": "img/plancha-lateral.jpg",
    "enRutina": true
   }
  ]
 },
 "progresion": "# Progresión y cuándo cambiar\n\nNada cambia por calendario: mandan tus registros.\n\n## 1. Las dos primeras semanas\n\nHacé 2 series de cada ejercicio, con el peso inicial y buena técnica. Desde la semana 3, pasá a las series de la tabla.\n\n## 2. Cuándo subir el peso — doble progresión\n\n1. Empezá en el **extremo bajo** del rango de repeticiones.\n2. Sesión a sesión, sumá repeticiones con el mismo peso.\n3. Cuando lográs el **extremo alto** en **todas las series**, dentro del RPE indicado, subí **un escalón de discos** y volvé al extremo bajo.\n\nCon tus discos, cada escalón sube 5 lb (2,3 kg) por mancuerna. Es un salto grande, y por eso los rangos son amplios: hay que ganar bastantes repeticiones antes de subir.\n\nEjemplo: press de piso 3×8–20 con 5 + 2,5 lb por lado. Cuando hagás 3×20 con RPE 8 o menos, pasás a 10 lb por lado y buscás 3×8. Si no llegás a 8, volvé al peso anterior una semana más.\n\nCon 4 discos de 1,25 lb el salto baja a la mitad. En ese caso alcanza con llegar a 15 repeticiones, o a 25 en elevación lateral y aperturas.\n\n## 3. Cuando llegás al techo de tus mancuernas\n\nEl techo es 12 kg por mano en los ejercicios con dos mancuernas. Seguí en este orden:\n\n1. **Una sola mancuerna más pesada** en goblet y remo a una mano: pasá discos de una barra a la otra, si caben y la rosca cierra bien.\n2. **Versión a una pierna o un brazo.**\n3. **Más repeticiones**, hasta 30 por serie, terminando cerca del límite.\n4. **Más discos**, cuando los anteriores ya no alcancen.\n\nBajar más lento no cuenta como progreso: controlá la bajada siempre igual.\n\nEn las flexiones se progresa bajando la altura del apoyo hasta llegar al piso.\n\n## 4. Cuándo hacer una semana suave\n\nHacé una semana con **2 series** por ejercicio y **un escalón menos** solo si pasa algo de esto:\n\n- El rendimiento baja **dos sesiones seguidas** en varios ejercicios.\n- Venís de una enfermedad o de varios días durmiendo mal.\n\n## 5. Cuándo cambiar un ejercicio\n\nCambiá solo el ejercicio que lo necesite, no todo el bloque:\n\n- No mejora ni en peso ni en repeticiones en **3 sesiones seguidas**, aunque estés comiendo y durmiendo bien.\n- Molesta, aun con menos peso y buena técnica.\n\nBuscá otro del mismo patrón de movimiento. Cada 8–12 semanas revisá el bloque completo.\n\n> Recordá: para ganar músculo hacen falta la comida y el sueño, no solo el entrenamiento.\n",
 "perfil": "# Reglas de seguridad\n\nLa web muestra estas secciones en «Cuándo cambiar algo», bajo «Cuidado». «Cuándo parar y consultar» también se abre desde Hoy. Son indicaciones generales.\n\n## Durante la sesión\n\n- **En los ejercicios grandes** terminá cada serie con 2 o 3 repeticiones de sobra. **En los pequeños**, con 1 o 2.\n- **Exhalá al esforzarte**, al subir o empujar. No aguantés la respiración.\n- Si la técnica cambia, la serie terminó.\n\n## Alrededor del entrenamiento\n\n- **Antes:** comé algo liviano una o dos horas antes y calentá 5 minutos.\n- **Después:** comé proteína en cada comida del día y dormí lo suficiente.\n- Dejá al menos un día de por medio entre sesiones.\n\n## Cuándo parar y consultar\n\nPará y consultá con un profesional de salud si aparece:\n\n- Dolor en el pecho, o una falta de aire fuera de lo normal para el esfuerzo.\n- Mareo, desmayo o palpitaciones.\n- Dolor agudo en una articulación durante un ejercicio.\n- Una molestia que sigue igual o empeora después de varios días.\n\nSi no hacés ejercicio desde hace tiempo o tenés una condición de salud, consultá antes de empezar.\n"
};
