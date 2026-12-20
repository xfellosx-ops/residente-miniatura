# Mazos de minijuegos (data/minijuegos/*.json)

Cada archivo es una lista de objetos:

```json
{"id":"R21-001","tema_id":21,"cat":"criterio","q":"¿Umbral de MFI que suele definir un DSA relevante en Luminex?",
 "opts":[">1000-1500",">10 000"],"a":0,"x":"≤25 palabras: por qué, con el dato clave.","ref":"KDIGO 2020 candidato a trasplante"}
```

- `q`: pregunta corta y directa, ≤110 caracteres (mazo `hla` puede usar `datos`, ≤220 caracteres, para la tabla del caso).
- `opts`: 2 o 3 opciones (o `["Verdadero","Falso"]`). Opciones parecidas entre sí: mismo tipo de dato, longitud dentro de ±25 % de la media, sin paréntesis ni absolutos («siempre», «nunca», «solo») que delaten. Valores numéricos vecinos y plausibles.
- `a`: índice (0-based) de la correcta. Reparte la posición de la correcta de forma balanceada.
- `x`: explicación ≤25 palabras que enseña el porqué (no repite la pregunta).
- `ref`: fuente vigente según `docs/GUIAS_VIGENTES.md` y la política de CLAUDE.md (CCN 7.ª ed., KDIGO incluidos borradores, IMIN; lo demás ≤5 años salvo parteaguas). No citar PMID de memoria.
- `cat`: blanco | interaccion | ajuste | banff | donante | concepto | definicion | criterio | histo | clinica | clasif | dx | corte | respuesta | tx | dosis | mecanismo | adverso | ensayo | interpretacion | riesgo | induccion
- `tema_id`: 1–26 según `data/temario.json`.
- Español de México. Nada de datos de pacientes reales.
