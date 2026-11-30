<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/nat';
	import { translateOut, type Entry } from '$lib/nat';

	const PUBLIC_IP = '203.0.113.5';
	const ROUTER_PRIVATE = '192.168.1.1';
	const SERVER = { ip: '198.51.100.10', port: 443 };

	const devices = [
		{ id: 'laptop', ip: '192.168.1.20', port: 51000 },
		{ id: 'phone', ip: '192.168.1.21', port: 51000 },
		{ id: 'console', ip: '192.168.1.22', port: 49500 }
	] as const;
	type DeviceId = (typeof devices)[number]['id'];

	let current = $state<DeviceId>('laptop');
	/** Conversaciones que ya han pasado por el router, en orden. */
	let earlier = $state<Entry[]>([]);
	let step = $state(0);

	const t = $derived(messages[i18n.locale]);
	const device = $derived(devices.find((d) => d.id === current)!);
	const outbound = $derived(translateOut(earlier, { ip: device.ip, port: device.port }));
	// La entrada aparece en la tabla cuando el router traduce (paso 2).
	const table = $derived(step >= 1 ? outbound.table : earlier);
	const publicPort = $derived(outbound.entry.publicPort);
	const nameOf = (ip: string) => t.devices[devices.find((d) => d.ip === ip)!.id];

	const packet = $derived(
		[
			{ zone: 'lan', source: `${device.ip}:${device.port}`, destination: `${SERVER.ip}:${SERVER.port}`, changed: null },
			{ zone: 'internet', source: `${PUBLIC_IP}:${publicPort}`, destination: `${SERVER.ip}:${SERVER.port}`, changed: 'source' },
			{ zone: 'internet', source: `${SERVER.ip}:${SERVER.port}`, destination: `${PUBLIC_IP}:${publicPort}`, changed: null },
			{ zone: 'lan', source: `${SERVER.ip}:${SERVER.port}`, destination: `${device.ip}:${device.port}`, changed: 'destination' }
		][step] as { zone: 'lan' | 'internet'; source: string; destination: string; changed: 'source' | 'destination' | null }
	);

	function choose(id: DeviceId) {
		// La conversación anterior queda anotada si llegó a pasar por el router.
		if (step >= 1) earlier = outbound.table;
		current = id;
		step = 0;
	}

	function clear() {
		earlier = [];
		step = 0;
	}

	const sharesPort = $derived(
		table.some((a) => table.some((b) => a !== b && a.inside.port === b.inside.port))
	);
</script>

<ToolHeader id="nat" />

