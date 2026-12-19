import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const result = await build({
  entryPoints: ['src/main.js'], target: ['chrome115','safari16.5','firefox115'],
  format: 'iife', bundle: true, minify: true, legalComments:'inline',
  define: {__DEV__: 'false'}, write: false
})
const project = await readFile('LICENSE','utf8')
const license = await readFile('node_modules/three/LICENSE','utf8')
const html = (await readFile('index.html','utf8')).replace(/<script type="importmap".*?<\/script>\s*/,'').replace(/<script type="module".*?<\/script>/,
  () => '<!--\nKomorebi\n'+project+'\nThree.js\n'+license+'-->\n<script>'+ result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>')
await writeFile('Komorebi.html', html)
console.log('Built Komorebi.html • '+Math.round(Buffer.byteLength(html)/1024)+' KB • works offline')
