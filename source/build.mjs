// Puts everything into one file, ../index.html: node source/build.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), rd = f => fs.readFileSync(path.join(here, 'src', f), 'utf8'), b64 = f => fs.readFileSync(path.join(here, 'fonts', f)).toString('base64');
const LAT = 'U+0-FF,U+131,U+152-153,U+2000-206F,U+20AC,U+2212', EXT = 'U+100-130,U+132-151,U+154-2BA,U+1E00-1EFF';
const fonts = [['Instrument Sans', 'instrument-sans', '400 700'], ['Chivo Mono', 'chivo-mono', '100 900']];
const css = fonts.flatMap(([n, f, w]) => [['latin', LAT], ['latin-ext', EXT]].map(([s, r]) => `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b64(`${f}-${s}-wght-normal.woff2`)}) format("woff2");font-weight:${w};font-display:block;unicode-range:${r}}`)).join('\n');
const style = css + ['tokens', 'base', 'pages'].map(f => rd(f + '.css')).join('\n'), js = ['data', 'main', 'water', 'pages', 'ai', 'pack'].map(f => rd(f + '.js')).join('\n') + '\nstart();';
const html = rd('shell.html').replace('/*CSS*/', () => style).replace('/*JS*/', () => js); fs.writeFileSync(path.join(here, '..', 'index.html'), html); console.log('index.html', Math.round(html.length / 1024) + ' KB');
