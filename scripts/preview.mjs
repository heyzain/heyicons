import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'

const result = await build({
  entryPoints: ['apps/web/app/offline.tsx'], outfile: 'preview/app.js', bundle: true, minify: true, write: false,
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }
})
mkdirSync('preview', { recursive: true })
writeFileSync('preview/index.html', `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${result.outputFiles[1].text}</style><title>heyicons | Line icons</title><body><div id="root"></div>
<script>${result.outputFiles[0].text}</script></body></html>`)
