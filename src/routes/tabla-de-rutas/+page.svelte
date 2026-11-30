<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/routing';
	import { bits, formatIp, maskFromPrefix, parseIp } from '$lib/ipv4';
	import { lookup } from '$lib/routing';

	interface Row {
		id: number;
		network: string;
		prefix: number;
		out: string;
	}

	const DEFAULTS: Omit<Row, 'id'>[] = [
		{ network: '10.0.0.0', prefix: 8, out: 'Se0/0' },
		{ network: '10.20.0.0', prefix: 16, out: 'Fa0/1' },
		{ network: '10.20.30.0', prefix: 24, out: 'Fa1/0' },
		{ network: '192.168.1.64', prefix: 26, out: 'Fa0/0' },
		{ network: '0.0.0.0', prefix: 0, out: 'Se0/1 (Internet)' }
	];
	const examples = ['10.20.30.77', '10.20.99.1', '10.99.1.1', '192.168.1.70', '8.8.8.8'];

	let nextId = DEFAULTS.length;
	const initial = () => DEFAULTS.map((row, id) => ({ ...row, id }));

	let rows = $state<Row[]>(initial());
	let destinationText = $state('10.20.30.77');
	let destination = $state(parseIp('10.20.30.77')!);

	const t = $derived(messages[i18n.locale]);
	const destinationInvalid = $derived(parseIp(destinationText) === null);

	/** Cada fila con su red ya interpretada; las no válidas quedan fuera de la búsqueda. */
	const parsed = $derived(
		rows.map((row) => {
			const typed = parseIp(row.network);
			const prefix = Math.max(0, Math.min(32, Math.round(row.prefix) || 0));
			const network = typed === null ? null : (typed & maskFromPrefix(prefix)) >>> 0;
			return { row, prefix, network, normalised: typed !== null && network !== typed };
		})
	);
	const valid = $derived(parsed.filter((entry) => entry.network !== null));
	const result = $derived(
		lookup(
			valid.map((entry) => ({ network: entry.network!, prefix: entry.prefix })),
			destination
		)
	);
	const winner = $derived(result.best === null ? null : valid[result.best]);
	const evaluationOf = (id: number) => {
		const index = valid.findIndex((entry) => entry.row.id === id);
		return index < 0 ? null : result.evaluations[index];
	};
	const destinationBits = $derived(bits(destination));

	function typeDestination(text: string) {
		destinationText = text;
		const value = parseIp(text);
		if (value !== null) destination = value;
	}

	function setDestination(text: string) {
		destinationText = text;
		destination = parseIp(text)!;
	}

	let ready = $state(false);
	afterNavigate(() => {
		const fromUrl = page.url.searchParams.get('destino');
		if (fromUrl !== null && parseIp(fromUrl) !== null) setDestination(fromUrl);
		ready = true;
	});
	$effect(() => {
		const query = `?destino=${formatIp(destination)}&lang=${i18n.locale}`;
		if (ready) replaceState(query, {});
	});
</script>

