---
name: verificar-juego
description: Verifica Celler1912 en el navegador tras cambios de escena, cámara, controles o recursos 3D.
---

# Verificar el juego

1. Ejecuta `npm run check` con la versión de Node de `.nvmrc`. Sigue el [README](../../../README.md) para ejecutar Playwright sobre la compilación recién generada cuando esté disponible.
2. Abre la compilación o la vista previa del PR. Comprueba el renderizado y los errores de consola o de carga. Ante un cambio visual, compara las zonas afectadas desde puntos de vista equivalentes.
3. Recorre el juego desde la calle, cruza la puerta y llega a la barra. Si cambia un paso del interior, recórrelo y comprueba sus colisiones. Prueba caminar y mirar a la vez con teclado y ratón en ordenador o con dos dedos en un móvil real, según los dispositivos afectados. Para cambios de controles comprueba también el giro mientras cruzas el umbral.
4. Adjunta al PR los resultados y una captura si aclara un fallo o un cambio visual. Identifica los navegadores y dispositivos probados. Registra por separado las comprobaciones en hardware real, las emuladas y las pendientes. Si quieres observar cómo descubre el recorrido una persona, usa [hacer-playtest](../hacer-playtest/SKILL.md).
