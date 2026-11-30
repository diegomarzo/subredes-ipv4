<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import Stepper from '$lib/components/Stepper.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/ttl';
	import { send, traceroute } from '$lib/ttl';

	const SERVER = '203.0.113.80';
	const routerAddress = (n: number) => `10.0.${n}.1`;

	let routers = $state(4);
	let ttl = $state(3);
	let mode = $state<'ping' | 'traceroute'>('ping');
	let probe = $state(0);

	const t = $derived(messages[i18n.locale]);
	const probes = $derived(traceroute(routers));
	const startTtl = $derived(mode === 'ping' ? ttl : probe + 1);
	const trip = $derived(mode === 'ping' ? send(ttl, routers) : probes[probe]);

	$effect(() => {
		if (probe > routers) probe = routers;
	});
</script>

<ToolHeader id="ttl" />

<section class="seccion controles">
	<div class="botones" role="group" aria-label={t.modes.label}>
		<button type="button" class="boton" aria-pressed={mode === 'ping'} onclick={() => (mode = 'ping')}>
			{t.modes.ping}
		</button>
		<button
			type="button"
			class="boton"
			aria-pressed={mode === 'traceroute'}
			onclick={() => {
				mode = 'traceroute';
				probe = 0;
			}}>{t.modes.traceroute}</button
		>
		<Eli10Chip topic={mode} />
	</div>
	<label class="deslizador">
		<span class="rotulo-campo">{t.routers}: <b class="mono">{routers}</b></span>
		<input type="range" min="1" max="8" bind:value={routers} />
	</label>
	{#if mode === 'ping'}
		<label class="deslizador">
			<span class="rotulo-campo">{t.ttl}: <b class="mono">{ttl}</b> <Eli10Chip topic="ttl" /></span>
			<input type="range" min="1" max="12" bind:value={ttl} />
		</label>
	{/if}
</section>
<Eli10Note topic={mode} text={t.eli10[mode]} />
{#if mode === 'ping'}<Eli10Note topic="ttl" text={t.eli10.ttl} />{/if}

{#if mode === 'traceroute'}
	<section class="seccion">
		<p class="suave">{t.trace.intro}</p>
		<div class="paso">
			<Stepper bind:step={probe} total={routers + 1} />
			<b>{t.trace.probe(probe + 1)}</b>
		</div>
	</section>
{/if}

<section class="seccion panel desplazable">
	<ol class="cadena">
		<li class="extremo activo">
			<b>{t.pc}</b>
			<span class="mono ip">192.168.1.10</span>
			<span class="estado">{t.chain.sends(startTtl)}</span>
		</li>
		{#each { length: routers }, i (i)}
			{@const n = i + 1}
			{@const reached = trip.diedAt === null || n <= trip.diedAt}
			{@const dead = trip.diedAt === n}
			<li class:activo={reached} class:muere={dead}>
				<b>{t.router(n)}</b>
				<span class="mono ip">{routerAddress(n)}</span>
				<span class="estado">
					{#if dead}
						{t.chain.drops(startTtl - i)}
					{:else if reached}
						{t.chain.forwards(startTtl - i, trip.ttlAfter[i])}
					{:else}
						{t.chain.notReached}
					{/if}
				</span>
			</li>
		{/each}
		<li class="extremo" class:activo={trip.diedAt === null}>
			<b>{t.server}</b>
			<span class="mono ip">{SERVER}</span>
			<span class="estado">
				{trip.diedAt === null ? t.chain.receives(trip.ttlAfter.at(-1) ?? startTtl) : t.chain.notReached}
			</span>
		</li>
	</ol>
</section>

<section class="seccion">
	{#if trip.diedAt === null}
		<p class="llamada bien">{t.outcome.reached(routers, trip.ttlAfter.at(-1) ?? startTtl)}</p>
	{:else}
		<p class="llamada mal">
			{t.outcome.died(trip.diedAt, routerAddress(trip.diedAt))}
			<Eli10Chip topic="timeExceeded" />
		</p>
		<Eli10Note topic="timeExceeded" text={t.eli10.timeExceeded} />
	{/if}
</section>

{#if mode === 'traceroute'}
	<section class="seccion">
		<h2>{t.trace.heading}</h2>
		<div class="panel desplazable salida">
			<table class="tabla-datos">
				<thead>
					<tr><th>{t.trace.hop}</th><th>{t.trace.address}</th><th>{t.trace.who}</th><th>{t.trace.message}</th></tr>
				</thead>
				<tbody>
					{#each probes.slice(0, probe + 1) as result, i (i)}
						<tr class:actual={i === probe}>
							<td class="mono">{i + 1}</td>
							<td class="mono">{result.diedAt === null ? SERVER : routerAddress(result.diedAt)}</td>
							<td>{result.diedAt === null ? t.server : t.router(result.diedAt)}</td>
							<td>{result.diedAt === null ? 'Echo Reply' : 'Time Exceeded'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if probe === routers}<p class="llamada bien fin">{t.trace.done}</p>{/if}
	</section>
{/if}

<style>
	.controles {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 1rem 2.5rem;
	}

	.deslizador input {
		display: block;
		width: 15rem;
		max-width: 100%;
		margin-top: 0.4rem;
		accent-color: var(--tinta);
	}

	.paso {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1.5rem;
		margin-top: 0.75rem;
	}

	.cadena {
		display: flex;
		gap: 1.75rem;
		margin: 0;
		padding: 0.25rem 0;
		list-style: none;
	}

	.cadena li {
		position: relative;
		display: grid;
		flex: 1 0 8.5rem;
		align-content: start;
		gap: 0.15rem;
		padding: 0.6rem 0.7rem;
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		color: var(--tinta-suave);
	}

	/* El enlace con el nodo siguiente. */
	.cadena li:not(:last-child)::after {
		content: '';
		position: absolute;
		top: 1.5rem;
		left: calc(100% + 2px);
		width: 1.75rem;
		height: 3px;
		background: var(--linea);
	}

	.cadena li.activo {
		border-color: var(--red);
		background: var(--red-tinte);
		color: var(--tinta);
	}

	.cadena li.activo:not(.muere):not(:last-child)::after {
		background: var(--red);
	}

	.cadena li.extremo.activo {
		border-color: var(--host);
		background: var(--host-tinte);
	}

	.cadena li.muere {
		border-color: var(--broadcast);
		background: var(--broadcast-tinte);
	}

	.ip {
		font-size: 0.8rem;
	}

	.estado {
		margin-top: 0.3rem;
		font-size: 0.9rem;
		font-weight: 600;
	}

	.salida {
		margin-top: 0.75rem;
	}

	tr.actual td {
		background: var(--red-tinte);
		font-weight: 600;
	}

	.fin {
		margin-top: 1rem;
	}
</style>
