// Минимальный загрузчик TS/TSX/CSS для встроенного node --test без добавления пакетов.
import {registerHooks, stripTypeScriptTypes} from 'node:module';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
import {transformSync} from 'rolldown/experimental';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith('.css')) {
      return {shortCircuit: true, url: 'data:text/javascript,export default {};'};
    }
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:')) {
      const dir = path.dirname(fileURLToPath(context.parentURL));
      const base = path.resolve(dir, specifier);
      for (const ext of ['', '.ts', '.tsx', '.js', '.mjs']) {
        const candidate = base + ext;
        if (existsSync(candidate) && !candidate.endsWith('/')) {
          return {shortCircuit: true, url: pathToFileURL(candidate).href};
        }
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith('file:') && url.endsWith('.ts')) {
      const filePath = fileURLToPath(url);
      const source = stripTypeScriptTypes(readFileSync(filePath, 'utf8'), {mode: 'transform', sourceUrl: filePath});
      return {shortCircuit: true, format: 'module', source};
    }
    if (url.startsWith('file:') && url.endsWith('.tsx')) {
      const filePath = fileURLToPath(url);
      const {code} = transformSync(filePath, readFileSync(filePath, 'utf8'), {lang: 'tsx', jsx: {runtime: 'automatic'}});
      return {shortCircuit: true, format: 'module', source: code};
    }
    return nextLoad(url, context);
  },
});
