// Zgradi enodatotečni predogled (out-preview/index.html) iz istih komponent kot Next.js stran.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';

const keep = /latin(-ext)?-(wdth|wght)/; // samo latinica (č, š, ž so v latin-ext)
const r = await build({
  entryPoints: ['scripts/preview-entry.tsx'], bundle: true, minify: true, write: false, outdir: 'out-preview',
  format: 'iife', jsx: 'automatic', target: 'es2020', tsconfig: 'tsconfig.json',
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_PREVIEW': '"1"' },
  loader: { '.png': 'dataurl', '.webp': 'dataurl', '.woff2': 'dataurl' },
  plugins: [{ name: 'fonts', setup(b) { b.onLoad({ filter: /\.woff2$/ }, (a) => (keep.test(a.path) ? null : { contents: '', loader: 'dataurl' })); } }],
});
const js = r.outputFiles.find((f) => f.path.endsWith('.js')).text.replace(/<\/script/g, '<\\/script');
const css = r.outputFiles.find((f) => f.path.endsWith('.css')).text;
const html = `<!DOCTYPE html>
<html lang="sl" data-view="night">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AM SECURE – predogled prizorov 1–4</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`;
mkdirSync('out-preview', { recursive: true });
writeFileSync('out-preview/index.html', html);
console.log('out-preview/index.html', (html.length / 1024).toFixed(0) + ' KB');
