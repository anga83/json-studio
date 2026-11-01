import { readFile, writeFile, mkdir } from 'node:fs/promises';

const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const js = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/worker.js', import.meta.url), 'utf8');
const inlineWorker = `const WORKER_SOURCE = ${JSON.stringify(worker)};`;
const output = html.replace('<!-- INLINE_STYLES -->', () => `<style>\n${css}\n</style>`)
  .replace('<!-- INLINE_SCRIPT -->', () => `<script>\n${inlineWorker}\n${js}\n</script>`);
await mkdir(new URL('../dist/', import.meta.url), { recursive: true });
await writeFile(new URL('../dist/json-viewer.html', import.meta.url), output, 'utf8');
console.log('Erstellt: dist/json-viewer.html');
