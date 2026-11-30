<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { evaluate, type Protocol, type Rule } from '$lib/firewall';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/firewall';
	import { parseIp } from '$lib/ipv4';

	interface Row extends Rule {
		id: number;
	}

	const DEFAULTS: Rule[] = [
		{ action: 'deny', source: '203.0.113.66/32', protocol: 'any', port: null },
		{ action: 'permit', source: '0.0.0.0/0', protocol: 'tcp', port: 443 },
		{ action: 'permit', source: '192.168.1.0/24', protocol: 'tcp', port: 22 }
	];
	const examples = [
		{ id: 'web', source: '198.51.100.7', protocol: 'tcp', port: 443 },
		{ id: 'ssh', source: '192.168.1.50', protocol: 'tcp', port: 22 },
		{ id: 'sshOut', source: '198.51.100.7', protocol: 'tcp', port: 22 },
		{ id: 'blocked', source: '203.0.113.66', protocol: 'tcp', port: 443 },
		{ id: 'ftp', source: '198.51.100.7', protocol: 'tcp', port: 21 }
	] as const;

	let nextId = DEFAULTS.length;
	const initial = (): Row[] => DEFAULTS.map((rule, id) => ({ ...rule, id }));

	let rows = $state<Row[]>(initial());
	let source = $state('198.51.100.7');
	let protocol = $state<Protocol>('tcp');
	let port = $state(443);

	const t = $derived(messages[i18n.locale]);
	const packetValid = $derived(parseIp(source) !== null && Number.isInteger(port) && port >= 1 && port <= 65535);
	const verdict = $derived(evaluate(rows, { source, protocol, port }));

	function move(index: number, by: number) {
		const copy = [...rows];
		[copy[index], copy[index + by]] = [copy[index + by], copy[index]];
		rows = copy;
	}
</script>

<ToolHeader id="firewall" />

