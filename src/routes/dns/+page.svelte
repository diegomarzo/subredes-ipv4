<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/dns';

	type NodeId = 'pc' | 'resolver' | 'root' | 'tld' | 'authoritative' | 'web';
	type StepId = 'start' | 'ask' | 'root' | 'tld' | 'authoritative' | 'answer' | 'cachedAnswer' | 'connect';
	type Topic = 'dns' | 'hierarchy' | 'cache' | 'connect';

	interface Step {
		id: StepId;
		/** Quién habla con quién en este paso. */
		between: [NodeId, NodeId] | null;
		topic: Topic;
		/** Si la respuesta ya está guardada en el servidor DNS. */
		remembered: boolean;
	}

	const NODES: NodeId[] = ['pc', 'resolver', 'root', 'tld', 'authoritative', 'web'];
	const FIRST: Step[] = [
		{ id: 'start', between: null, topic: 'dns', remembered: false },
		{ id: 'ask', between: ['pc', 'resolver'], topic: 'dns', remembered: false },
		{ id: 'root', between: ['resolver', 'root'], topic: 'hierarchy', remembered: false },
		{ id: 'tld', between: ['resolver', 'tld'], topic: 'hierarchy', remembered: false },
		{ id: 'authoritative', between: ['resolver', 'authoritative'], topic: 'hierarchy', remembered: false },
		{ id: 'answer', between: ['resolver', 'pc'], topic: 'cache', remembered: true },
		{ id: 'connect', between: ['pc', 'web'], topic: 'connect', remembered: true }
	];
	const CACHED: Step[] = [
		{ id: 'start', between: null, topic: 'dns', remembered: true },
		{ id: 'ask', between: ['pc', 'resolver'], topic: 'dns', remembered: true },
		{ id: 'cachedAnswer', between: ['resolver', 'pc'], topic: 'cache', remembered: true },
		{ id: 'connect', between: ['pc', 'web'], topic: 'connect', remembered: true }
	];

	let cached = $state(false);
	let step = $state(0);

	const t = $derived(messages[i18n.locale]);
	const steps = $derived(cached ? CACHED : FIRST);
	const current = $derived(steps[Math.min(step, steps.length - 1)]);
	const skipped = (node: NodeId) => cached && (node === 'root' || node === 'tld' || node === 'authoritative');
</script>

<ToolHeader id="dns" />

<section class="seccion">
	<p class="rotulo-campo">{t.scenario}</p>
	<div class="botones elegir">
		{#each [false, true] as option (option)}
			<button
				type="button"
				class="boton"
				aria-pressed={cached === option}
				onclick={() => {
					cached = option;
					step = 0;
				}}>{option ? t.scenarios.cached : t.scenarios.first}</button
			>
		{/each}
	</div>
</section>

<section class="seccion">
	<Stepper bind:step total={steps.length} />
	<div class="llamada explicacion" aria-live="polite">
		<b>{t.steps[current.id].title} <Eli10Chip topic={current.topic} /></b>
		<p>{t.steps[current.id].text}</p>
	</div>
	<Eli10Note topic={current.topic} text={t.eli10[current.topic]} />
</section>

<section class="seccion panel">
	<ol class="nodos">
		{#each NODES as node (node)}
			{@const speaks = current.between?.[0] === node}
			{@const listens = current.between?.[1] === node}
			<li class:habla={speaks} class:escucha={listens} class:omitido={skipped(node)}>
				<b>{t.nodes[node]}</b>
				<span>{t.roles[node]}</span>
				{#if node === 'web'}<span class="mono">203.0.113.80</span>{/if}
			</li>
		{/each}
	</ol>
	<p class="recuerdo">
		{t.cache.heading}:
		<b class="mono">{current.remembered ? t.cache.entry : t.cache.empty}</b>
	</p>
	<p class="suave nota">{t.hierarchyNote}</p>
</section>

<style>
	.elegir {
		margin-top: 0.4rem;
	}

	.explicacion {
		margin-top: 1rem;
		min-height: 7rem;
	}

	.explicacion p {
		margin-top: 0.25rem;
	}

	.nodos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr));
		gap: 0.6rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.nodos li {
		display: grid;
		align-content: start;
		gap: 0.2rem;
		padding: 0.75rem 0.85rem;
		border: 2px solid var(--linea);
		border-radius: var(--radio);
	}

	.nodos span {
		color: var(--tinta-suave);
		font-size: 0.9rem;
	}

	.nodos li.habla {
		border-color: var(--red);
		background: var(--red-tinte);
	}

	.nodos li.escucha {
		border-color: var(--host);
		background: var(--host-tinte);
	}

	.nodos li.omitido {
		opacity: 0.4;
	}

	.recuerdo {
		margin-top: 1rem;
	}

	.nota {
		margin-top: 0.5rem;
		font-size: 0.9rem;
	}
</style>
