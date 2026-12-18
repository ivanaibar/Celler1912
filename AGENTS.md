# Celler1912

Visita virtual del Celler 1912 en L’Hospitalet de Llobregat. La primera versión permite empezar en la calle, cruzar la puerta y recorrer un interior reconocible en primera persona. Las conversaciones y los minijuegos pertenecen a fases posteriores.

## Mapa del repositorio

- [README](README.md) para arrancar, comprobar y desplegar el proyecto.
- [Arquitectura](docs/arquitectura.md) para los límites de Clean Architecture y los criterios SOLID.
- [Flujo de desarrollo](docs/desarrollo.md) para criterios de aceptación, revisión y fallos de CI.
- [Verificar el juego](.agents/skills/verificar-juego/SKILL.md) cuando cambie la experiencia en el navegador.
- [Reparar CI](.agents/skills/reparar-ci/SKILL.md) cuando falle una comprobación de un PR.

## Desarrollo

- Usa TypeScript y Babylon.js para la escena. Vite sirve y compila la web.
- Usa la versión de Node declarada en `.nvmrc` e instala dependencias con `npm ci`.
- Inicia el servidor con `npm run dev`. Ejecuta `npm run check` antes de solicitar revisión.
- Para cambios de escena, comprueba el render en el navegador. Cuando existan controles, verifica que se puede caminar y mirar simultáneamente con teclado y ratón o con dos dedos en un móvil real.
- Usa las referencias del local para orientar la recreación. Incluye en el repositorio recursos propios o con permiso de uso y conserva su atribución cuando corresponda.

## Pull requests y CI

- Trabaja en una rama y mantén el PR enfocado. Describe el cambio, las comprobaciones realizadas y las pendientes.
- Codex puede crear ramas, hacer commits, abrir PR y corregir fallos de CI en la rama del PR. El propietario revisa y fusiona en `main`.
- Ante un fallo de CI, reproduce la comprobación y corrige la causa. Si resolverlo requiere cambiar el criterio de aceptación o el workflow, señala el punto para revisión.
