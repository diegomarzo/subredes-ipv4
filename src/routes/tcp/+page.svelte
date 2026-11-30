<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/tcp';
	import { buildExchange } from '$lib/tcp';

	const CLIENT_PORT = 51000;
	const SERVER_PORT = 80;

	let clientIsn = $state(100);
	let serverIsn = $state(300);
	let dataLength = $state(20);
	let step = $state(0);

	const clean = (value: number, fallback: number) =>
		Number.isFinite(value) && value >= 0 ? Math.min(Math.round(value), 999999) : fallback;

	const t = $derived(messages[i18n.locale]);
	const segments = $derived(
		buildExchange(clean(clientIsn, 100), clean(serverIsn, 300), Math.max(1, clean(dataLength, 20)))
	);
	const current = $derived(step === 0 ? null : segments[step - 1]);
	const stepText = $derived(t.steps[current?.id ?? 'start']);
	const topic = $derived(
		!current || current.id === 'syn' || current.id === 'ack' ? 'connection' : current.id === 'data' ? 'seq' : 'ack'
	);
</script>

<ToolHeader id="tcp" />

<section class="seccion ajustes">
	{#each [['clientIsn', t.clientIsn], ['serverIsn', t.serverIsn], ['dataLength', t.dataLength]] as const as [key, label] (key)}
		<label>
			<span class="rotulo-campo">{label}</span>
			{#if key === 'clientIsn'}
				<input class="entrada-texto" type="number" min="0" max="999999" bind:value={clientIsn} />
			{:else if key === 'serverIsn'}
				<input class="entrada-texto" type="number" min="0" max="999999" bind:value={serverIsn} />
			{:else}
				<input class="entrada-texto" type="number" min="1" max="1460" bind:value={dataLength} />
			{/if}
		</label>
	{/each}
</section>

<section class="seccion">
	<Stepper bind:step total={segments.length + 1} />
	<div class="llamada explicacion" aria-live="polite">
		<b>{stepText.title} <Eli10Chip {topic} /></b>
		<p>{stepText.text}</p>
	</div>
	<Eli10Note {topic} text={t.eli10[topic]} />
</section>

<div class="dos">
	<section class="seccion panel">
		<h2>{t.exchange}</h2>
		<div class="extremos">
			<b>{t.client} <span class="mono">:{CLIENT_PORT}</span></b>
			<b>{t.server} <span class="mono">:{SERVER_PORT}</span></b>
		</div>
		<ol class="mensajes">
			{#each segments as segment, i (segment.id)}
				<li class:enviado={step > i} class:actual={step === i + 1} class:vuelta={!segment.fromClient}>
					<span class="nombre">{i + 1}. {segment.flags.join(' + ')}</span>
					<span class="flecha" aria-hidden="true"></span>
					<span class="numeros mono">
						seq={segment.seq}{segment.ack === null ? '' : `, ack=${segment.ack}`}{segment.length
							? `, ${segment.length} bytes`
							: ''}
					</span>
				</li>
			{/each}
		</ol>
	</section>

	<section class="seccion panel">
		<h2>{t.header.heading}</h2>
		{#if !current}
			<p class="suave vacio">{t.header.none}</p>
		{:else}
			<div class="cabecera-tcp">
				<div class="campo c2">
					<small>{t.header.sourcePort} <Eli10Chip topic="ports" /></small>
					<b class="mono">{current.fromClient ? CLIENT_PORT : SERVER_PORT}</b>
				</div>
				<div class="campo c2">
					<small>{t.header.destinationPort}</small>
					<b class="mono">{current.fromClient ? SERVER_PORT : CLIENT_PORT}</b>
				</div>
				<div class="campo c4 destacado">
					<small>{t.header.seq} <Eli10Chip topic="seq" /></small>
					<b class="mono">{current.seq}</b>
				</div>
				<div class="campo c4" class:destacado={current.ack !== null}>
					<small>{t.header.ack} <Eli10Chip topic="ack" /></small>
					<b class="mono">{current.ack ?? t.header.noAck}</b>
				</div>
				<div class="campo c2 destacado">
					<small>{t.header.flags} <Eli10Chip topic="flags" /></small>
					<b class="mono">{current.flags.join(', ')}</b>
				</div>
				<div class="campo c2">
					<small>{t.header.window} <Eli10Chip topic="window" /></small>
					<b class="mono">65535</b>
				</div>
				<div class="campo c4 datos"><span>{t.header.data(current.length)}</span></div>
			</div>
			<Eli10Note topic="ports" text={t.eli10.ports} />
			<Eli10Note topic="seq" text={t.eli10.seq} />
			<Eli10Note topic="ack" text={t.eli10.ack} />
			<Eli10Note topic="flags" text={t.eli10.flags} />
			<Eli10Note topic="window" text={t.eli10.window} />
		{/if}
	</section>
</div>

<style>
	.ajustes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
	}

	.ajustes input {
		display: block;
		width: 9rem;
		margin-top: 0.25rem;
	}

	.explicacion {
		margin-top: 1rem;
		min-height: 7rem;
	}

	.explicacion p {
		margin-top: 0.25rem;
	}

	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 0 1.5rem;
		align-items: start;
	}

	.extremos {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.75rem;
		padding-bottom: 0.6rem;
		border-bottom: 2px solid var(--tinta);
	}

	.mensajes {
		display: grid;
		gap: 1rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.mensajes li {
		--color: var(--red);
		display: grid;
		gap: 0.2rem;
		opacity: 0.25;
	}

	.mensajes li.vuelta {
		--color: var(--host);
	}

	.extremos b:last-child {
		text-align: right;
	}

	.mensajes li.enviado {
		opacity: 1;
	}

	.nombre {
		font-size: 1.05rem;
		font-weight: 650;
	}

	.mensajes li.actual .nombre {
		color: var(--color);
	}

	.flecha {
		position: relative;
		height: 4px;
		background: var(--color);
	}

	.flecha::after {
		content: '';
		position: absolute;
		top: -5px;
		right: 0;
		border: 7px solid transparent;
		border-right: 0;
		border-left: 11px solid var(--color);
	}

	.vuelta .flecha::after {
		right: auto;
		left: 0;
		border-right: 11px solid var(--color);
		border-left: 0;
	}

	.numeros {
		color: var(--tinta-suave);
		font-size: 0.85rem;
	}

	.vacio {
		margin-top: 0.75rem;
	}

	.cabecera-tcp {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 3px;
		margin-top: 0.9rem;
	}

	.campo {
		display: grid;
		gap: 0.1rem;
		padding: 0.5rem 0.7rem;
		background: var(--red-tinte);
	}

	.c2 {
		grid-column: span 2;
	}

	.c4 {
		grid-column: span 4;
	}

	.campo small {
		color: var(--tinta-suave);
	}

	.campo b {
		font-size: 1.1rem;
	}

	.campo.destacado {
		box-shadow: inset 0 0 0 2px var(--red);
	}

	.campo.datos {
		background: var(--fondo);
		color: var(--tinta-suave);
	}
</style>
