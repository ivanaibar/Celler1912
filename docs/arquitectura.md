# Arquitectura de Celler1912

## Visita

- `src/visit/` contiene las reglas de movimiento, giro y ubicación, junto con el contrato mínimo que usa el controlador. Sus dependencias se mantienen dentro de la visita y de TypeScript.
- `src/controls.ts` adapta teclado, ratón y punteros táctiles al contrato del visitante. `src/walk-camera.ts` y `src/scene.ts` adaptan la cámara, las colisiones y la geometría a Babylon.js.
- `src/visit/celler-layout.ts` comparte los límites estimados del local entre la detección de zona y los constructores de calle e interior de `src/celler/`. Las [referencias de la recreación](referencias-celler.md) explican qué elementos se observaron.
- `src/main.ts` conecta el motor, la visita y el DOM. El navegador y Babylon.js se prueban en sus propios puntos de integración. Las reglas puras se prueban con datos simples.

## Clientes del Celler

- `src/visit/crowd.ts` reserva plazas y calcula el trayecto y la estancia de cada cliente a partir del tiempo transcurrido. Recibe rutas y una fuente de azar para poder probar el ciclo sin Babylon.js.
- `src/celler/crowd-layout.ts` obtiene rutas reutilizables a partir de los taburetes de la escena y de los obstáculos del recorrido. La entrada y la salida usan lados distintos del umbral.
- `src/celler/animated-crowd.ts` carga una sola copia del modelo de Blender y comparte su geometría y materiales entre los clientes. Las rutas sitúan el modelo y las fases de la visita eligen el tramo de animación. `src/celler/crowd-visual.ts` proporciona la representación de reserva si falla la carga del modelo. El jugador puede atravesar el tránsito porque los clientes carecen de cuerpos de colisión.

## Reparación de CI

`scripts/ci/autofix-policy.mjs` decide qué PR, parche e intento son elegibles a partir de datos. `scripts/ci/autofix.mjs` adapta esas decisiones a GitHub, Git y los archivos del runner. El workflow coordina las fases y sus permisos.

## Revisión

Aplica **Clean Architecture y SOLID** allí donde afectan al cambio. Mantén una responsabilidad por módulo, las dependencias hacia las reglas y contratos ajustados a sus consumidores. Cuando haya varias implementaciones de un contrato, comprueba que preservan el significado de sus entradas, resultados y errores. Separa un adaptador cuando eso permita probar o cambiar una regla de manera independiente. Las funciones puras y la composición directa son suficientes para muchos casos.

Puedes pedir a Codex «Usa revisor-arquitectura para comprobar las dependencias y los contratos de este diff» en cambios que crucen estos límites.
