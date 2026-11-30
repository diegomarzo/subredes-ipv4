<script lang="ts">
	import { resolve } from '$app/paths';
	import { eli10 } from '$lib/eli10.svelte';
	import { exercises } from '$lib/exercises';
	import { messages } from '$lib/i18n/tools/exercises';
	import { i18n } from '$lib/i18n/index.svelte';
	import { toolById, type ToolId } from '$lib/tools';

	let { id }: { id: ToolId } = $props();

	// Cada herramienta empieza con sus explicaciones cerradas.
	eli10.reset();

	const tool = $derived(toolById(id));
	const text = $derived(i18n.t.tools[id]);
	const units = $derived(i18n.t.units);
	const unit = $derived(tool.sources[0].unit);
	const practice = $derived(exercises.find((exercise) => exercise.tool === id));
</script>

<svelte:head>
	<title>{text.title} | {i18n.t.site.name}</title>
</svelte:head>

<p class="migas">
	<a href={resolve('/')}>{units.allTools}</a>
	<span aria-hidden="true">/</span>
	<span class="unidad u{unit}">{units.label(unit)}: {units.names[unit]}</span>
</p>

<div class="cabecera">
	<h1>{text.title}</h1>
	<button
		type="button"
		class="todas"
		aria-pressed={eli10.allOpen}
		onclick={() => eli10.setAll(!eli10.allOpen)}
	>
		{eli10.allOpen ? i18n.t.eli10.hideAll : i18n.t.eli10.showAll}
	</button>
</div>

<p class="resumen">{text.summary}</p>
<p class="fuentes">
	{units.seenIn}
	{#each tool.sources as source, i (source.unit + '-' + source.part + '-' + source.slides)}
		{i > 0 ? '; ' : ''}{units.source(source.unit, source.part, source.slides)}
	{/each}.
</p>
{#if practice}
	<p class="practicar">
		<a href={`${resolve('/ejercicios')}?tipo=${practice.id}`}>{messages[i18n.locale].ui.practise}</a>
	</p>
{/if}

<style>
	.migas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.5rem;
		margin-top: 0.75rem;
		color: var(--tinta-suave);
		font-size: 0.9rem;
	}

	.migas a {
		color: inherit;
	}

	.unidad {
		padding-left: 0.5rem;
		border-left: 4px solid var(--red);
		color: var(--tinta);
		font-weight: 600;
	}

	.unidad.u2 {
		border-left-color: var(--subred);
	}

	.unidad.u3 {
		border-left-color: var(--host);
	}

	.unidad.u4 {
		border-left-color: var(--broadcast);
	}

	.unidad.u5 {
		border-left-color: var(--nube);
	}

	.cabecera {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		margin-top: 0.5rem;
	}

	h1 {
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		font-weight: 650;
	}

	.todas {
		padding: 0.4rem 0.9rem;
		border: 1px solid var(--nota-borde);
		border-radius: 999px;
		background: var(--superficie);
		font-size: 0.95rem;
		font-weight: 600;
	}

	.todas:hover,
	.todas[aria-pressed='true'] {
		background: var(--nota);
	}

	.resumen {
		max-width: 70ch;
		margin-top: 0.5rem;
		font-size: 1.05rem;
	}

	.practicar {
		margin-top: 0.35rem;
		font-size: 0.95rem;
		font-weight: 600;
	}

	.fuentes {
		max-width: 75ch;
		margin-top: 0.25rem;
		color: var(--tinta-suave);
		font-size: 0.9rem;
	}
</style>
