Resumen del refactor AI

Qué cambié:

- Moví imports top-level de `genkit`/`dotprompt` en `src/ai/flows/*` a imports dinámicos dentro de funciones marcadas `use server` para evitar que bundlers incluyan dependencias server-only en el bundle cliente.
- Convirti `src/ai/genkit.ts` en una fábrica asíncrona (`getAI()` / `withAI()`) que hace dynamic import de `genkit` y plugins solo cuando se llama en servidor.
- Añadí un shim cliente en `src/ai/_client-shims/empty.ts` y configuré `next.config.ts` para aliasar `genkit`, `dotprompt` y `handlebars` al shim en builds cliente.
- Añadí reglas Webpack y externals para evitar que `handlebars` y otros módulos server-only sean procesados por Webpack, mitigando la advertencia "require.extensions is not supported by webpack" durante el build.

Por qué:

- Para asegurar que dependencias que usan APIs Node (como `require.extensions`) no sean empaquetadas en el cliente por Webpack/Next.

Cómo probar localmente (smoke test):

1) Instalar dependencias (si no está hecho):

```powershell
npm install
```

2) Ejecutar la build:

```powershell
npm run build
```

3) Ejecutar smoke test (verifica que las funciones server se ejecutan sin importar genkit en tiempo de evaluación):

```powershell
npm run smoke:test
```

Notas:
- La solución aplicada es conservadora: evita bundling en cliente y evita que Webpack intente procesar APIs no soportadas. A medio plazo conviene pedir un arreglo upstream en `dotprompt`/`genkit` para publicar builds compatibles con ESM/browser.
- Si quieres que empuje la rama a un remote o abra PRs upstream, dímelo y preparo los pasos y el changelog.
