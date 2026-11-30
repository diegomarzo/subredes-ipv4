<script lang="ts">
	import { resolve } from '$app/paths';
	import { exercises } from '$lib/exercises';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/exercises';
	import { tools } from '$lib/tools';
</script>

<svelte:head>
	<title>{i18n.t.home.title}</title>
</svelte:head>

<h1>{i18n.t.home.heading}</h1>
<p class="intro">{i18n.t.home.intro}</p>

<a class="ejercicios" href={resolve('/ejercicios')}>
	<h2>{messages[i18n.locale].ui.homeHeading}</h2>
	<p>{messages[i18n.locale].ui.homeText(exercises.length)}</p>
	<span>{messages[i18n.locale].ui.homeLink}</span>
</a>

{#each [1, 2, 3, 4, 5] as unit (unit)}
	<section class="unidad u{unit}">
		<h2><span>{i18n.t.units.label(unit)}</span> {i18n.t.units.names[unit]}</h2>
		<ul>
			{#each tools.filter((tool) => tool.sources[0].unit === unit) as tool (tool.id)}
				{@const text = i18n.t.tools[tool.id]}
				<li>
					<a href={resolve(tool.path)}>
						<h3>{text.title}</h3>
						<p>{text.summary}</p>
						<p class="fuente">
							{#each tool.sources as source, i (source.unit + '-' + source.part + '-' + source.slides)}
								{i > 0 ? '; ' : ''}{i18n.t.units.source(source.unit, source.part, source.slides)}
							{/each}
						</p>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/each}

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

	.ejercicios {
		display: block;
		max-width: 44rem;
		margin-top: 1.75rem;
		padding: 1.1rem 1.35rem 1.2rem;
		border-radius: var(--radio);
		background: var(--tinta);
		color: #fff;
		text-decoration: none;
	}

	.ejercicios p {
		margin: 0.3rem 0 0.6rem;
		color: #d5dbe6;
	}

	.ejercicios span {
		font-weight: 650;
		text-decoration: underline;
		text-underline-offset: 4px;
	}

	.unidad {
		--color: var(--red);
		margin-top: 2.75rem;
	}

	.unidad.u2 {
		--color: var(--subred);
	}

	.unidad.u3 {
		--color: var(--host);
	}

	.unidad.u4 {
		--color: var(--broadcast);
	}

	.unidad.u5 {
		--color: var(--nube);
	}

	h2 {
		font-size: 1.5rem;
		font-weight: 650;
	}

	h2 span {
		display: block;
		color: var(--color);
		font-size: 0.95rem;
		font-weight: 650;
		letter-spacing: 0;
	}

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
		gap: 1rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	li a {
		display: block;
		height: 100%;
		padding: 1.1rem 1.35rem 1.25rem;
		border-left: 6px solid var(--color);
		border-radius: var(--radio);
		background: var(--superficie);
		color: inherit;
		text-decoration: none;
	}

	li a:hover h3 {
		text-decoration: underline;
	}

	h3 {
		margin-bottom: 0.4rem;
		font-size: 1.25rem;
		font-weight: 650;
	}

	li p {
		color: var(--tinta-suave);
	}

	li p.fuente {
		margin-top: 0.6rem;
		font-size: 0.85rem;
	}
</style>
