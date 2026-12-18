---
name: reparar-ci
description: Diagnostica y corrige fallos de GitHub Actions en un PR de Celler1912 solicitado por el usuario.
---

# Reparar CI

1. Obtén el SHA actual del PR, el enlace al check fallido y el primer error relevante. Confirma que el fallo corresponde al SHA que vas a corregir. Si la rama avanzó, lee sus resultados actuales antes de editar.
2. Reproduce el paso fallido con los comandos del workflow. Para fallos de carga o renderizado, usa [verificar-juego](../verificar-juego/SKILL.md). Distingue entre código, datos de prueba, entorno de ejecución y despliegue. Escala los fallos que requieran modificar el workflow, los permisos o un criterio de aceptación.
3. Haz una corrección acotada en la rama del PR y ejecuta el check relevante. Si publicas el commit, verifica el resultado de CI para ese mismo SHA.
4. Detén la sesión al pasar CI, tras dos intentos de corrección para el mismo fallo o si surge una decisión que corresponde al propietario. Resume causa, comandos, commits y estado final. Cuenta los intentos ya realizados aunque el SHA cambie por una corrección del mismo fallo.
