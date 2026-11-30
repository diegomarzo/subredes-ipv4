<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { i18n, type Locale } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/exercises';

	let { children } = $props();

	const languages: { id: Locale; name: string }[] = [
		{ id: 'es', name: 'Español' },
		{ id: 'en', name: 'English' }
	];

	onMount(() => i18n.init());
</script>

<header>
	<a class="marca" href={resolve('/')}>
		<span class="pares" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
		{i18n.t.site.name}
	</a>
	<nav class="secciones">
		<a href={resolve('/')}>{messages[i18n.locale].ui.nav.tools}</a>
		<a href={resolve('/ejercicios')}>{messages[i18n.locale].ui.nav.exercises}</a>
	</nav>
	<div class="idiomas" role="group" aria-label={i18n.t.site.language}>
		{#each languages as language (language.id)}
			<button
				type="button"
				lang={language.id}
				aria-pressed={i18n.locale === language.id}
				onclick={() => i18n.set(language.id)}>{language.name}</button
			>
		{/each}
	</div>
</header>

<main>
	{@render children()}
</main>

<style>
	header {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1rem 1.25rem;
	}

	.marca {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		font-weight: 650;
		color: var(--tinta);
		text-decoration: none;
	}

	.pares {
		display: inline-flex;
		gap: 2px;
	}

	.pares i {
		width: 5px;
		height: 1.1rem;
		border-radius: 1px;
		background: var(--red);
	}

	.pares i:nth-child(2) {
		background: var(--subred);
	}

	.pares i:nth-child(3) {
		background: var(--host);
	}

	.pares i:nth-child(4) {
		background: var(--broadcast);
	}

	header {
		flex-wrap: wrap;
	}

	.secciones {
		display: flex;
		gap: 1.1rem;
	}

	.secciones a {
		color: var(--tinta);
		font-size: 0.95rem;
		text-underline-offset: 4px;
	}

	.idiomas {
		display: flex;
		margin-left: auto;
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--superficie);
		overflow: hidden;
	}

	.idiomas button {
		padding: 0.25rem 0.7rem;
		border: 0;
		background: none;
		font-size: 0.9rem;
	}

	.idiomas button[aria-pressed='true'] {
		background: var(--tinta);
		color: #fff;
		font-weight: 600;
	}

	.idiomas button:focus-visible {
		outline-offset: -3px;
	}

	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 0.5rem 1.25rem 4rem;
	}
</style>
