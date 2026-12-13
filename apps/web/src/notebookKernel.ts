// Ядро страницы: ячейки одной страницы делят глобальное состояние, как в Jupyter.
// Запуск ячейки N сначала выполняет все ещё не выполненные ячейки до неё.

export type CellOutput = {stdout: string; result: string | null; error: string | null; images: string[]};
export type CellState = {status: 'idle' | 'queued' | 'running' | 'done' | 'error'; output?: CellOutput};

type Cell = {getCode: () => string; setState: (state: CellState) => void};

class Kernel {
  private worker: Worker | null = null;
  private seq = 0;
  private pending = new Map<number, (out: CellOutput) => void>();
  private cells = new Map<number, Cell>();
  private executed = new Set<number>();
  private chain: Promise<void> = Promise.resolve();
  booted = false;

  register(n: number, cell: Cell) {
    this.cells.set(n, cell);
    return () => {if (this.cells.get(n) === cell) this.cells.delete(n);};
  }

  private ensureWorker() {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./pyodideWorker.ts', import.meta.url), {type: 'module'});
    worker.onmessage = (e: MessageEvent<CellOutput & {id: number}>) => {
      const resolve = this.pending.get(e.data.id);
      this.pending.delete(e.data.id);
      resolve?.(e.data);
    };
    this.worker = worker;
    return worker;
  }

  private exec(code: string): Promise<CellOutput> {
    const id = ++this.seq;
    return new Promise(resolve => {
      this.pending.set(id, resolve);
      this.ensureWorker().postMessage({id, code});
    });
  }

  run(n: number) {
    const order = [...this.cells.keys()].filter(k => k <= n && (k === n || !this.executed.has(k))).sort((a, b) => a - b);
    order.forEach(k => this.cells.get(k)?.setState({status: 'queued'}));
    this.chain = this.chain.then(async () => {
      for (const k of order) {
        const cell = this.cells.get(k);
        if (!cell) continue;
        cell.setState({status: 'running'});
        const output = await this.exec(cell.getCode());
        this.booted = true;
        this.executed.add(k);
        cell.setState({status: output.error ? 'error' : 'done', output});
        if (output.error) {
          order.filter(m => m > k).forEach(m => this.cells.get(m)?.setState({status: 'idle'}));
          return;
        }
      }
    });
    return this.chain;
  }

  restart() {
    this.worker?.terminate();
    this.worker = null;
    this.pending.clear();
    this.executed.clear();
    this.booted = false;
    this.chain = Promise.resolve();
    this.cells.forEach(cell => cell.setState({status: 'idle'}));
  }
}

const kernels = new Map<string, Kernel>();

export function kernelFor(page: string): Kernel {
  let kernel = kernels.get(page);
  if (!kernel) {
    kernel = new Kernel();
    kernels.set(page, kernel);
  }
  return kernel;
}
