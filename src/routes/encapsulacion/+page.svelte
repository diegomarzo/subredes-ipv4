<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/encapsulation';

	/** Qué capas OSI trabajan en cada paso y qué unidad de datos manejan (0 datos … 4 bits). */
	const steps = [
		{ side: 'client', layers: [7, 6, 5], stage: 0, topic: 'encapsulation' },
		{ side: 'client', layers: [4], stage: 1, topic: 'segment' },
		{ side: 'client', layers: [3], stage: 2, topic: 'packet' },
		{ side: 'client', layers: [2], stage: 3, topic: 'frame' },
		{ side: 'client', layers: [1], stage: 4, topic: 'bits' },
		{ side: 'server', layers: [1], stage: 4, topic: 'bits' },
		{ side: 'server', layers: [2], stage: 3, topic: 'deencapsulation' },
		{ side: 'server', layers: [3], stage: 2, topic: 'packet' },
		{ side: 'server', layers: [4], stage: 1, topic: 'segment' },
		{ side: 'server', layers: [7, 6, 5], stage: 0, topic: 'deencapsulation' }
	] as const;

	const OSI = [7, 6, 5, 4, 3, 2, 1];
	/** A qué capa TCP/IP corresponde cada capa OSI y cuántas filas ocupa. */
	const TCPIP = [
		{ id: 'application', from: 1, span: 3 },
		{ id: 'transport', from: 4, span: 1 },
		{ id: 'internet', from: 5, span: 1 },
		{ id: 'link', from: 6, span: 2 }
	] as const;

	const frame = {
		data: 'GET /index.html',
		ports: ['49152', '80'],
		ip: ['192.168.1.10', '203.0.113.80'],
		mac: ['00:1A:2B:00:00:0A', '00:1A:2B:00:00:01']
	};

	let step = $state(0);

	const t = $derived(messages[i18n.locale]);
	const current = $derived(steps[step]);
	const sending = $derived(current.side === 'client');
	const active = (side: 'client' | 'server', layer: number) =>
		current.side === side && (current.layers as readonly number[]).includes(layer);
	/** Cabeceras visibles: MAC (3), IP (2), puertos (1). */
	const headers = $derived(
		(
			[
				{ id: 'mac', stage: 3 },
				{ id: 'ip', stage: 2 },
				{ id: 'ports', stage: 1 }
			] as const
		).filter((header) => header.stage <= Math.min(current.stage, 3))
	);
</script>

<ToolHeader id="encapsulation" />

<section class="seccion">
	<Stepper bind:step total={steps.length} />
	<div class="llamada explicacion" class:bien={!sending} aria-live="polite">
		<b>
			{t[current.side]}: {current.layers.map((layer) => t.layers[layer].name).join(', ')}
			<Eli10Chip topic={current.topic} />
		</b>
		<p>{t.steps[step]}</p>
	</div>
	<Eli10Note topic={current.topic} text={t.eli10[current.topic]} />
</section>