<section class="seccion">
	<p class="rotulo-campo">{t.choose} <Eli10Chip topic="privatePublic" /></p>
	<div class="botones elegir">
		{#each devices as d (d.id)}
			<button type="button" class="boton" aria-pressed={current === d.id} onclick={() => choose(d.id)}>
				{t.devices[d.id]} <span class="mono">{d.ip}</span>
			</button>
		{/each}
	</div>
	<Eli10Note topic="privatePublic" text={t.eli10.privatePublic} />
</section>

<section class="seccion">
	<Stepper bind:step total={4} />
	<div class="llamada explicacion" aria-live="polite">
		<b>{t.steps[step].name} <Eli10Chip topic={step < 2 ? 'nat' : 'back'} /></b>
		<p>{t.steps[step].text(t.devices[current])}</p>
	</div>
	{#if step < 2}
		<Eli10Note topic="nat" text={t.eli10.nat} />
	{:else}
		<Eli10Note topic="back" text={t.eli10.back} />
	{/if}
</section>

<section class="seccion zonas">
	<div class="zona lan" class:activa={packet.zone === 'lan'}>
		<h2>{t.zones.lan}</h2>
		<ul>
			{#each devices as d (d.id)}
				<li class:actual={d.id === current}>{t.devices[d.id]} <span class="mono">{d.ip}</span></li>
			{/each}
		</ul>
	</div>
	<div class="zona router" class:activa={step === 1 || step === 3}>
		<h2>{t.zones.router}</h2>
		<p>{t.zones.privateSide} <span class="mono">{ROUTER_PRIVATE}</span></p>
		<p>{t.zones.publicSide} <span class="mono">{PUBLIC_IP}</span></p>
	</div>
	<div class="zona internet" class:activa={packet.zone === 'internet'}>
		<h2>{t.zones.internet}</h2>
		<p>{t.zones.server} <span class="mono">{SERVER.ip}</span></p>
	</div>
</section>

<section class="seccion panel paquete">
	<h2>{t.packet.heading}</h2>
	<p class="suave">{t.packet.where[packet.zone]}</p>
	<div class="campos">
		{#each ['source', 'destination'] as const as field (field)}
			<div class="campo-paquete" class:cambiado={packet.changed === field}>
				<small>{t.packet[field]}</small>
				<b class="mono">{packet[field]}</b>
				{#if packet.changed === field}<span class="marca">{t.packet.changed}</span>{/if}
			</div>
		{/each}
	</div>
</section>

<section class="seccion">
	<h2>{t.table.heading} <Eli10Chip topic="table" /></h2>
	<Eli10Note topic="table" text={t.eli10.table} />
	{#if table.length === 0}
		<p class="suave vacia">{t.table.empty}</p>
	{:else}
		<div class="panel desplazable tabla">
			<table class="tabla-datos">
				<thead>
					<tr><th>{t.table.device}</th><th>{t.table.inside}</th><th>{t.table.outside}</th></tr>
				</thead>
				<tbody>
					{#each table as entry (entry.publicPort)}
						<tr class:actual={entry.publicPort === publicPort && step >= 1}>
							<td>{nameOf(entry.inside.ip)}</td>
							<td class="mono">{entry.inside.ip}:{entry.inside.port}</td>
							<td class="mono">{PUBLIC_IP}:{entry.publicPort}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if sharesPort}<p class="llamada aviso extra">{t.table.samePort}</p>{/if}
	{/if}
	<div class="botones pie">
		<button type="button" class="boton" onclick={clear}>{t.clear}</button>
	</div>
	<p class="suave nota-puertos">{t.portsNote}</p>
</section>

<style>
	.elegir {
		margin-top: 0.4rem;
	}

	.elegir .mono {
		font-size: 0.85rem;
		opacity: 0.8;
	}

	.explicacion {
		margin-top: 1rem;
		min-height: 6.5rem;
	}

	.explicacion p {
		margin-top: 0.25rem;
	}

	.zonas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 0.6rem;
	}

	.zona {
		padding: 0.9rem 1rem;
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.zona h2 {
		margin-bottom: 0.4rem;
		font-size: 1.05rem;
		font-weight: 650;
	}

	.zona ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.zona li.actual {
		font-weight: 650;
	}

	.zona .mono {
		font-size: 0.9rem;
	}

	.zona.lan.activa {
		border-color: var(--host);
		background: var(--host-tinte);
	}

	.zona.router.activa {
		border-color: var(--subred);
		background: var(--subred-tinte);
	}

	.zona.internet.activa {
		border-color: var(--red);
		background: var(--red-tinte);
	}

	.campos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.5rem;
		margin-top: 0.75rem;
	}

	.campo-paquete {
		display: grid;
		gap: 0.1rem;
		padding: 0.6rem 0.85rem;
		border-radius: var(--radio);
		background: var(--fondo);
	}

	.campo-paquete b {
		font-size: 1.15rem;
	}

	.campo-paquete.cambiado {
		background: var(--subred-tinte);
		box-shadow: inset 0 0 0 2px var(--subred);
	}

	.marca {
		color: var(--subred);
		font-size: 0.85rem;
		font-weight: 600;
	}

	.tabla,
	.vacia {
		margin-top: 0.75rem;
	}

	tr.actual td {
		background: var(--subred-tinte);
		font-weight: 600;
	}

	.extra,
	.pie {
		margin-top: 1rem;
	}

	.nota-puertos {
		margin-top: 1rem;
		font-size: 0.9rem;
	}
</style>
