<script lang="ts">
	import { CAPACITY_PER_INSTANCE, desired, distribute, status } from '$lib/availability';
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/availability';

	const ZONES = ['a', 'b', 'c'];
	const MIN = 2;
	const MAX = 8;
	const MAX_PER_ZONE = 6;

	/** Reparto manual, usado mientras el escalado automático está desactivado. */
	let manual = $state([2, 0, 0]);
	let healthy = $state([true, true, true]);
	let load = $state(300);
	let auto = $state(false);

	const t = $derived(messages[i18n.locale]);
	const perZone = $derived(auto ? distribute(desired(load, MIN, MAX), healthy) : manual);
	const current = $derived(status(perZone, healthy, load));
	const number = $derived(new Intl.NumberFormat(i18n.locale === 'es' ? 'es-ES' : 'en-GB'));
</script>

<ToolHeader id="availability" />

<section class="seccion controles">
	<label class="carga">
		<span class="rotulo-campo">{t.load}: <b class="mono">{number.format(load)}</b> {t.loadUnit}</span>
		<input type="range" min="100" max="1800" step="100" bind:value={load} />
	</label>
	<label class="auto">
		<input type="checkbox" bind:checked={auto} />
		<span>{t.autoScaling} <Eli10Chip topic="elasticity" /></span>
	</label>
</section>
<p class="suave pista">{auto ? t.autoHint : t.manualHint} {t.perInstance(CAPACITY_PER_INSTANCE)}</p>
<Eli10Note topic="elasticity" text={t.eli10.elasticity} />

<section class="seccion region">
	<h2>{t.region} eu-south-2 <Eli10Chip topic="region" /> <Eli10Chip topic="zones" /></h2>
	<Eli10Note topic="region" text={t.eli10.region} />
	<Eli10Note topic="zones" text={t.eli10.zones} />
	<div class="zonas">
		{#each ZONES as zone, i (zone)}
			<div class="zona" class:caida={!healthy[i]}>
				<h3>{t.zone(zone)}</h3>
				<p class="cuenta">{healthy[i] ? t.instances(perZone[i]) : t.failed}</p>
				<div class="instancias" aria-hidden="true">
					{#each { length: auto ? perZone[i] : manual[i] }, n (n)}<i></i>{/each}
				</div>
				<div class="botones">
					{#if !auto}
						<button type="button" class="boton" aria-label={t.addLabel(zone)} disabled={manual[i] >= MAX_PER_ZONE} onclick={() => manual[i]++}>{t.add}</button>
						<button type="button" class="boton" aria-label={t.removeLabel(zone)} disabled={manual[i] === 0} onclick={() => manual[i]--}>{t.remove}</button>
					{/if}
					<button type="button" class="boton" aria-pressed={!healthy[i]} onclick={() => (healthy[i] = !healthy[i])}>
						{healthy[i] ? t.fail : t.recover}
					</button>
				</div>
			</div>
		{/each}
	</div>
</section>

<section class="seccion">
	<dl>
		<div><dt>{t.summary.running}</dt><dd class="mono">{current.running}</dd></div>
		<div><dt>{t.summary.capacity}</dt><dd class="mono">{number.format(current.capacity)}</dd></div>
		<div><dt>{t.summary.load}</dt><dd class="mono">{number.format(load)}</dd></div>
	</dl>
	<p class="llamada estado {current.state === 'ok' ? 'bien' : current.state === 'down' ? 'mal' : 'aviso'}" aria-live="polite">
		{t.states[current.state]} <Eli10Chip topic="failure" />
	</p>
	<Eli10Note topic="failure" text={t.eli10.failure} />
	{#if current.running > 0}
		<p class="llamada estado {current.singleZone ? 'aviso' : 'bien'}">{current.singleZone ? t.singleZone : t.spread}</p>
	{/if}
</section>

<style>
	.controles {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 1rem 2.5rem;
	}

	.carga input {
		display: block;
		width: 18rem;
		max-width: 100%;
		margin-top: 0.4rem;
		accent-color: var(--tinta);
	}

	.auto {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		font-weight: 600;
	}

	.pista {
		margin-top: 0.75rem;
	}

	.region {
		padding: 1rem;
		border: 3px solid var(--nube);
		border-radius: var(--radio);
		background: var(--nube-tinte);
	}

	.zonas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 0.75rem;
		margin-top: 0.75rem;
	}

	.zona {
		display: grid;
		align-content: start;
		gap: 0.5rem;
		padding: 0.85rem;
		border: 2px solid var(--host);
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.zona h3 {
		font-size: 1rem;
		font-weight: 650;
	}

	.cuenta {
		font-weight: 600;
	}

	.instancias {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		min-height: 2.2rem;
	}

	.instancias i {
		width: 1.8rem;
		height: 2.2rem;
		border-radius: 3px;
		background: var(--host);
	}

	.zona.caida {
		border-color: var(--error);
		border-style: dashed;
		background: var(--broadcast-tinte);
	}

	.zona.caida .instancias i {
		background: var(--linea);
	}

	.zona .boton {
		padding: 0.3rem 0.65rem;
		font-size: 0.9rem;
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 2.5rem;
		margin: 0;
	}

	dt {
		font-size: 0.875rem;
		font-weight: 600;
	}

	dd {
		margin: 0;
		font-size: 1.6rem;
		font-weight: 600;
	}

	.estado {
		margin-top: 0.9rem;
	}
</style>
