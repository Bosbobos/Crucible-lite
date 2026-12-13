// Python (Pyodide) в браузере для ячеек py-cell в теории. Одна страница — одно ядро.
// Pyodide раздаётся с нашего origin: scripts/fetch-pyodide.mjs кладёт его в public/pyodide/.
// CSP прода разрешает только 'self' и 'wasm-unsafe-eval' для компиляции WebAssembly.
const PYODIDE_BASE = new URL('/pyodide/0.28.0/', self.location.origin).href;

const HELPER = String.raw`
import ast, io, json, base64, traceback, contextlib, warnings
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
warnings.filterwarnings('ignore', message='.*non-interactive.*')
_G = {'__name__': '__main__'}

def _run_cell(src):
    out = io.StringIO(); result = None; error = None
    try:
        tree = ast.parse(src)
        last = None
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = ast.Expression(tree.body.pop().value)
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            exec(compile(tree, '<cell>', 'exec'), _G)
            if last is not None:
                value = eval(compile(last, '<cell>', 'eval'), _G)
                if value is not None:
                    if type(value).__module__ == 'numpy' and hasattr(value, 'item') and getattr(value, 'shape', None) == ():
                        value = value.item()
                    result = repr(value)
    except BaseException:
        error = traceback.format_exc(limit=-2)
    images = []
    for num in plt.get_fignums():
        buf = io.BytesIO()
        plt.figure(num).savefig(buf, format='png', dpi=110, bbox_inches='tight')
        images.append(base64.b64encode(buf.getvalue()).decode())
    plt.close('all')
    return json.dumps({'stdout': out.getvalue(), 'result': result, 'error': error, 'images': images})
`;

type Pyodide = {
  runPython: (code: string) => unknown;
  loadPackage: (names: string[]) => Promise<void>;
  loadPackagesFromImports: (code: string) => Promise<void>;
  globals: {get: (name: string) => (src: string) => string};
};

let ready: Promise<Pyodide> | null = null;

function boot(): Promise<Pyodide> {
  if (!ready) {
    ready = (async () => {
      const mod = await import(/* @vite-ignore */ PYODIDE_BASE + 'pyodide.mjs');
      const py: Pyodide = await mod.loadPyodide({indexURL: PYODIDE_BASE});
      await py.loadPackage(['numpy', 'matplotlib']);
      py.runPython(HELPER);
      return py;
    })();
  }
  return ready;
}

self.onmessage = async (event: MessageEvent<{id: number; code: string}>) => {
  const {id, code} = event.data;
  try {
    const py = await boot();
    await py.loadPackagesFromImports(code);
    const raw = py.globals.get('_run_cell')(code);
    self.postMessage({id, ...JSON.parse(String(raw))});
  } catch (err) {
    self.postMessage({id, stdout: '', result: null, error: String(err), images: []});
  }
};