<section class="seccion panel">
	<h2>{t.pdu.heading}: {t.pdu.names[current.stage]}</h2>
	<div class="pdu">
		{#each headers as header (header.id)}
			<div class="cabecera {header.id}" class:nueva={header.stage === current.stage && current.stage < 4}>
				<small>{t.pdu[header.id]}</small>
				<span class="mono">{frame[header.id][0]} <i>{t.pdu.source}</i></span>
				<span class="mono">{frame[header.id][1]} <i>{t.pdu.destination}</i></span>
				{#if header.stage === current.stage && current.stage < 4}
					<em>{sending ? t.pdu.added : t.pdu.removed}</em>
				{/if}
			</div>
		{/each}
		<div class="cabecera datos">
			<small>{t.pdu.data}</small>
			<span class="mono">{frame.data}</span>
		</div>
	</div>
	{#if current.stage === 4}
		<p class="senal mono" aria-hidden="true">0110 1000 0111 0100 0111 0100 0111 0000 …</p>
		<p class="suave">{t.pdu.signal}</p>
	{/if}
</section>

<section class="seccion">
	<h2 class="titulo-modelos">{t.osi} / {t.tcpip} <Eli10Chip topic="models" /> <Eli10Chip topic="layers" /></h2>
	<Eli10Note topic="models" text={t.eli10.models} />
	<Eli10Note topic="layers" text={t.eli10.layers} />
	<div class="desplazable">
		<div class="modelos">
			<p class="encabezado" style="grid-column:1" class:activo={sending}>{t.client}<small>{t.sends}</small></p>
			<p class="encabezado" style="grid-column:2">{t.tcpip}</p>
			<p class="encabezado" style="grid-column:3" class:activo={!sending}>
				{t.server}<small>{t.receives}</small>
			</p>
			{#each ['client', 'server'] as const as side (side)}
				{#each OSI as layer, row (layer)}
					<div
						class="capa"
						class:activa={active(side, layer)}
						style="grid-column:{side === 'client' ? 1 : 3};grid-row:{row + 2}"
					>
						<b>{layer}. {t.layers[layer].name}</b>
						<small>{t.layers[layer].examples}</small>
					</div>
				{/each}
			{/each}
			{#each TCPIP as group (group.id)}
				<div
					class="tcpip"
					class:activa={current.layers.some((layer) => 8 - layer >= group.from && 8 - layer < group.from + group.span)}
					style="grid-column:2;grid-row:{group.from + 1} / span {group.span}"
				>
					{t.tcpipLayers[group.id]}
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	.explicacion {
		margin-top: 1rem;
		min-height: 6.5rem;
	}

	.explicacion p {
		margin-top: 0.25rem;
	}

	.pdu {
		display: flex;
		flex-wrap: wrap;
		gap: 3px;
		margin-top: 0.9rem;
	}

	.cabecera {
		display: grid;
		align-content: start;
		gap: 0.1rem;
		padding: 0.6rem 0.8rem;
		background: var(--fondo);
		font-size: 0.85rem;
	}

	.cabecera small {
		font-size: 0.875rem;
		font-weight: 650;
	}

	.cabecera i {
		color: var(--tinta-suave);
		font-family: var(--sans);
		font-style: normal;
	}

	.cabecera em {
		margin-top: 0.2rem;
		font-style: normal;
		font-weight: 650;
	}

	.cabecera.mac {
		background: var(--subred-tinte);
	}

	.cabecera.ip {
		background: var(--red-tinte);
	}

	.cabecera.ports {
		background: var(--host-tinte);
	}

	.cabecera.datos {
		flex: 1;
		min-width: 10rem;
	}

	.cabecera.nueva {
		box-shadow: inset 0 0 0 2px var(--tinta);
	}

	.senal {
		margin-top: 0.9rem;
		color: var(--tinta-suave);
		overflow-wrap: anywhere;
	}

	.titulo-modelos {
		margin-bottom: 0.75rem;
	}

	.modelos {
		display: grid;
		grid-template-columns: minmax(11rem, 1fr) minmax(8rem, 0.7fr) minmax(11rem, 1fr);
		gap: 4px;
		min-width: 34rem;
	}

	.encabezado {
		display: grid;
		padding: 0.5rem 0.75rem;
		font-weight: 650;
	}

	.encabezado small {
		color: var(--tinta-suave);
		font-weight: 400;
	}

	.encabezado.activo {
		box-shadow: inset 0 -3px 0 var(--tinta);
	}

	.capa,
	.tcpip {
		display: grid;
		align-content: center;
		min-height: 3.4rem;
		padding: 0.4rem 0.75rem;
		border-radius: 3px;
		background: var(--superficie);
	}

	.capa small {
		color: var(--tinta-suave);
	}

	.capa.activa {
		background: var(--tinta);
		color: #fff;
	}

	.capa.activa small {
		color: #cfd6e2;
	}

	.tcpip {
		justify-items: center;
		border: 2px dashed var(--linea);
		background: none;
		font-weight: 600;
		text-align: center;
	}

	.tcpip.activa {
		border: 2px solid var(--tinta);
		background: var(--nota);
	}
</style>