<section class="seccion">
	<h2>{t.packet.heading} <Eli10Chip topic="firewall" /></h2>
	<Eli10Note topic="firewall" text={t.eli10.firewall} />
	<div class="paquete">
		<label>
			<span class="rotulo-campo">{t.packet.source}</span>
			<input class="entrada-texto origen" type="text" autocomplete="off" spellcheck="false" bind:value={source} />
		</label>
		<label>
			<span class="rotulo-campo">{t.packet.protocol}</span>
			<select class="entrada-texto" bind:value={protocol}>
				<option value="tcp">TCP</option>
				<option value="udp">UDP</option>
			</select>
		</label>
		<label>
			<span class="rotulo-campo">{t.packet.port} <Eli10Chip topic="ports" /></span>
			<input class="entrada-texto puerto" type="number" min="1" max="65535" bind:value={port} />
		</label>
	</div>
	<Eli10Note topic="ports" text={t.eli10.ports} />
	<div class="botones ejemplos">
		<span class="suave">{t.packet.examples}</span>
		{#each examples as example (example.id)}
			<button
				type="button"
				class="boton"
				onclick={() => {
					source = example.source;
					protocol = example.protocol;
					port = example.port;
				}}>{t.packet.exampleLabels[example.id]}</button
			>
		{/each}
	</div>
	{#if !packetValid}
		<p class="texto-error">{t.packet.error}</p>
	{:else}
		<p class="llamada resultado {verdict.allowed ? 'bien' : 'mal'}" aria-live="polite">
			{verdict.decidedBy === null
				? t.verdict.deniedByDefault
				: verdict.allowed
					? t.verdict.allowedBy(verdict.decidedBy + 1)
					: t.verdict.deniedBy(verdict.decidedBy + 1)}
		</p>
	{/if}
</section>

<section class="seccion panel">
	<h2>{t.rules.heading} <Eli10Chip topic="acl" /> <Eli10Chip topic="order" /></h2>
	<Eli10Note topic="acl" text={t.eli10.acl} />
	<Eli10Note topic="order" text={t.eli10.order} />
	<p class="suave">{t.rules.intro}</p>

	<ol class="reglas">
		{#each rows as row, i (row.id)}
			{@const reached = packetValid && i < verdict.checks.length}
			{@const decides = packetValid && verdict.decidedBy === i}
			<li class:decide={decides} class:permite={decides && row.action === 'permit'}>
				<span class="numero mono">{i + 1}</span>
				<div class="campos">
					<label>
						<span class="visually-hidden">{t.rules.action}</span>
						<select class="entrada-texto" bind:value={row.action}>
							<option value="permit">{t.rules.permit}</option>
							<option value="deny">{t.rules.deny}</option>
						</select>
					</label>
					<label>
						<span class="visually-hidden">{t.rules.source}</span>
						<input class="entrada-texto origen" type="text" autocomplete="off" spellcheck="false" bind:value={row.source} />
					</label>
					<label>
						<span class="visually-hidden">{t.rules.protocol}</span>
						<select class="entrada-texto" bind:value={row.protocol}>
							<option value="any">{t.rules.any}</option>
							<option value="tcp">TCP</option>
							<option value="udp">UDP</option>
						</select>
					</label>
					<label>
						<span class="visually-hidden">{t.rules.port}</span>
						<input
							class="entrada-texto puerto"
							type="number"
							min="1"
							max="65535"
							placeholder={t.rules.anyPort}
							value={row.port ?? ''}
							oninput={(e) => (row.port = e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber)}
						/>
					</label>
				</div>
				<div class="botones mover">
					<button type="button" class="boton" disabled={i === 0} aria-label={t.rules.move(i + 1, t.rules.up)} onclick={() => move(i, -1)}>↑</button>
					<button type="button" class="boton" disabled={i === rows.length - 1} aria-label={t.rules.move(i + 1, t.rules.down)} onclick={() => move(i, 1)}>↓</button>
					<button type="button" class="boton" aria-label={t.rules.move(i + 1, t.rules.remove)} onclick={() => (rows = rows.filter((item) => item.id !== row.id))}>{t.rules.remove}</button>
				</div>
				{#if packetValid}
					<p class="evaluacion">
						{#if !reached}
							{t.rules.notReached}
						{:else if verdict.checks[i] === null}
							<b>{t.rules.matches}</b>
						{:else}
							{t.rules.mismatch[verdict.checks[i]!]}
						{/if}
					</p>
				{/if}
			</li>
		{/each}
		<li class="defecto" class:decide={packetValid && verdict.decidedBy === null}>
			<span class="numero mono">∗</span>
			<div>
				<b>{t.rules.default}</b> <Eli10Chip topic="defaultDeny" />
				<p class="suave">{t.rules.defaultNote}</p>
				<Eli10Note topic="defaultDeny" text={t.eli10.defaultDeny} />
			</div>
		</li>
	</ol>

	<div class="botones acciones">
		<button
			type="button"
			class="boton"
			onclick={() => (rows = [...rows, { id: nextId++, action: 'permit', source: '0.0.0.0/0', protocol: 'tcp', port: 80 }])}
			>{t.rules.add}</button
		>
		<button type="button" class="boton" onclick={() => (rows = initial())}>{t.rules.reset}</button>
	</div>
</section>

<style>
	.paquete {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1rem;
		margin-top: 0.75rem;
	}

	.paquete .entrada-texto {
		display: block;
		margin-top: 0.25rem;
	}

	.origen {
		width: 11.5rem;
	}

	.puerto {
		width: 7rem;
	}

	.ejemplos,
	.resultado {
		margin-top: 1rem;
	}

	.reglas {
		display: grid;
		gap: 0.6rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.reglas li {
		display: grid;
		grid-template-columns: 2rem 1fr auto;
		align-items: center;
		gap: 0.4rem 0.75rem;
		padding: 0.6rem 0.8rem;
		border: 1px solid var(--linea);
		border-left-width: 6px;
		border-radius: var(--radio);
	}

	.reglas li.decide {
		border-color: var(--error);
		background: var(--broadcast-tinte);
	}

	.reglas li.decide.permite {
		border-color: var(--host);
		background: #f4fbf7;
	}

	.numero {
		font-size: 1.1rem;
		font-weight: 600;
	}

	.campos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.reglas .entrada-texto {
		height: 2.25rem;
		border-width: 1px;
		font-size: 0.95rem;
	}

	.reglas select.entrada-texto {
		font-family: var(--sans);
	}

	.mover .boton {
		padding: 0.25rem 0.6rem;
		font-size: 0.9rem;
	}

	.evaluacion {
		grid-column: 2 / -1;
		font-size: 0.9rem;
	}

	.defecto {
		border-style: dashed;
	}

	.defecto > div {
		grid-column: 2 / -1;
	}

	.acciones {
		margin-top: 1rem;
	}

	@media (max-width: 40rem) {
		.reglas li {
			grid-template-columns: 2rem 1fr;
		}

		.mover {
			grid-column: 2;
		}
	}
</style>
