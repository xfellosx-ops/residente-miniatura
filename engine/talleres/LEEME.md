# Talleres clínicos — cómo escribir un módulo

Cada archivo `engine/talleres/NN_nombre.js` se concatena (en orden) dentro del motor al construir. El núcleo es `00_nucleo.js`.

Registrar:
```js
taller({id:"acidobase", icon:"⚗️", titulo:"Ácido-base", desc:"…", grupo:"1 · Para el Consejo", orden:10,
  abrir:back=>tMenu("⚗️ ÁCIDO-BASE","intro",[{icon:"🧮",t:"Calculadora",d:"…",fn:b=>tCalc({...},b)},
   {icon:"🩺",t:"Casos",fn:b=>tCasos("…",[caso1,caso2],b)},{icon:"📖",t:"Aprende",fn:b=>tLamina("…",pasos,b)}],back)});
```
Piezas: `tCalc` (calculadora con campos, resultados con semáforo, fórmulas y pantalla canvas opcional `pantalla(ctx,v,res)` 320×192 o `anima`),
`tCaso` (caso con estado; cada opción muta el estado y muestra su consecuencia; `pts` 0–2; no siempre hay una sola correcta),
`tCasos`, `tLamina` (pasos animados 160×96 escalados ×2), `tTabla` (tabla comparativa con filas que se resaltan y lámina opcional; ponle `dib` para que la prueba la reconozca), `tMenu`, `TPAL` (paleta), `tN` (número es-MX), `tTxt`, `tBox`.
Reglas: español de México; explicación visible ≤40 palabras; referencias vigentes (KDIGO/ISPD/XTRIP/ASFA…); nada de nombres de pacientes reales;
no imitar logotipos comerciales (pantallas "estilo" máquina con colores de líneas habituales).
