import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/HITBOX-Re-act/' : '/',
  // Avoid platform-specific Unicode normalization in published asset URLs.
  build: {
    rollupOptions: { output: { assetFileNames: 'assets/[hash][extname]' } }
  },
  plugins: [{
    name: 'compress-school-for-pages',
    apply: 'build',
    generateBundle(_, bundle) {
      // Keep the deployed model below GitHub's per-file limit.
      for (const [path, asset] of Object.entries(bundle)) {
        if (asset.type !== 'asset' || !path.endsWith('.glb')) continue
        const fileName = path + '.bin'
        bundle[fileName] = { ...asset, fileName, source: gzipSync(asset.source) }
        delete bundle[path]
      }
    }
  }]
}))
