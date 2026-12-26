# Endurecer el banco: instrucciones para cada lote

Objetivo (Alfredo, 26 dic 2026): las preguntas deben ser de nivel **difícil, muy difícil, experto o "mortal"**. Las respuestas deben hacer dudar incluso a un nefrólogo preparado. El examen del Consejo Mexicano de Nefrología es el 16 de enero de 2027.

## Qué haces en cada pregunta del lote
1. **Distractores del mismo eje que la correcta.** Si la pregunta pide un dato fino, todas las opciones deben ser verosímiles en ese mismo eje:
   - **Dosis:** dosis cercanas de ese mismo fármaco o esquema (p. ej., 0.5 / 0.75 / 1 / 1.5 mg/kg); no cinco fármacos distintos.
   - **Duración o momento:** 3 / 6 / 9 / 12 meses; antes, durante o después de X.
   - **Umbral o punto de corte:** cifras vecinas en la misma unidad.
   - **Criterios diagnósticos o de respuesta:** variantes que solo difieren en un componente (proteinuria <0.5 contra <0.3 g/g, a 6 contra 12 meses, con o sin TFG estable).
   - **Definiciones y clasificaciones:** la clase vecina, el subtipo hermano, la definición del consenso anterior.
   - **Tratamiento:** esquemas parecidos (con o sin inducción, otra combinación de la misma familia, la recomendación de la guía anterior).
   - **Etiología o patología:** cuando la pregunta es "¿qué enfermedad es?", mantén **patologías distintas**, pero que compartan el cuadro, de modo que solo el dato fino del caso las separe.
2. **Ninguna pista de forma:**
   - **Sin paréntesis** en ninguna opción. Integra la sigla o el dato en la frase o quítalo.
   - **Longitud parecida:** todas las opciones dentro de ±25 % de la longitud media. La correcta no debe ser la más larga; procura que sea la más larga en menos del 20 % del lote.
   - **Sin palabras absolutas** que delaten («siempre», «nunca», «solo», «todos») salvo que la correcta también las use.
   - **Sin repetir en la correcta una palabra exacta del enunciado** que las demás no tengan.
   - **Misma estructura gramatical** en las cinco opciones.
   - **Letra de la clave:** no la muevas sin razón. Si reordenas, mantén el lote balanceado: ninguna letra con más del 30 %.
3. **Enunciado y caso.** Si el enunciado es obvio, puedes endurecer la viñeta con un dato que obligue a integrar (comorbilidad, laboratorio, tiempo de evolución) sin cambiar lo que se evalúa. Respeta las series: si la pregunta tiene `serie_id` y depende de un `caso` común, no cambies el caso compartido; cambia solo `continuacion`, `enunciado` u opciones.
4. **Exactitud médica primero.** Las etiquetas formales de la correcta (respuesta parcial o completa, estadio, clase) deben coincidir exactamente con la definición de la guía vigente. La correcta debe seguir siendo correcta y única. Cada distractor debe ser claramente incorrecto para quien domina el tema, aunque parezca correcto a quien no. Si dudas de una cifra, verifícala (PubMed, búsqueda web, KDIGO vigente, docs/GUIAS_VIGENTES.md). No inventes ni cites PMID de memoria. Fuentes según CLAUDE.md.
5. **Explicaciones.**
   - Reescribe `explicaciones` para las cinco letras: por qué cada distractor es incorrecto, con el dato fino que lo separa.
   - La explicación visible debe tener ≤40 palabras; lo demás va después.
   - Ajusta la `perla` si hace falta.
6. **Si la pregunta ya es difícil y sin pistas, no la toques:** solo agrégala a `hechas.json`.

## Cómo se guarda
- El lote se obtiene con `python3 tools/dificultad.py --lote N --tam 100`. Ese comando lee `dist/bank_corregido.json`; si cambió `data/correcciones.json`, regenéralo antes con `python3 build.py >/dev/null && python3 tools/exportar_banco.py`.
- Escribe cada cambio en `data/correcciones.json`, con la clave igual al `id`:
  - **Si la entrada ya existe,** actualiza sus campos sin borrar los demás y añade al `motivo` « · Endurecida 26 dic 2026».
  - **Si no existe,** crea `{"motivo": "Endurecida 26 dic 2026: <qué cambió>", ...campos cambiados}`. Los campos posibles son `caso`, `continuacion`, `enunciado`, `opciones`, `clave`, `explicaciones` y `perla`.
- Añade cada id revisado, cambiado o no, a `data/endurecer/hechas.json` (lista JSON).
- Usa un script de Python para fusionar, nunca edición a mano del JSON completo; conserva `ensure_ascii=False, indent=1`.

## Validación del lote
- Corre `python3 build.py >/dev/null && python3 tools/exportar_banco.py && python3 tools/endurecer_check.py <ids del lote>`. El check revisa paréntesis, longitudes, la correcta más larga y el balance de letras. Corrige hasta que pase.
- Luego, `node tests/estudio.js | tail -1` → PASA.
- Commit en español, con el final de atribución que pide la sesión. Sin push.
- Reporta en ≤15 renglones:
  - cuántas cambiaste;
  - 3 ejemplos de antes y después;
  - las dudas médicas para Alfredo;
  - las claves que cambiaron de contenido.