{#snippet bitRow(value: number, prefix: number, compare: boolean)}
	<span class="bits mono">
		{#each bits(value) as bit, i (i)}
			<span
				class:fuera={i >= prefix}
				class:igual={compare && i < prefix && bit === destinationBits[i]}
				class:distinto={compare && i < prefix && bit !== destinationBits[i]}
				class:hueco={i % 8 === 0 && i > 0}>{bit}</span
			>
		{/each}
	</span>
{/snippet}

<ToolHeader id="routing" />

<section class="seccion destino">
	<div>
		<label class="rotulo-campo" for="destino">{t.destination}</label>
		<input
			id="destino"
			class="entrada-texto"
			type="text"
			inputmode="decimal"
			autocomplete="off"
			spellcheck="false"
			value={destinationText}
			aria-invalid={destinationInvalid}
			oninput={(e) => typeDestination(e.currentTarget.value)}
			onblur={() => (destinationText = formatIp(destination))}
		/>
	</div>
	<div class="botones">
		<span class="suave">{t.examples}</span>
		{#each examples as example (example)}
			<button
				type="button"
				class="boton mono"
				aria-pressed={formatIp(destination) === example}
				onclick={() => setDestination(example)}>{example}</button
			>
		{/each}
	</div>
</section>
{#if destinationInvalid}<p class="texto-error">{t.destinationError}</p>{/if}

<section class="seccion">
	{#if winner === null}
		<p class="llamada mal">{t.verdict.none} <Eli10Chip topic="unreachable" /></p>
		<Eli10Note topic="unreachable" text={t.eli10.unreachable} />
	{:else if winner.prefix === 0}
		<p class="llamada aviso">{t.verdict.default(winner.row.out)} <Eli10Chip topic="default" /></p>
		<Eli10Note topic="default" text={t.eli10.default} />
	{:else}
		<p class="llamada bien">
			{t.verdict.chosen(winner.row.out, `${formatIp(winner.network!)}/${winner.prefix}`, winner.prefix)}
			<Eli10Chip topic="longest" />
		</p>
		<Eli10Note topic="longest" text={t.eli10.longest} />
	{/if}
</section>

<section class="seccion panel">
	<h2>{t.table.heading} <Eli10Chip topic="table" /> <Eli10Chip topic="match" /></h2>
	<Eli10Note topic="table" text={t.eli10.table} />
	<Eli10Note topic="match" text={t.eli10.match} />
	<p class="suave">{t.table.intro}</p>

	<div class="referencia">
		<span class="nombre">{t.table.destinationBits} <span class="mono">{formatIp(destination)}</span></span>
		{@render bitRow(destination, 32, false)}
	</div>

	{#if rows.length === 0}<p class="suave">{t.table.empty}</p>{/if}

	<ul class="rutas">
		{#each parsed as entry (entry.row.id)}
			{@const evaluation = evaluationOf(entry.row.id)}
			{@const isWinner = winner?.row.id === entry.row.id}
			<li class:elegida={isWinner} class:falla={evaluation !== null && !evaluation.matches}>
				<div class="edicion">
					<label>
						<span class="visually-hidden">{t.table.network}</span>
						<input
							class="entrada-texto red"
							type="text"
							autocomplete="off"
							spellcheck="false"
							aria-invalid={entry.network === null}
							bind:value={entry.row.network}
						/>
					</label>
					<span class="mono barra" aria-hidden="true">/</span>
					<label>
						<span class="visually-hidden">{t.table.prefix}</span>
						<input class="entrada-texto prefijo" type="number" min="0" max="32" bind:value={entry.row.prefix} />
					</label>
					<label class="salida">
						<span class="visually-hidden">{t.table.out}</span>
						<input class="entrada-texto" type="text" autocomplete="off" bind:value={entry.row.out} />
					</label>
					<button
						type="button"
						class="boton"
						aria-label={t.table.removeLabel(`${entry.row.network}/${entry.prefix}`)}
						onclick={() => (rows = rows.filter((row) => row.id !== entry.row.id))}>{t.table.remove}</button
					>
				</div>
				{#if entry.network === null}
					<p class="texto-error">{t.table.invalid}</p>
				{:else if evaluation}
					{#if entry.normalised}<p class="suave">{t.table.normalised(formatIp(entry.network))}</p>{/if}
					<div class="comparacion">
						{@render bitRow(entry.network, entry.prefix, true)}
						<span class="resultado">
							{evaluation.matches ? t.table.matches(entry.prefix) : t.table.fails(evaluation.mismatchAt! + 1)}
							{#if isWinner}<b class="ganadora">{t.table.winner}</b>{/if}
						</span>
					</div>
				{/if}
			</li>
		{/each}
	</ul>

	<div class="botones acciones">
		<button
			type="button"
			class="boton"
			onclick={() => (rows = [...rows, { id: nextId++, network: '172.16.0.0', prefix: 16, out: 'Fa1/1' }])}
			>{t.table.add}</button
		>
		<button type="button" class="boton" onclick={() => (rows = initial())}>{t.table.reset}</button>
	</div>
</section>

<style>
	.destino {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 1rem 2rem;
	}

	.destino input {
		display: block;
		width: 13rem;
		margin-top: 0.25rem;
		font-size: 1.35rem;
	}

	.referencia {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 1.25rem;
		margin-top: 1.25rem;
		padding: 0.6rem 0.85rem;
		border-radius: var(--radio);
		background: var(--fondo);
	}

	.nombre {
		font-weight: 600;
	}

	.bits {
		font-size: clamp(0.72rem, 2.3vw, 1rem);
		letter-spacing: 0.04em;
		white-space: nowrap;
	}

	.bits span.hueco {
		margin-left: 0.5em;
	}

	.bits span.fuera {
		color: var(--linea);
	}

	.bits span.igual {
		background: var(--host-tinte);
		color: var(--host);
		font-weight: 600;
	}

	.bits span.distinto {
		background: var(--broadcast-tinte);
		color: var(--error);
		font-weight: 600;
	}

	.rutas {
		display: grid;
		gap: 0.6rem;
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
	}

	.rutas li {
		padding: 0.7rem 0.85rem;
		border: 1px solid var(--linea);
		border-left-width: 6px;
		border-radius: var(--radio);
	}

	.rutas li.elegida {
		border-color: var(--host);
		background: #f4fbf7;
	}

	.rutas li.falla {
		border-left-color: var(--linea);
	}

	.edicion {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}

	.edicion .entrada-texto {
		height: 2.25rem;
		border-width: 1px;
		font-size: 1rem;
	}

	.edicion .red {
		width: 9.5rem;
	}

	.edicion .prefijo {
		width: 4rem;
	}

	.salida {
		flex: 1;
		min-width: 8rem;
	}

	.salida input {
		width: 100%;
		font-family: var(--sans);
	}

	.barra {
		color: var(--tinta-suave);
	}

	.comparacion {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 1.25rem;
		margin-top: 0.5rem;
	}

	.resultado {
		font-size: 0.95rem;
	}

	.ganadora {
		margin-left: 0.5rem;
		padding: 0.05rem 0.5rem;
		border-radius: 999px;
		background: var(--host);
		color: #fff;
		font-size: 0.8rem;
	}

	.acciones {
		margin-top: 1rem;
	}
</style>
