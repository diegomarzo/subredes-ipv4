<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/packetJourney';
	import {
		BROADCAST_MAC,
		buildSteps,
		hosts,
		routerPorts,
		type NodeId,
		type Scenario,
		type StepId
	} from '$lib/journey';

	/** Posición de cada nodo en el diagrama. */
	const NODES: Record<NodeId, { x: number; y: number }> = {
		pcA: { x: 80, y: 62 },
		pcC: { x: 80, y: 178 },
		sw1: { x: 245, y: 120 },
		router: { x: 400, y: 120 },
		sw2: { x: 555, y: 120 },
		pcB: { x: 720, y: 120 }
	};
	const LINKS: [NodeId, NodeId][] = [
		['pcA', 'sw1'],
		['pcC', 'sw1'],
		['sw1', 'router'],
		['router', 'sw2'],
		['sw2', 'pcB']
	];
	const ELI10_BY_STEP: Record<StepId, 'decide' | 'arp' | 'addresses' | 'router' | 'ttl'> = {
		decideOther: 'decide',
		decideSame: 'decide',
		arpRequestGateway: 'arp',
		arpReplyGateway: 'arp',
		arpRequestDestination: 'arp',
		arpReplyDestination: 'arp',
		arpRequestDirect: 'arp',
		arpReplyDirect: 'arp',
		sendToRouter: 'addresses',
		sendDirect: 'addresses',
		routerDecides: 'router',
		deliver: 'addresses',
		received: 'ttl',
		receivedDirect: 'ttl'
	};

	let scenario = $state<Scenario>('otherNetwork');
	let step = $state(0);

	const t = $derived(messages[i18n.locale]);
	const steps = $derived(buildSteps(scenario));
	const current = $derived(steps[Math.min(step, steps.length - 1)]);
	const frame = $derived(current.frame);
	const topic = $derived(ELI10_BY_STEP[current.id]);

	const travels = (a: NodeId, b: NodeId) =>
		current.links.some(([from, to]) => (from === a && to === b) || (from === b && to === a));
	const involved = (node: NodeId) => current.actor === node || current.links.some((link) => link.includes(node));

	function choose(next: Scenario) {
		scenario = next;
		step = 0;
	}
</script>

