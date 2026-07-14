// @ts-check
import { dirname, resolve } from 'path'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Self-contained ES Module bundle for consumers who cannot install the
// unpublished @page-agent/* workspace packages from a registry (e.g. a
// downstream app vendoring this fork directly). Unlike vite.config.js,
// internal @page-agent/* packages and chalk are NOT external here — they
// are bundled into a single file, same resolution strategy as the IIFE
// demo build (vite.iife.config.js), which already proves this works for JS.
//
// No unplugin-dts here: bundleTypes (via @microsoft/api-extractor) cannot
// roll up declarations across workspace-symlinked @page-agent/* packages —
// the same limitation vite.iife.config.js already documents ("dts does not
// work with monorepo aliasing"). Types for this entry are hand-maintained in
// PageAgent.bundle.d.ts and copied to dist/bundle/ by the build:bundle script.
export default defineConfig({
	clearScreen: false,
	plugins: [cssInjectedByJsPlugin({ relativeCSSInjection: true })],
	publicDir: false,
	build: {
		lib: {
			entry: resolve(__dirname, 'src/PageAgent.ts'),
			name: 'PageAgent',
			fileName: 'page-agent',
			formats: ['es'],
		},
		outDir: resolve(__dirname, 'dist', 'bundle'),
		rollupOptions: {
			external: ['zod', 'zod/v4'],
			onwarn: function (message, handler) {
				if (message.code === 'EVAL') return
				handler(message)
			},
		},
		minify: false,
		sourcemap: true,
		cssCodeSplit: true,
	},
	define: {
		'process.env.NODE_ENV': '"production"',
	},
})
