<script lang="ts">
	import { resolve } from '$app/paths';
	import { i18n } from '$lib/i18n/index.svelte';
	import { tools } from '$lib/tools';
</script>

<svelte:head>
	<title>{i18n.t.home.title}</title>
</svelte:head>

<h1>{i18n.t.home.heading}</h1>
<p class="intro">{i18n.t.home.intro}</p>

<ul>
	{#each tools as tool (tool.id)}
		{@const text = i18n.t.tools[tool.id]}
		<li>
			<a href={resolve(tool.path)}>
				<span class="unidad">{text.unit}</span>
				<h2>{text.title}</h2>
				<p>{text.summary}</p>
			</a>
		</li>
	{/each}
</ul>

<style>
	h1 {
		max-width: 18ch;
		margin-top: 2.5rem;
		font-size: clamp(2rem, 5vw, 3.25rem);
		font-weight: 650;
	}

	.intro {
		max-width: 60ch;
		margin-top: 1rem;
		color: var(--tinta-suave);
		font-size: 1.125rem;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
		gap: 1rem;
		margin: 2.5rem 0 0;
		padding: 0;
		list-style: none;
	}

	li a {
		display: block;
		height: 100%;
		padding: 1.25rem 1.5rem 1.5rem;
		border-left: 6px solid var(--red);
		border-radius: var(--radio);
		background: var(--superficie);
		color: inherit;
		text-decoration: none;
	}

	li a:hover h2 {
		text-decoration: underline;
	}

	.unidad {
		color: var(--tinta-suave);
		font-size: 0.875rem;
	}

	h2 {
		margin: 0.25rem 0 0.5rem;
		font-size: 1.5rem;
		font-weight: 650;
	}

	li p {
		color: var(--tinta-suave);
	}
</style>
