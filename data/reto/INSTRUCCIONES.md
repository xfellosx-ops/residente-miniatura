# Examen Mortal: instrucciones para cada lote

Pidió Alfredo (26 dic 2026): 500 preguntas **nuevas**, que no estén en el banco general. El estilo es el del Consejo Mexicano de Nefrología, ABIM/ASN Nephrology Board, ESENeph y las plataformas de preparación de posgrado. El nivel va de difícil a «mortal»: un examen hecho para reprobar, donde hasta un experto dude. Se desbloquea al terminar el juego o al llevar el 60 % del banco.

## Reparto
- **Temas y cuotas:** `data/reto/plan.json` asigna las cuotas por tema y los temas de cada lote (`lotes[0]`…`lotes[4]`). Cubre la cuota de cada tema de tu lote, ±1.
- **Niveles en tu lote:** 40 % `dificil`, 40 % entre `muy_dificil` y `experto`, y 20 % `mortal`.
- **Series:** al menos el 40 % de las preguntas en series de 2–4 preguntas sobre un mismo caso (`serie_id` común, `orden` 1..n, `caso` en la primera y `continuacion` en las siguientes). Las series pueden traer dos casos distintos que se comparan. El resto son casos sueltos.
- **Formato de las preguntas:** siempre caso clínico o escenario: datos de laboratorio, biopsia, imagen descrita, evolución en el tiempo. Nada de definiciones sueltas.

## Qué es «mortal»
- **Respuestas del mismo eje.** Las cinco opciones son del mismo tipo y todas verosímiles: dosis vecinas, tiempos vecinos, umbrales vecinos, la clase o el subtipo hermano, la recomendación de la guía anterior contra la actual, el segundo paso correcto contra el primero.
- **Un solo dato decide.** Lo decide un dato del caso que hay que integrar (por ejemplo, TFG que cambia la dosis, anti-PLA2R negativo con IgG4 positivo, un fármaco concomitante, el tiempo desde el trasplante). La respuesta correcta es única y defendible con la guía vigente.
- **Trampas de examen real.** Valen excepciones a la regla, contraindicaciones relativas, «¿qué NO harías?» (con moderación, máximo 15 %), el orden de pasos y los cálculos con números realistas.
- **Sin pistas de forma.** Nada de paréntesis en las opciones. Las cinco dentro de ±25 % de la longitud media; la correcta es la más larga en menos del 20 %. Sin palabras absolutas que delaten, con la misma estructura gramatical y las letras balanceadas.
- **No repetir el banco.** Antes de escribir un tema, revisa qué pregunta ya `dist/bank_corregido.json` (`grep` por subtema) y busca otro ángulo, otro dato u otra decisión. El verificador rechaza las preguntas demasiado parecidas.

## Exactitud
- **Fuentes.** Las de CLAUDE.md: CCN 7.ª ed., KDIGO vigente y borradores (`docs/GUIAS_VIGENTES.md`), ISPD, Banff 2022, consensos y ensayos de ≤5 años (o anteriores si son parteaguas).
- **Verificación.** Comprueba en PubMed o en la web toda cifra de la que no estés seguro. No cites PMID de memoria; cita guía y año, o autor, revista y año. Si no puedes verificar algo, no lo uses como clave.
- **Etiquetas formales.** Las de la clave (estadio, clase, «respuesta parcial») deben coincidir con la definición de la guía vigente.
- **Coherencia.** No contradigas cifras que el banco usa en otras preguntas. Si crees que el banco está mal, anótalo en tu reporte.

## Formato
Escribe `data/reto/loteN.json` (N = tu número de lote, de 1 a 5): una lista de objetos con estos campos:
```
id "RT<N>-<n>", serie_id "RT<N>-S<k>" (o igual al id si es suelta), orden, tema (exacto de plan.json),
subtema, dificultad, caso, continuacion, enunciado, opciones {A..E}, clave, explicaciones {A..E},
perla, referencias [..], origen "RETO-2026", peso 3
```
- **Explicaciones.** La de la clave empieza con «Correcto.», en ≤40 palabras visibles; puede seguir un segundo párrafo tras «\n\n». Cada distractor explica el dato fino que lo descarta.
- **Perla.** Una frase memorable de ≤25 palabras.

## Validación
1. Trabaja en bloques de 20 y corre `python3 tools/reto_check.py data/reto/loteN.json` después de cada bloque. Al final debe decir **RETO PASA**.
2. Haz commit en español con el final de atribución de la sesión, sin push.
3. Reporta en ≤12 renglones:
   - número de preguntas por nivel;
   - 2 ejemplos «mortales» con su clave y por qué engaña;
   - dudas médicas;
   - posibles errores que veas en el banco.
