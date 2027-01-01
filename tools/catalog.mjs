// node tools/catalog.mjs   -> out/catalog/*.png : pictures of every prop, character, face and move
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
fs.mkdirSync('out/catalog', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/catalog/index.tsx')});
const opts = {chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 600000, ...(process.env.CHROME ? {browserExecutable: process.env.CHROME, chromeMode: 'chrome-for-testing'} : {})};
for (const id of ['props', 'characters', 'faces', 'moves']) {
  const composition = await selectComposition({serveUrl, id, ...opts});
  for (let f = 0; f < composition.durationInFrames; f++) {
    const out = `out/catalog/${id}${composition.durationInFrames > 1 ? '_' + (f + 1) : ''}.jpg`;
    await renderStill({composition, serveUrl, output: out, frame: f, imageFormat: 'jpeg', jpegQuality: 88, ...opts});
    console.log(out);
  }
}
