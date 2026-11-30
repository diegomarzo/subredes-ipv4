import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	compilerOptions: { runes: true },
	kit: {
		// Sitio 100 % estático: se puede alojar en cualquier servidor o en GitHub Pages.
		adapter: adapter({ fallback: '404.html' })
	}
};

export default config;
