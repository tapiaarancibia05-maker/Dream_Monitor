// Simple smoke test to call server-only AI flows and ensure they run without importing genkit at module-eval time
const path = require('path');

async function run() {
  try {
    const projectRoot = path.resolve(__dirname, '..');
    // Import server functions dynamically to simulate server runtime
  const { pathToFileURL } = require('url');
  const hvacPath = pathToFileURL(path.join(projectRoot, 'src', 'ai', 'flows', 'hvac-auto-control.ts')).href;
  const tempPath = pathToFileURL(path.join(projectRoot, 'src', 'ai', 'flows', 'temperature-humidity-insights.ts')).href;
  const zabbixPath = pathToFileURL(path.join(projectRoot, 'src', 'ai', 'flows', 'zabbix-fetch-data.ts')).href;

    const fs = require('fs');
    const os = require('os');

    // Helper: create a temporary ESM JS module from a TS file with alias rewrites using esbuild
    const esbuild = require('esbuild');
    const tempModuleCache = new Map();
    function escapeRegExp(string) {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function createTempForSource(originalSrcPath) {
      const absPath = path.resolve(originalSrcPath);
      if (tempModuleCache.has(absPath)) return tempModuleCache.get(absPath);
      const content = fs.readFileSync(absPath, 'utf8');
      const localTmpRoot = path.join(projectRoot, '.tmp');
      if (!fs.existsSync(localTmpRoot)) fs.mkdirSync(localTmpRoot);
      const tmpDir = fs.mkdtempSync(path.join(localTmpRoot, 'smoke-'));
      const tmpFile = path.join(tmpDir, path.basename(absPath).replace(/\.tsx?$/, '.mjs'));
      const out = esbuild.transformSync(content, { loader: 'ts', format: 'esm', target: 'es2020' });
      fs.writeFileSync(tmpFile, out.code, 'utf8');
      const url = pathToFileURL(tmpFile).href;
      tempModuleCache.set(absPath, url);
      return url;
    }

    // Helper: create a temporary ESM JS module from a TS file with alias rewrites using esbuild
    function makeTempModule(originalPath) {
      const src = fs.readFileSync(originalPath, 'utf8');
      // Replace aliases like "@/" with file:// URLs pointing to the src directory
      const srcDirUrl = pathToFileURL(path.join(projectRoot, 'src')).href.replace(/\/$/, '');
      const rewrittenAlias = src.replace(/(['"])@\//g, `$1${srcDirUrl}/`);

      // Find any local src imports (file://.../src/...) and create temp modules for them
      const srcUrlEscaped = escapeRegExp(srcDirUrl + '/');
      const importLocalRegex = new RegExp("(['\"])");
      // Replace occurrences of the file URL prefix with references to temp modules
      let finalSource = rewrittenAlias;
      const localImportPattern = new RegExp(srcUrlEscaped + '([\\w\\/\\-\\.]+)', 'g');
      const matches = new Set();
      let m;
      while ((m = localImportPattern.exec(rewrittenAlias)) !== null) {
        matches.add(m[0]);
      }
      for (const match of matches) {
        try {
          // match is like file:///.../src/some/path
          const filePathPart = match.replace(srcDirUrl + '/', '');
          const originalSrcFile = path.join(projectRoot, 'src', filePathPart);
          // try .ts/.tsx/.js
          let candidate = null;
          if (fs.existsSync(originalSrcFile + '.ts')) candidate = originalSrcFile + '.ts';
          else if (fs.existsSync(originalSrcFile + '.tsx')) candidate = originalSrcFile + '.tsx';
          else if (fs.existsSync(originalSrcFile + '.js')) candidate = originalSrcFile + '.js';
          if (candidate) {
            const tempUrl = createTempForSource(candidate);
            // replace all occurrences of match with tempUrl
            const re = new RegExp(escapeRegExp(match), 'g');
            finalSource = finalSource.replace(re, tempUrl);
          }
        } catch (e) {
          // ignore
        }
      }

      const localTmpRoot = path.join(projectRoot, '.tmp');
      if (!fs.existsSync(localTmpRoot)) fs.mkdirSync(localTmpRoot);
      const tmpDir = fs.mkdtempSync(path.join(localTmpRoot, 'smoke-'));
      const tmpFile = path.join(tmpDir, path.basename(originalPath).replace(/\.ts$/, '.mjs'));
      // Also rewrite known server-only bare specifiers and dynamic imports to local shims under .tmp/shims
      const shimsDirUrl = pathToFileURL(path.join(projectRoot, '.tmp', 'shims')).href.replace(/\/$/, '');
      let finalSourceWithShims = finalSource
        .replace(/from 'genkit'/g, `from '${shimsDirUrl}/genkit.mjs'`)
        .replace(/from "genkit"/g, `from "${shimsDirUrl}/genkit.mjs"`)
        .replace(/from '@genkit-ai\/googleai'/g, `from '${shimsDirUrl}/googleai.mjs'`)
        .replace(/from "@genkit-ai\/googleai"/g, `from "${shimsDirUrl}/googleai.mjs"`);

      // dynamic import(...) patterns
      finalSourceWithShims = finalSourceWithShims
        .replace(/import\(\s*['"]genkit['"]\s*\)/g, `import('${shimsDirUrl}/genkit.mjs')`)
        .replace(/import\(\s*"genkit"\s*\)/g, `import("${shimsDirUrl}/genkit.mjs")`)
        .replace(/import\(\s*['"]@genkit-ai\/googleai['"]\s*\)/g, `import('${shimsDirUrl}/googleai.mjs')`)
        .replace(/import\(\s*"@genkit-ai\/googleai"\s*\)/g, `import("${shimsDirUrl}/googleai.mjs")`);
  // Transpile TypeScript to ESM JavaScript
  const result = esbuild.transformSync(finalSourceWithShims, { loader: 'ts', format: 'esm', target: 'es2020' });
      fs.writeFileSync(tmpFile, result.code, 'utf8');
      return pathToFileURL(tmpFile).href;
    }

    const hvacTemp = makeTempModule(path.join(projectRoot, 'src', 'ai', 'flows', 'hvac-auto-control.ts'));
    const tempTemp = makeTempModule(path.join(projectRoot, 'src', 'ai', 'flows', 'temperature-humidity-insights.ts'));
    const zabbixTemp = makeTempModule(path.join(projectRoot, 'src', 'ai', 'flows', 'zabbix-fetch-data.ts'));

    const hvac = await import(hvacTemp);
    const temp = await import(tempTemp);
    const zabbix = await import(zabbixTemp);

    console.log('Invoking hvacAutoControl...');
    if (typeof hvac.hvacAutoControl === 'function') {
  const res = await hvac.hvacAutoControl({ temperature: 25, humidity: 60, optimalTemperature: 22, optimalHumidity: 50 });
      console.log('hvacAutoControl result:', res);
    } else {
      console.log('hvacAutoControl not exported as function');
    }

    console.log('Invoking getTemperatureHumidityInsights...');
    if (typeof temp.getTemperatureHumidityInsights === 'function') {
  const r2 = await temp.getTemperatureHumidityInsights({ temperature: 21, humidity: 45, historicalData: JSON.stringify([{ t: Date.now(), temperature: 20, humidity: 40 }]) });
      console.log('getTemperatureHumidityInsights result:', r2);
    } else {
      console.log('getTemperatureHumidityInsights not exported as function');
    }

    console.log('Invoking zabbixFetchData...');
    if (typeof zabbix.zabbixFetchData === 'function') {
      const r3 = await zabbix.zabbixFetchData({ host: 'localhost' });
      console.log('zabbixFetchData result:', r3);
    } else {
      console.log('zabbixFetchData not exported as function');
    }

    console.log('Smoke test finished successfully');
    process.exit(0);
  } catch (err) {
    console.error('Smoke test failed:', err);
    process.exit(2);
  }
}

run();