{#snippet pc(id: 'pcA' | 'pcB' | 'pcC')}
	{@const node = NODES[id]}
	<g class="nodo" class:activo={involved(id)} class:actor={current.actor === id}>
		<rect x={node.x - 70} y={node.y - 34} width="140" height="68" rx="6" />
		<text x={node.x} y={node.y - 12} text-anchor="middle" font-weight="650" font-size="15">{t.nodes[id]}</text>
		<text class="dato" x={node.x} y={node.y + 6} text-anchor="middle" font-size="11.5">{hosts[id].ip}</text>
		<text class="dato" x={node.x} y={node.y + 22} text-anchor="middle" font-size="10">{hosts[id].mac}</text>
	</g>
{/snippet}

{#snippet field(label: string, value: string, kind: 'mac' | 'ip' | 'ttl', changed: boolean)}
	<div class="campo-trama {kind}" class:cambia={changed}>
		<small>{label}</small>
		<b class="mono">{value}</b>
		{#if frame?.kind === 'data' && (current.id === 'deliver' || current.id === 'routerDecides')}
			<em>{changed ? t.frame.changed : t.frame.same}</em>
		{/if}
	</div>
{/snippet}

<ToolHeader id="packetJourney" />

<section class="seccion">
	<p class="rotulo-campo">{t.scenario}</p>
	<div class="botones elegir">
		{#each ['otherNetwork', 'sameNetwork'] as const as option (option)}
			<button type="button" class="boton" aria-pressed={scenario === option} onclick={() => choose(option)}>
				{t.scenarios[option]}
			</button>
		{/each}
	</div>
</section>

<section class="seccion">
	<Stepper bind:step total={steps.length} />
	<div class="llamada explicacion" aria-live="polite">
		<b>{t.steps[current.id].title} <Eli10Chip {topic} /></b>
		<p>{t.steps[current.id].text}</p>
	</div>
	{#if topic !== 'addresses' && topic !== 'arp'}<Eli10Note {topic} text={t.eli10[topic]} />{/if}
</section>

<section class="seccion panel desplazable">
	<svg class="diagrama" viewBox="0 0 800 240" role="img" aria-label={t.diagramLabel}>
		<rect class="lan" x="4" y="6" width="418" height="228" rx="8" />
		<rect class="lan dos" x="430" y="6" width="366" height="228" rx="8" />
		<text class="red" x="245" y="28" text-anchor="middle" font-size="13">{t.network(routerPorts.lan1.network)}</text>
		<text class="red" x="613" y="28" text-anchor="middle" font-size="13">{t.network(routerPorts.lan2.network)}</text>

		{#each LINKS as [a, b] (a + b)}
			<line class="enlace" class:viaja={travels(a, b)} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} />
		{/each}

		{@render pc('pcA')}
		{@render pc('pcC')}
		{@render pc('pcB')}

		{#each ['sw1', 'sw2'] as const as id (id)}
			<g class="nodo conmutador" class:activo={involved(id)}>
				<rect x={NODES[id].x - 46} y={NODES[id].y - 20} width="92" height="40" rx="6" />
				<text x={NODES[id].x} y={NODES[id].y + 5} text-anchor="middle" font-weight="650" font-size="14">{t.nodes[id]}</text>
			</g>
		{/each}

		<g class="nodo encaminador" class:activo={involved('router')} class:actor={current.actor === 'router'}>
			<rect x="350" y="92" width="100" height="56" rx="28" />
			<text x="400" y="125" text-anchor="middle" font-weight="650" font-size="15">{t.nodes.router}</text>
			<text class="dato" x="344" y="166" text-anchor="end" font-size="10.5">{routerPorts.lan1.name} {routerPorts.lan1.ip}</text>
			<text class="dato" x="344" y="180" text-anchor="end" font-size="9.5">{routerPorts.lan1.mac}</text>
			<text class="dato" x="456" y="166" font-size="10.5">{routerPorts.lan2.name} {routerPorts.lan2.ip}</text>
			<text class="dato" x="456" y="180" font-size="9.5">{routerPorts.lan2.mac}</text>
		</g>
	</svg>
</section>

<div class="dos">
	<section class="seccion panel">
		<h2>{t.frame.heading} <Eli10Chip topic="addresses" /></h2>
		<Eli10Note topic="addresses" text={t.eli10.addresses} />
		{#if !frame}
			<p class="suave vacio">{t.frame.nothing}</p>
		{:else}
			<h3>{t.frame.link}</h3>
			{#if frame.sourceMac === null}
				<p class="suave">{t.frame.noFrame}</p>
			{:else}
				<div class="campos">
					{@render field(
						t.frame.destinationMac,
						frame.destinationMac === BROADCAST_MAC ? `${BROADCAST_MAC} (${t.frame.broadcast})` : frame.destinationMac!,
						'mac',
						frame.changed.includes('mac')
					)}
					{@render field(t.frame.sourceMac, frame.sourceMac, 'mac', frame.changed.includes('mac'))}
				</div>
			{/if}

			{#if frame.kind === 'data'}
				<h3>{t.frame.networkLayer}</h3>
				<div class="campos">
					{@render field(t.frame.sourceIp, frame.sourceIp, 'ip', false)}
					{@render field(t.frame.destinationIp, frame.destinationIp, 'ip', false)}
					{@render field(t.frame.ttl, String(frame.ttl), 'ttl', frame.changed.includes('ttl'))}
				</div>
			{:else}
				<p class="arp-texto">
					{frame.kind === 'arpRequest'
						? t.frame.arpRequest(frame.arpIp!)
						: t.frame.arpReply(frame.arpIp!, frame.sourceMac!)}
				</p>
			{/if}
		{/if}
	</section>

	<section class="seccion panel">
		<h2>{t.arp.heading} <Eli10Chip topic="arp" /></h2>
		<Eli10Note topic="arp" text={t.eli10.arp} />
		{#each [['pcA', current.arp.pcA], ['router', current.arp.router]] as const as [owner, entries] (owner)}
			<h3>{t.arp.of(t.nodes[owner])}</h3>
			{#if entries.length === 0}
				<p class="suave">{t.arp.empty}</p>
			{:else}
				<table class="tabla-datos">
					<thead><tr><th>{t.arp.ip}</th><th>{t.arp.mac}</th></tr></thead>
					<tbody>
						{#each entries as entry (entry.ip)}
							<tr><td class="mono">{entry.ip}</td><td class="mono">{entry.mac}</td></tr>
						{/each}
					</tbody>
				</table>
			{/if}
		{/each}
	</section>
</div>

<style>
	.elegir {
		margin-top: 0.4rem;
	}

	.explicacion {
		margin-top: 1rem;
		min-height: 7.5rem;
	}

	.explicacion p {
		margin-top: 0.25rem;
	}

	.diagrama {
		min-width: 44rem;
	}

	.lan {
		fill: var(--host-tinte);
		opacity: 0.45;
	}

	.lan.dos {
		fill: var(--red-tinte);
		opacity: 0.6;
	}

	.red {
		fill: var(--tinta-suave);
		font-weight: 600;
	}

	.enlace {
		stroke: #b9c2cf;
		stroke-width: 3;
	}

	.enlace.viaja {
		stroke: var(--subred);
		stroke-width: 6;
	}

	.nodo rect {
		fill: var(--superficie);
		stroke: #b9c2cf;
		stroke-width: 2;
	}

	.nodo.conmutador rect {
		fill: var(--fondo);
	}

	.nodo.encaminador rect {
		fill: var(--tinta);
		stroke: var(--tinta);
	}

	.nodo.encaminador > text:first-of-type {
		fill: #fff;
	}

	.nodo.activo rect {
		stroke: var(--subred);
		stroke-width: 3;
	}

	.nodo.actor rect {
		stroke: var(--subred);
		stroke-width: 5;
	}

	.dato {
		font-family: var(--mono);
	}

	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr));
		gap: 0 1.5rem;
		align-items: start;
	}

	h3 {
		margin: 1rem 0 0.4rem;
		font-size: 0.95rem;
		font-weight: 650;
	}

	.vacio {
		margin-top: 0.75rem;
	}

	.campos {
		display: flex;
		flex-wrap: wrap;
		gap: 3px;
	}

	.campo-trama {
		display: grid;
		flex: 1 1 9rem;
		gap: 0.05rem;
		padding: 0.5rem 0.75rem;
		background: var(--subred-tinte);
	}

	.campo-trama.ip {
		background: var(--red-tinte);
	}

	.campo-trama.ttl {
		flex: 0 1 6rem;
		background: var(--host-tinte);
	}

	.campo-trama small {
		color: var(--tinta-suave);
	}

	.campo-trama b {
		font-size: 0.95rem;
		overflow-wrap: anywhere;
	}

	.campo-trama em {
		color: var(--tinta-suave);
		font-size: 0.8rem;
		font-style: normal;
	}

	.campo-trama.cambia {
		box-shadow: inset 0 0 0 2px var(--tinta);
	}

	.campo-trama.cambia em {
		color: var(--tinta);
		font-weight: 650;
	}

	.arp-texto {
		margin-top: 0.9rem;
		font-size: 1.05rem;
	}
</style>
