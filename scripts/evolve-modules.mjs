import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
async function transpile(names) {
  const root = process.cwd();
  const dir = path.join(root, '.sites-runtime', 'evolve-harness');
  await fs.mkdir(dir, { recursive: true });
  for (const name of names) {
    const source = await fs.readFile(path.join(root, 'lib/evolve', name + '.ts'), 'utf8');
    const output = ts
      .transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      })
      .outputText.replace(/from '\.\/(engine|astra|runner|view|plan|openrouter)'/g, "from './$1.mjs'");
    await fs.writeFile(path.join(dir, name + '.mjs'), output);
  }
  return dir;
}
export async function loadEvolve() {
  const dir = await transpile(['engine', 'demo', 'astra', 'openrouter', 'runner', 'view', 'plan']);
  const engine = await import(pathToFileURL(path.join(dir, 'engine.mjs')));
  const runner = await import(pathToFileURL(path.join(dir, 'runner.mjs')));
  const astra = await import(pathToFileURL(path.join(dir, 'astra.mjs')));
  const demo = await import(pathToFileURL(path.join(dir, 'demo.mjs')));
  const view = await import(pathToFileURL(path.join(dir, 'view.mjs')));
  const plan = await import(pathToFileURL(path.join(dir, 'plan.mjs')));
  const openrouter = await import(pathToFileURL(path.join(dir, 'openrouter.mjs')));
  return { ...engine, ...runner, ...astra, ...demo, ...view, ...plan, ...openrouter };
}
export async function loadTrial() {
  return import(pathToFileURL(path.join(await transpile(['trial']), 'trial.mjs')));
}
