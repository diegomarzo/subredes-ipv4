<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/switchCam';
	import { BROADCAST, forward, type CamTable, type Forwarding } from '$lib/switchCam';

	const hosts = [
		{ name: 'A', port: 1, mac: '00:1A:2B:00:00:0A' },
		{ name: 'B', port: 2, mac: '00:1A:2B:00:00:0B' },
		{ name: 'C', port: 3, mac: '00:1A:2B:00:00:0C' },
		{ name: 'D', port: 4, mac: '00:1A:2B:00:00:0D' }
	];
	const PORTS = hosts.map((host) => host.port);
	const byName = (name: string) => hosts.find((host) => host.name === name)!;
	const byMac = (mac: string) => hosts.find((host) => host.mac === mac);
	const byPort = (port: number) => hosts.find((host) => host.port === port)!;

	interface Sent {
		source: string;
		destination: string;
		result: Forwarding;
	}

	let source = $state('A');
	let destination = $state('B');
	let table = $state<CamTable>({});
	let last = $state<Sent | null>(null);
	let log = $state<Sent[]>([]);

	const t = $derived(messages[i18n.locale]);
	const destinationMac = $derived(destination === 'all' ? BROADCAST : byName(destination).mac);
	const outPorts = $derived(last?.result.outPorts ?? []);
	const inPort = $derived(last ? byName(last.source).port : null);

	function list(items: string[]): string {
		if (items.length <= 1) return items.join('');
		return `${items.slice(0, -1).join(', ')} ${t.result.and} ${items.at(-1)}`;
	}

	function send() {
		const from = byName(source);
		const result = forward(table, PORTS, from.port, from.mac, destinationMac);
		table = result.table;
		last = { source, destination, result };
		log = [last, ...log].slice(0, 8);
	}

	function clear() {
		table = {};
		last = null;
		log = [];
	}

	$effect(() => {
		if (destination === source) destination = hosts.find((host) => host.name !== source)!.name;
	});

	const portX = (port: number) => 200 + (port - 1) * 80;
	const hostX = (port: number) => 80 + (port - 1) * 160;
	const label = (name: string) => (name === 'all' ? t.everyone : t.pc(name));
	const discarding = $derived(
		last && last.result.reason !== 'known'
			? last.result.outPorts
					.map((port) => byPort(port).name)
					.filter((name) => name !== last!.destination)
					.map((name) => t.pc(name))
			: []
	);
</script>

<ToolHeader id="switchCam" />

