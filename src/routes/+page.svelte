<script lang="ts">
	import { resolve } from '$app/paths';
	import { tools } from '$lib/tools';
</script>

<svelte:head>
	<title>Fundamentos de Redes: herramientas visuales</title>
</svelte:head>

<h1>Herramientas para ver cómo funciona una red</h1>
<p class="intro">
	Cada herramienta acompaña a un tema de la asignatura. Cambia los valores y observa qué ocurre.
</p>

<ul>
	{#each tools as tool (tool.path)}
		<li>
			<a href={resolve(tool.path)}>
				<span class="unidad">{tool.unit}</span>
				<h2>{tool.title}</h2>
				<p>{tool.summary}</p>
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
