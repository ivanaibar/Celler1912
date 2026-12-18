---
name: verificar-juego
description: Verifica Celler1912 en el navegador tras cambios de escena, cámara, controles o recursos 3D.
---

# Verificar el juego

1. Ejecuta `npm run check` con la versión de Node de `.nvmrc`. Si la rama incluye `test:e2e`, sigue el [README](../../../README.md) para ejecutar Playwright sobre la compilación recién generada.
2. Si el cambio afecta al aspecto o la interacción, abre la compilación o la vista previa del PR. Para una escena nueva, comprueba el contenido visible del lienzo y registra errores de consola o de carga.
3. Para cambios de controles, prueba caminar y mirar simultáneamente con teclado y ratón. En un móvil real, mantén un dedo en el control de movimiento y gira la cámara con otro. Cuando exista el recorrido, repite ambas acciones al cruzar el umbral.
4. Adjunta al PR el resultado de las comprobaciones pertinentes y una captura si aclara un fallo o un cambio visual. Identifica el navegador o dispositivo y qué comprobaciones quedan pendientes.
