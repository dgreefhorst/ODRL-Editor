import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const editorDir = path.join(rootDir, 'editor');

const read = (name) => fs.readFileSync(path.join(editorDir, name), 'utf8');

const css = read('styles.css');
const n3 = read('n3.min.js');
const core = read('core.js');
const render = read('render.js');
const actions = read('actions.js');

let html = read('index.html');

const stylesheetTag = /<link rel="stylesheet" href="styles\.css[^"]*">/;
if (!stylesheetTag.test(html)) {
  throw new Error('build: stylesheet link not found in editor/index.html');
}
html = html.replace(stylesheetTag, () => `<style>\n${css}\n</style>`);

const scriptsBlock = /  <script src="n3\.min\.js"><\/script>\n  <script src="core\.js[^"]*"><\/script>\n  <script src="render\.js[^"]*"><\/script>\n  <script src="actions\.js[^"]*"><\/script>/;
if (!scriptsBlock.test(html)) {
  throw new Error('build: script tags not found in editor/index.html');
}

const bundle = `\n${core}\n${render}\n${actions}\n`;
html = html.replace(
  scriptsBlock,
  () => `  <script>\n${n3}\n</script>\n  <script>${bundle}</script>`
);

for (const target of [path.join(rootDir, 'index.html'), path.join(rootDir, 'docs', 'index.html')]) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, 'utf8');
}
console.log('Built index.html and docs/index.html from editor/');
