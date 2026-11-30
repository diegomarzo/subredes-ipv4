<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/ports';

	const PC = '192.168.1.10';
	const SERVER = '203.0.113.80';
	/** Primer puerto del rango que el sistema usa para las conexiones que inicia. */
	const FIRST_EPHEMERAL = 49152;
	const MAX_CONNECTIONS = 8;

	const actions = [
		{ id: 'https', app: 'browser', port: 443 },
		{ id: 'http', app: 'browser', port: 80 },
		{ id: 'smtp', app: 'mail', port: 25 },
		{ id: 'imap', app: 'mail', port: 143 },
		{ id: 'ssh', app: 'terminal', port: 22 }
	] as const;
	type App = (typeof actions)[number]['app'];

	interface Connection {
		app: App;
		clientPort: number;
		serverPort: number;
	}

	let connections = $state<Connection[]>([]);
	let nextPort = $state(FIRST_EPHEMERAL);
	let replyTo = $state<number | null>(null);

	const t = $derived(messages[i18n.locale]);
	const selected = $derived(connections.find((connection) => connection.clientPort === replyTo) ?? null);
	const repeatedApp = $derived(
		connections.some((a) => connections.some((b) => a !== b && a.app === b.app))
	);

	function open(action: (typeof actions)[number]) {
		if (connections.length >= MAX_CONNECTIONS) return;
		connections = [...connections, { app: action.app, clientPort: nextPort, serverPort: action.port }];
		nextPort += 1;
	}

	function closeAll() {
		connections = [];
		replyTo = null;
	}
</script>

<ToolHeader id="ports" />

<section class="seccion">
	<p class="rotulo-campo">{t.open} <Eli10Chip topic="ephemeral" /></p>
	<div class="botones abrir">
		{#each actions as action (action.id)}
			<button type="button" class="boton" disabled={connections.length >= MAX_CONNECTIONS} onclick={() => open(action)}>
				<b>{t.apps[action.app]}</b>: {t.actions[action.id]}
			</button>
		{/each}
	</div>
	<Eli10Note topic="ephemeral" text={t.eli10.ephemeral} />
</section>

<section class="seccion">
	<h2>{t.connections.heading} <Eli10Chip topic="socket" /></h2>
	<Eli10Note topic="socket" text={t.eli10.socket} />
	{#if connections.length === 0}
		<p class="suave vacio">{t.connections.empty}</p>
	{:else}
		<div class="panel desplazable tabla">
			<table class="tabla-datos">
				<thead>
					<tr>
						<th>{t.connections.app}</th>
						<th>{t.connections.clientSocket}</th>
						<th>{t.connections.serverSocket}</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each connections as connection (connection.clientPort)}
						<tr class:actual={replyTo === connection.clientPort}>
							<td>{t.apps[connection.app]}</td>
							<td class="mono">{PC}:<b>{connection.clientPort}</b></td>
							<td class="mono">{SERVER}:<b>{connection.serverPort}</b></td>
							<td>
								<button type="button" class="boton" onclick={() => (replyTo = connection.clientPort)}>
									{t.connections.reply}
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if repeatedApp}<p class="llamada aviso nota">{t.sameApp}</p>{/if}
		<div class="botones pie">
			<button type="button" class="boton" onclick={closeAll}>{t.connections.close}</button>
		</div>
	{/if}
</section>

<section class="seccion">
	<h2>{t.reply.heading} <Eli10Chip topic="multiplexing" /></h2>
	<Eli10Note topic="multiplexing" text={t.eli10.multiplexing} />
	{#if selected}
		<p class="llamada bien nota" aria-live="polite">
			{t.reply.text(
				`${SERVER}:${selected.serverPort}`,
				`${PC}:${selected.clientPort}`,
				selected.clientPort,
				t.apps[selected.app]
			)}
		</p>
	{:else}
		<p class="llamada nota">{t.reply.idle}</p>
	{/if}
	<div class="apps">
		{#each ['browser', 'mail', 'terminal'] as const as app (app)}
			<div class="app" class:recibe={selected?.app === app}>
				<b>{t.apps[app]}</b>
				<span class="mono">
					{connections.filter((c) => c.app === app).map((c) => c.clientPort).join(', ') || '—'}
				</span>
			</div>
		{/each}
	</div>
</section>

<section class="seccion">
	<h2>{t.services.heading} <Eli10Chip topic="port" /></h2>
	<Eli10Note topic="port" text={t.eli10.port} />
	<div class="panel desplazable tabla">
		<table class="tabla-datos">
			<thead><tr><th>{t.services.port}</th><th>{t.services.service}</th><th>{t.services.connections}</th></tr></thead>
			<tbody>
				{#each [80, 443, 22, 25, 143] as port (port)}
					<tr class:actual={selected?.serverPort === port}>
						<td class="mono">{port}</td>
						<td>{t.services.names[port]}</td>
						<td class="mono">{connections.filter((c) => c.serverPort === port).length}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="suave nota-puertos">{t.portsNote}</p>
</section>

<style>
	.abrir {
		margin-top: 0.4rem;
	}

	.vacio,
	.tabla,
	.nota {
		margin-top: 0.75rem;
	}

	.pie {
		margin-top: 0.75rem;
	}

	tr.actual td {
		background: var(--host-tinte);
	}

	td .boton {
		padding: 0.25rem 0.6rem;
		font-size: 0.9rem;
		white-space: nowrap;
	}

	.apps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		gap: 0.6rem;
		margin-top: 0.75rem;
	}

	.app {
		display: grid;
		gap: 0.2rem;
		padding: 0.8rem 1rem;
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.app .mono {
		color: var(--tinta-suave);
		font-size: 0.9rem;
	}

	.app.recibe {
		border-color: var(--host);
		background: var(--host-tinte);
	}

	.nota-puertos {
		margin-top: 0.75rem;
		font-size: 0.9rem;
	}
</style>
