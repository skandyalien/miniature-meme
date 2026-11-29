import { defineConfig } from 'vite';
import JavaScriptObfuscator from 'javascript-obfuscator';

// © 2026 SKÆNDY. All rights reserved. App code is obfuscated at build time.
const obf = () => ({
  name: 'obfuscate-app', apply: 'build', enforce: 'post',
  generateBundle(_, bundle) {
    for (const f of Object.values(bundle)) {
      if (f.type !== 'chunk' || f.name.includes('three')) continue;
      f.code = '/* © 2026 SKÆNDY. All rights reserved. Unauthorised copying prohibited. */\n' +
        JavaScriptObfuscator.obfuscate(f.code, {
          compact: true, stringArray: true, stringArrayThreshold: 0.6,
          stringArrayEncoding: ['base64'], identifierNamesGenerator: 'hexadecimal',
          renameGlobals: false, selfDefending: false, controlFlowFlattening: false,
          deadCodeInjection: false, simplify: true, transformObjectKeys: false,
        }).getObfuscatedCode();
    }
  },
});

export default defineConfig({
  base: './',
  plugins: [obf()],
  build: {
    sourcemap: false, chunkSizeWarningLimit: 2000,
    rollupOptions: { output: { manualChunks: id => id.includes('node_modules/three') ? 'three' : undefined } },
  },
});
