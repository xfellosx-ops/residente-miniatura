# Examen Mortal en formato board (ABIM Nephrology, NephSAP, MKSAP, AMBOSS y UWorld)

Objetivo: que cada caso se lea como una pregunta de certificación internacional en nefrología. La dificultad debe venir de **integrar mucha información**, no de trucos de redacción. El examen del Consejo usa casos seriados; los boards usan viñetas largas con tabla de laboratorio. Aquí se combinan las dos cosas.

## Qué cambia en cada pregunta
1. **Viñeta inicial** (`orden` 1 o pregunta suelta): de **140 a 220 palabras** (el verificador acepta de 100 a 260), en este orden:
   - edad, sexo y contexto (lugar de atención);
   - motivo de consulta con su cronología;
   - antecedentes y **fármacos con dosis**;
   - exploración física con signos vitales completos (TA, FC, FR, temperatura, SpO₂, peso o IMC) y los hallazgos pertinentes;
   - **datos de distracción realistas**: uno o dos hallazgos que no cambian la respuesta pero tientan hacia un distractor, como en los boards;
   - estudios de imagen, biopsia o sedimento descritos con palabras, si aplica.
2. **Tabla de laboratorio** en el campo nuevo `labs`: lista de filas `["Estudio", "valor con unidades", "referencia opcional"]`, de 6 a 14 filas. Pon referencia solo en los estudios poco comunes (por ejemplo, complemento, cadenas ligeras o copeptina), como hacen los boards. No repitas en el texto los valores que ya van en la tabla. **No pongas valores derivados que el examinando debe calcular**: anión gap, brecha osmolar, gradiente transtubular de potasio, FENa ni ΔAG/ΔHCO₃. Da los valores crudos para que los calcule, como en el board. La TFGe sí va, porque el laboratorio la reporta.
3. **Continuaciones** de una serie (`orden` ≥2): `continuacion` de 30 a 90 palabras con la evolución (días o semanas después, qué se hizo, qué pasó) y, si hay datos nuevos, su propia `labs` corta (2 a 6 filas).
4. **Enunciado**: una sola pregunta estándar de board, por ejemplo:
   - «¿Cuál es el siguiente paso más apropiado?»
   - «¿Cuál es el diagnóstico más probable?»
   - «¿Qué mecanismo explica mejor…?»
   - «¿Cuál de los siguientes es el mejor tratamiento inicial?»
   - «¿Qué estudio confirma el diagnóstico?»

   Las preguntas negativas («¿cuál NO…?») no pueden pasar del 10 %.
5. **Opciones**: cortas y homogéneas, de 3 a 12 palabras, todas de la misma categoría (todas fármacos con dosis, todas diagnósticos o todas estudios). Sin paréntesis, dentro de ±25 % de longitud, y la correcta no puede ser la más larga en más del 20 %. Conserva la **letra de la clave** de cada pregunta para no romper el balance de letras.
6. **Lo que se conserva**: `id`, `serie_id`, `orden`, `tema`, `subtema`, `dificultad`, `clave` (la letra), `referencias`, `origen` y `peso`. La **respuesta médica correcta no cambia**: la viñeta nueva debe sostener la misma clave y ningún dato añadido puede volver defendible otro distractor. Si cambias las opciones, reescribe sus `explicaciones`: la de la clave empieza con «Correcto.»; las demás dicen en una o dos frases por qué no, con el dato de la viñeta que la descarta. La `perla` queda de 25 palabras o menos.
7. **Exactitud**: las cifras nuevas que añadas (signos vitales y laboratorios) deben ser fisiológicamente coherentes entre sí: el anión gap debe cuadrar, el pH con el pCO₂ y el HCO₃, la osmolalidad calculada con la medida, y la TFGe con la creatinina, la edad y el sexo (CKD-EPI 2021). **Calcula**; no inventes.
8. **Idioma y unidades**: español de México; mg/dL, mEq/L y mmol/L como en México; nombres genéricos de los fármacos.

## Proceso
- Trabaja en bloques de 20 y corre el verificador en cada bloque:
  ```
  python3 tools/reto_check.py --board data/reto/loteN.json
  python3 tools/reto_check.py data/reto/lote*.json
  ```
  Los dos deben decir RETO PASA.
- Sobrescribe el `loteN.json` de tu lote con las preguntas ya convertidas.
- Haz commit sin push y reporta en 150 palabras o menos:
  - el promedio de palabras de las viñetas;
  - dos ejemplos (id y una línea cada uno);
  - qué cifras verificaste;
  - las dudas médicas.
