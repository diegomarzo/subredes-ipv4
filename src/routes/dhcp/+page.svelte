<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/dhcp';

	const SERVER = '192.168.1.2';
	const OFFERED = '192.168.1.50';
	const BROADCAST = '255.255.255.255';

	/** Los cuatro mensajes DORA: quién lo envía y con qué direcciones IP. */
	const exchange = [
		{ topic: 'discover', fromClient: true, source: '0.0.0.0', destination: BROADCAST },
		{ topic: 'offer', fromClient: false, source: SERVER, destination: OFFERED },
		{ topic: 'request', fromClient: true, source: '0.0.0.0', destination: BROADCAST },
		{ topic: 'ack', fromClient: false, source: SERVER, destination: OFFERED }
	] as const;

	let step = $state(0);

	const t = $derived(messages[i18n.locale]);
	const assigned = $derived(step >= 4);
	const offered = $derived(step >= 2 && step < 4);
	const value = (text: string) => (assigned || offered ? text : t.config.none);
</script>

<ToolHeader id="dhcp" />

<section class="seccion">
	<Stepper bind:step total={t.steps.length} />
	<div class="llamada explicacion" aria-live="polite">
		<b>{t.steps[step].name} <Eli10Chip topic={step === 0 || step === 5 ? 'dhcp' : exchange[step - 1].topic} /></b>
		<p>{t.steps[step].text}</p>
	</div>
	{#if step === 0 || step === 5}
		<Eli10Note topic="dhcp" text={t.eli10.dhcp} />
	{:else}
		<Eli10Note topic={exchange[step - 1].topic} text={t.eli10[exchange[step - 1].topic]} />
	{/if}
</section>

<div class="dos">
	<section class="seccion panel">
		<div class="extremos">
			<b>{t.client}</b>
			<b>{t.server} <span class="mono">{SERVER}</span></b>
		</div>
		<ol class="mensajes">
			{#each exchange as message, i (message.topic)}
				{@const sent = step > i}
				<li class:enviado={sent} class:actual={step === i + 1} class:vuelta={!message.fromClient}>
					<span class="nombre">
						{i + 1}. {t.steps[i + 1].name}
						<small>{message.fromClient ? t.sentBy.client : t.sentBy.server}</small>
					</span>
					<span class="flecha" aria-hidden="true"></span>
					<span class="direcciones mono">
						{t.from} {message.source}<br />
						{t.to} {message.destination === BROADCAST ? `${BROADCAST}, ${t.everyone}` : message.destination}
					</span>
				</li>
			{/each}
		</ol>
	</section>

	<section class="seccion panel">
		<h2>{t.config.heading} <Eli10Chip topic="config" /></h2>
		<Eli10Note topic="config" text={t.eli10.config} />
		<dl class:asignada={assigned} class:ofrecida={offered}>
			{#each [[t.config.ip, OFFERED], [t.config.mask, '255.255.255.0'], [t.config.gateway, '192.168.1.1'], [t.config.dns, '8.8.8.8']] as [term, text] (term)}
				<div>
					<dt>{term}</dt>
					<dd class="mono">
						{value(text)}
						{#if offered}<span class="marca">{t.config.offered}</span>{/if}
					</dd>
				</div>
			{/each}
		</dl>
		{#if step === 5}<p class="suave nota-router">{t.routerNote}</p>{/if}
	</section>
</div>

<style>
	.explicacion {
		margin-top: 1rem;
		min-height: 6.5rem;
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
		line-height: 1.3;
		padding-bottom: 0.6rem;
		border-bottom: 2px solid var(--tinta);
	}

	.mensajes {
		display: grid;
		gap: 1.1rem;
		margin: 1.1rem 0 0;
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

	.nombre small {
		margin-left: 0.4rem;
		color: var(--tinta-suave);
		font-size: 0.85rem;
		font-weight: 400;
	}

	.mensajes li.enviado {
		opacity: 1;
	}

	.nombre {
		font-size: 1.1rem;
		font-weight: 650;
	}

	.mensajes li.actual .nombre {
		color: var(--color);
	}

	/* Flecha: una línea con la punta en el extremo de destino. */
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

	.direcciones {
		color: var(--tinta-suave);
		font-size: 0.8rem;
	}

	dl {
		display: grid;
		gap: 0.9rem;
		margin: 1rem 0 0;
	}

	dt {
		font-size: 0.875rem;
		font-weight: 600;
	}

	dd {
		margin: 0;
		color: var(--tinta-suave);
		font-size: 1.2rem;
	}

	dl.ofrecida dd {
		color: var(--subred);
	}

	dl.asignada dd {
		color: var(--tinta);
		font-weight: 600;
	}

	.marca {
		margin-left: 0.4rem;
		font-family: var(--sans);
		font-size: 0.8rem;
	}

	.nota-router {
		margin-top: 1.25rem;
		font-size: 0.95rem;
	}
</style>
