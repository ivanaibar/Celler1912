# Celler 1912

Visita virtual en 3D del Celler 1912 de L’Hospitalet de Llobregat. La escena inicial es una maqueta de prueba. El primer hito jugable será recorrer el trayecto desde la calle hasta el interior en ordenador y en móvil.

## Desarrollo local

Usa la versión de Node.js indicada en `.nvmrc`.

```sh
npm ci
npm run dev
```

`npm run check` comprueba los tipos y genera la web en `dist/`. Con `npm run preview` puedes abrir esa compilación en local.

Para comprobar el renderizado de la escena con Playwright sobre la compilación local:

```sh
npx playwright install chromium
npm run check
npm run test:e2e
```

## GitHub y despliegue

El workflow **CI** instala dependencias, ejecuta `npm run check` y prueba el renderizado de la escena en Chromium en los PR hacia `main` y en los cambios que llegan a esa rama. La protección de `main` exige PR y el check `verify`, con cero aprobaciones obligatorias mientras haya un solo revisor.

Cloudflare Pages compila el repositorio con esta configuración. La app de GitHub está instalada para Celler1912.

| Opción | Valor |
| --- | --- |
| Rama de producción | `main` |
| Comando de compilación | `npm run check` |
| Directorio de salida | `dist` |
| Variable de compilación | `NODE_VERSION=24.14.0`, igual que en `.nvmrc` |
| Vistas previas | Públicas, para las ramas del repositorio distintas de `main` |

La integración de Cloudflare añade al PR el enlace público de vista previa y actualiza [la URL de producción](https://celler1912.pages.dev/) tras la fusión. GitHub Actions y Cloudflare ejecutan la misma comprobación de compilación. [Integración de Cloudflare Pages con GitHub](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)
