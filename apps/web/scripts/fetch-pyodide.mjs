// Кладёт Pyodide и нужные ячейкам py-cell пакеты в public/pyodide/<версия>/:
// сайт раздаёт их сам, без CDN (CSP прода: script-src/connect-src 'self').
// Ядро сверяется с закреплёнными sha256, пакеты — с sha256 из pyodide-lock.json.
// Уже скачанные файлы с верным хэшем повторно не скачиваются.
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const VERSION = '0.28.0';
const BASE = `https://cdn.jsdelivr.net/pyodide/v${VERSION}/full/`;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'pyodide', VERSION);
const CORE = {
  'pyodide-lock.json': '6c6ba6e257a75193fc935a456963b0bfd3f9f4e307c52378b030e25b0b968227',
  'pyodide.mjs': 'e056e624b55134dd4723130594c4cb0f6cb7ed8d331a5653929a00fe0784469c',
  'pyodide.asm.js': 'da195d86c80caece821124dcd4f049e6465a7a73797f1b2b4147283e445d02a2',
  'pyodide.asm.wasm': '4ee3dc1deab639b454fdc6683651b4cf6c86fc587072e4f7b6c8eaed777d9db6',
  'python_stdlib.zip': '1cc90fccf52e5145bd1bd3ef3540f5e1dd8bf17c5fc66c3e037802ef06ea62af',
};
// Корни: всё, что импортирует код ячеек. Зависимости берутся из lock-файла.
const ROOTS = ['numpy', 'scipy', 'matplotlib', 'sympy'];

const sha256 = buf => createHash('sha256').update(buf).digest('hex');

async function ensure(name, hash) {
  const path = join(OUT, name);
  try {
    if (sha256(await readFile(path)) === hash) return false;
  } catch {/* файла ещё нет */}
  const res = await fetch(BASE + name);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (sha256(buf) !== hash) throw new Error(`${name}: sha256 не совпал`);
  await writeFile(path, buf);
  return true;
}

await mkdir(OUT, {recursive: true});
let fetched = 0;
for (const [name, hash] of Object.entries(CORE)) fetched += await ensure(name, hash);

const lock = JSON.parse(await readFile(join(OUT, 'pyodide-lock.json'), 'utf8'));
const need = new Set();
const stack = [...ROOTS];
while (stack.length) {
  const name = stack.pop();
  if (need.has(name)) continue;
  const pkg = lock.packages[name];
  if (!pkg) throw new Error(`нет пакета ${name} в pyodide-lock.json`);
  need.add(name);
  stack.push(...pkg.depends);
}
for (const name of need) {
  const pkg = lock.packages[name];
  fetched += await ensure(pkg.file_name, pkg.sha256);
}
console.log(`pyodide ${VERSION}: ${Object.keys(CORE).length} файлов ядра, ${need.size} пакетов, скачано ${fetched}`);
