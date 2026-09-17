import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
export async function loadEvolve() {
  const root = process.cwd();
  const dir = path.join(root, '.sites-runtime', 'evolve-harness');
  await fs.mkdir(dir, { recursive: true });
  for (const name of ['engine', 'demo', 'astra', 'runner']) {
    const source = await fs.readFile(path.join(root, 'lib/evolve', name + '.ts'), 'utf8');
    const output = ts
      .transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      })
      .outputText.replace(/from '\.\/(engine|astra|runner)'/g, "from './$1.mjs'");
    await fs.writeFile(path.join(dir, name + '.mjs'), output);
  }
  const engine = await import(pathToFileURL(path.join(dir, 'engine.mjs')));
  const runner = await import(pathToFileURL(path.join(dir, 'runner.mjs')));
  const astra = await import(pathToFileURL(path.join(dir, 'astra.mjs')));
  const demo = await import(pathToFileURL(path.join(dir, 'demo.mjs')));
  return { ...engine, ...runner, ...astra, ...demo };
}
