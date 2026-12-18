# Desarrollo con Codex

## De la tarea al PR

1. Define el cambio observable y cómo comprobarlo. Para el primer recorrido, el jugador debe empezar en la calle, cruzar la puerta y recorrer el interior en primera persona. Incluye caminar y mirar simultáneamente en escritorio y con dos dedos en un móvil real.
2. Usa una rama por tarea. Si un cambio requiere varias sesiones, deja sus decisiones, progreso y criterios en el issue o en el PR. Para un cambio acotado, basta con los criterios del PR.
3. Usa los comandos del [README](../README.md) y ejecuta la comprobación correspondiente al comportamiento cambiado. Enlaza la ejecución de CI y la vista previa cuando estén disponibles. Registra el equipo o la emulación usados para verificar cambios de controles.
4. Cuando convenga una mirada independiente, pide a Codex «Usa el agente revisor-pr para revisar esta rama contra main». El propietario decide si fusiona.

## Cuando falla una comprobación

Invoca [reparar-ci](../.agents/skills/reparar-ci/SKILL.md) con el enlace al PR. Esta fase se ejecuta bajo supervisión. El presupuesto acordado para el futuro loop es de dos intentos por fallo, incluidos los commits de corrección sucesivos. El loop debe registrar el PR, el check, el commit y el resultado de cada intento.

Si un fallo revela que faltaba contexto, un comando reproducible o una comprobación, corrige esa carencia cerca del código o de la herramienta que la necesita. Usa [AGENTS.md](../AGENTS.md) para localizar las instrucciones y este documento para las decisiones de trabajo compartidas.

[Ingeniería de harness con Codex](https://openai.com/es-ES/index/harness-engineering/)
