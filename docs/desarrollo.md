# Desarrollo con Codex

## De la tarea al PR

1. Define el cambio observable y cómo comprobarlo. Para el primer recorrido, el jugador debe empezar en la calle, cruzar la puerta y recorrer el interior en primera persona. Incluye caminar y mirar simultáneamente en escritorio y con dos dedos en un móvil real.
2. Usa una rama por tarea. Si un cambio requiere varias sesiones, deja sus decisiones, progreso y criterios en el issue o en el PR. Para un cambio acotado, basta con los criterios del PR.
3. Usa los comandos del [README](../README.md) y ejecuta la comprobación correspondiente al comportamiento cambiado. Enlaza la ejecución de CI y la vista previa cuando estén disponibles. Registra el equipo o la emulación usados para verificar cambios de controles.
4. Cuando convenga una mirada independiente, pide a Codex «Usa el agente revisor-pr para revisar esta rama contra main». El propietario decide si fusiona.

## Cuando falla una comprobación

El workflow **Reparar CI** usa [reparar-ci](../.agents/skills/reparar-ci/SKILL.md) cuando falla `verify` sobre el commit vigente de un PR interno hacia `main`. Los PR desde forks y los cambios de configuración de CI, dependencias o instrucciones agénticas se revisan manualmente.

Cada intento queda asociado al SHA y a la ejecución de CI en un comentario de GitHub Actions. Un segundo fallo tras un commit del loop hereda el presupuesto. El máximo es de dos intentos por cadena de fallos. El workflow termina ante CI en verde, dos intentos consumidos, una rama que avanzó o la ausencia de un parche seguro y comprobado. Un nuevo commit del mantenedor inicia una cadena nueva.

La generación trabaja con acceso de lectura al repositorio. La publicación valida el parche y actualiza la rama del PR solo si el SHA sigue siendo el esperado. El diff automático se limita a modificar archivos de texto existentes de `src/` e `index.html`. El propietario revisa y fusiona.

### Activación

Después de fusionar el workflow, guarda `OPENAI_API_KEY` y `CODEX_AUTOFIX_PUSH_TOKEN` como secretos de Actions. Para el segundo, usa un token de acceso granular de un colaborador con escritura, limitado a Celler1912 y a **Contents: read and write**. Ese token hace que cada commit automático dispare el CI normal del PR. Activa la variable de repositorio `CODEX_AUTOFIX_ENABLED=true` cuando estén configurados ambos secretos, y desactívala para pausar el loop. El uso de la API de OpenAI genera consumo.

Para diagnóstico manual, invoca `reparar-ci` con el enlace al PR. Separa los casos de infraestructura o permisos de los fallos de aplicación que puede corregir el loop.

[Codex en GitHub Actions](https://learn.chatgpt.com/docs/github-action) · [Eventos iniciados por un workflow en GitHub](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)

Si un fallo revela que faltaba contexto, un comando reproducible o una comprobación, corrige esa carencia cerca del código o de la herramienta que la necesita. Usa [AGENTS.md](../AGENTS.md) para localizar las instrucciones y este documento para las decisiones de trabajo compartidas.

[Ingeniería de harness con Codex](https://openai.com/es-ES/index/harness-engineering/)