<section class="seccion controles">
	<div>
		<label class="rotulo-campo" for="origen">{t.source}</label>
		<select id="origen" class="entrada-texto" bind:value={source}>
			{#each hosts as host (host.name)}<option value={host.name}>{t.pc(host.name)}</option>{/each}
		</select>
	</div>
	<div>
		<label class="rotulo-campo" for="destino">{t.destination} <Eli10Chip topic="broadcast" /></label>
		<select id="destino" class="entrada-texto" bind:value={destination}>
			{#each hosts.filter((host) => host.name !== source) as host (host.name)}
				<option value={host.name}>{t.pc(host.name)}</option>
			{/each}
			<option value="all">{t.everyone}</option>
		</select>
	</div>
	<button type="button" class="boton principal" onclick={send}>{t.send}</button>
	<button type="button" class="boton" onclick={clear}>{t.clear}</button>
</section>
<Eli10Note topic="broadcast" text={t.eli10.broadcast} />
<p class="suave pista">{t.tryThis}</p>

<section class="seccion panel">
	<svg class="diagrama" viewBox="0 0 640 250" role="img" aria-label={t.diagramLabel}>
		{#each hosts as host (host.name)}
			{@const isIn = inPort === host.port}
			{@const isOut = outPorts.includes(host.port)}
			<line
				class="cable"
				class:entra={isIn}
				class:sale={isOut}
				x1={portX(host.port)}
				y1="84"
				x2={hostX(host.port)}
				y2="168"
			/>
		{/each}
		<rect class="switch" x="150" y="24" width="340" height="60" rx="6" />
		<text x="320" y="50" text-anchor="middle" font-weight="650" font-size="16">Switch</text>
		{#each hosts as host (host.name)}
			{@const isIn = inPort === host.port}
			{@const isOut = outPorts.includes(host.port)}
			<rect
				class="puerto"
				class:entra={isIn}
				class:sale={isOut}
				x={portX(host.port) - 16}
				y="62"
				width="32"
				height="22"
				rx="3"
			/>
			<text class="num" x={portX(host.port)} y="78" text-anchor="middle" font-size="13">
				{host.port}
			</text>
			<rect
				class="pc"
				class:entra={isIn}
				class:sale={isOut}
				x={hostX(host.port) - 66}
				y="168"
				width="132"
				height="58"
				rx="6"
			/>
			<text x={hostX(host.port)} y="192" text-anchor="middle" font-weight="650" font-size="15">
				{t.pc(host.name)}
			</text>
			<text class="mac" x={hostX(host.port)} y="212" text-anchor="middle" font-size="10.5">
				{host.mac}
			</text>
		{/each}
	</svg>

	<div class="trama">
		<span class="titulo">{t.frame.heading} <Eli10Chip topic="mac" /></span>
		<span class="campo-trama destino">
			<small>{t.frame.destination}</small><b class="mono">{destinationMac}</b>
		</span>
		<span class="campo-trama origen">
			<small>{t.frame.source}</small><b class="mono">{byName(source).mac}</b>
		</span>
	</div>
	<Eli10Note topic="mac" text={t.eli10.mac} />
</section>

<div class="dos">
	<section class="seccion">
		<h2>{t.result.heading} <Eli10Chip topic="learn" /> <Eli10Chip topic="flood" /></h2>
		<Eli10Note topic="learn" text={t.eli10.learn} />
		<Eli10Note topic="flood" text={t.eli10.flood} />
		{#if !last}
			<p class="llamada">{t.result.idle}</p>
		{:else}
			{@const from = byName(last.source)}
			<ol class="pasos-switch">
				<li>
					{last.result.learned
						? t.result.learned(t.pc(from.name), from.port)
						: t.result.alreadyKnown(t.pc(from.name), from.port)}
				</li>
				<li>
					{t.result.reasons[last.result.reason](label(last.destination), last.result.outPorts.join(', '))}
				</li>
				{#if discarding.length > 0 && last.destination !== 'all'}
					<li>{t.result.discards(list(discarding))}</li>
				{/if}
			</ol>
		{/if}

		{#if log.length > 0}
			<h3>{t.log.heading}</h3>
			<ul class="historial">
				{#each log as entry, i (log.length - i)}
					<li>
						{t.pc(entry.source)} → {label(entry.destination)}:
						<b>{entry.result.reason === 'known' ? t.log.direct : t.log.flooded}</b>
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section class="seccion">
		<h2>{t.table.heading} <Eli10Chip topic="cam" /></h2>
		<Eli10Note topic="cam" text={t.eli10.cam} />
		{#if Object.keys(table).length === 0}
			<p class="suave">{t.table.empty}</p>
		{:else}
			<div class="panel desplazable">
				<table class="tabla-datos">
					<thead>
						<tr><th>{t.table.mac}</th><th>{t.table.port}</th><th>{t.table.device}</th></tr>
					</thead>
					<tbody>
						{#each Object.entries(table) as [mac, port] (mac)}
							<tr class:nueva={last?.result.learned && byName(last.source).mac === mac}>
								<td class="mono">{mac}</td>
								<td class="mono">{port}</td>
								<td>
									{t.pc(byMac(mac)?.name ?? '?')}
									{#if last?.result.learned && byName(last.source).mac === mac}
										<span class="etiqueta-nueva">{t.table.new}</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>
</div>

<style>
	.controles {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.75rem 1rem;
	}

	.controles select {
		display: block;
		margin-top: 0.25rem;
		font-family: var(--sans);
	}

	.controles .boton {
		height: 2.75rem;
	}

	.pista {
		margin-top: 0.75rem;
	}

	.cable {
		stroke: var(--linea);
		stroke-width: 3;
	}

	.cable.entra {
		stroke: var(--red);
		stroke-width: 5;
	}

	.cable.sale {
		stroke: var(--subred);
		stroke-width: 5;
	}

	.switch {
		fill: var(--tinta);
	}

	.switch + text {
		fill: #fff;
	}

	.puerto {
		fill: var(--superficie);
		stroke: var(--tinta);
	}

	.pc {
		fill: var(--fondo);
		stroke: var(--linea);
		stroke-width: 2;
	}

	.puerto.entra,
	.pc.entra {
		fill: var(--red-tinte);
		stroke: var(--red);
	}

	.puerto.sale,
	.pc.sale {
		fill: var(--subred-tinte);
		stroke: var(--subred);
	}

	.num,
	.mac {
		font-family: var(--mono);
	}

	.trama {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 0.25rem;
		margin-top: 1rem;
	}

	.titulo {
		align-self: center;
		margin-right: 0.75rem;
		font-weight: 650;
	}

	.campo-trama {
		display: grid;
		padding: 0.4rem 0.8rem;
		background: var(--subred-tinte);
	}

	.campo-trama.origen {
		background: var(--red-tinte);
	}

	.campo-trama small {
		color: var(--tinta-suave);
	}

	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 0 2.5rem;
	}

	.dos h2 {
		margin-bottom: 0.75rem;
	}

	.pasos-switch {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding-left: 1.4rem;
		max-width: 65ch;
	}

	h3 {
		margin-top: 1.5rem;
		font-size: 1rem;
		font-weight: 650;
	}

	.historial {
		margin: 0.4rem 0 0;
		padding-left: 1.2rem;
		color: var(--tinta-suave);
	}

	tr.nueva td {
		background: var(--red-tinte);
	}

	.etiqueta-nueva {
		margin-left: 0.4rem;
		padding: 0 0.4rem;
		border-radius: 999px;
		background: var(--red);
		color: #fff;
		font-size: 0.75rem;
	}
</style>
