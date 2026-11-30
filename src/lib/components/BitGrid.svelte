<script lang="ts">
	import { i18n } from '$lib/i18n/index.svelte';
	import { bits, maskFromPrefix, octets } from '$lib/ipv4';
	import Eli10Chip from './Eli10Chip.svelte';
	import Eli10Note from './Eli10Note.svelte';

	interface Props {
		ip: number;
		prefix: number;
		borrowed: number;
		maxBorrowed: number;
		onToggleBit: (index: number) => void;
		onPrefix: (prefix: number) => void;
		onBorrowed: (borrowed: number) => void;
	}

	let { ip, prefix, borrowed, maxBorrowed, onToggleBit, onPrefix, onBorrowed }: Props = $props();

	const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
	const OCTETS = [0, 1, 2, 3];

	const t = $derived(i18n.t.subnets.grid);
	const notes = $derived(i18n.t.eli10.topics);
	const effective = $derived(prefix + borrowed);
	const mask = $derived(maskFromPrefix(effective));
	const network = $derived((ip & mask) >>> 0);

	let track: HTMLDivElement;
	let dragging = $state<'red' | 'subred' | null>(null);

	function zone(index: number): 'red' | 'subred' | 'host' {
		if (index < prefix) return 'red';
		if (index < effective) return 'subred';
		return 'host';
	}

	/** Coloca una frontera tras `n` bits; en los cambios de octeto queda centrada en el hueco. */
	function position(n: number): string {
		const gaps = n > 0 && n < 32 && n % 8 === 0 ? n / 8 - 0.5 : Math.min(Math.floor(n / 8), 3);
		return `--n:${n};--gaps:${gaps}`;
	}

	function boundaryAt(clientX: number): number {
		let count = 0;
		for (const cell of track.querySelectorAll('[data-bit]')) {
			const rect = cell.getBoundingClientRect();
			if (rect.left + rect.width / 2 < clientX) count++;
		}
		return count;
	}

	function clamp(value: number, min: number, max: number): number {
		return Math.max(min, Math.min(max, value));
	}

	function move(which: 'red' | 'subred', boundary: number) {
		if (which === 'red') onPrefix(clamp(boundary, 0, 32));
		else onBorrowed(clamp(boundary - prefix, 0, maxBorrowed));
	}

	function startDrag(which: 'red' | 'subred', event: PointerEvent) {
		event.preventDefault();
		const handle = event.currentTarget as HTMLElement;
		handle.setPointerCapture(event.pointerId);
		handle.focus();
		dragging = which;
	}

	function drag(event: PointerEvent) {
		if (dragging) move(dragging, boundaryAt(event.clientX));
	}

	function key(which: 'red' | 'subred', event: KeyboardEvent) {
		const current = which === 'red' ? prefix : effective;
		const step =
			event.key === 'ArrowLeft' || event.key === 'ArrowDown'
				? -1
				: event.key === 'ArrowRight' || event.key === 'ArrowUp'
					? 1
					: 0;
		if (!step) return;
		event.preventDefault();
		move(which, current + step);
	}
</script>

{#snippet row(label: string, value: number, kind: 'ip' | 'mask' | 'network', topic?: 'bits' | 'maskBits')}
	<div class="fila">
		<p class="rotulo">
			{label}
			{#if topic}<Eli10Chip {topic} />{/if}
		</p>
		{#if topic}<div class="nota"><Eli10Note {topic} text={notes[topic]} /></div>{/if}
		<div class="octetos">
			{#each OCTETS as o (o)}
				<div class="octeto">
					<span class="decimal mono">{octets(value)[o]}</span>
					<div class="celdas">
						{#each bits(value).slice(o * 8, o * 8 + 8) as bit, b (b)}
							{@const index = o * 8 + b}
							{#if kind === 'ip'}
								<button
									type="button"
									class="celda mono {zone(index)}"
									class:uno={bit === 1}
									data-bit={index}
									aria-label={t.bitLabel(index + 1, bit)}
									onclick={() => onToggleBit(index)}>{bit}</button
								>
							{:else}
								<span
									class="celda mono {zone(index)}"
									class:uno={bit === 1}
									class:apagada={kind === 'network' && index >= effective}>{bit}</span
								>
							{/if}
						{/each}
					</div>
				</div>
			{/each}
		</div>
	</div>
{/snippet}

<div class="rejilla" class:arrastrando={dragging !== null}>
	<div class="pista" bind:this={track}>
		<div class="octetos pesos" aria-hidden="true">
			{#each OCTETS as o (o)}
				<div class="celdas">
					{#each WEIGHTS as weight (weight)}
						<span class="mono">{weight}</span>
					{/each}
				</div>
			{/each}
		</div>

		{@render row(t.rowIp, ip, 'ip', 'bits')}
		{@render row(borrowed ? t.rowSubnetMask : t.rowMask, mask, 'mask', 'maskBits')}
		<p class="operacion">
			{t.andBefore} <span class="mono">AND</span>
			{t.andAfter}
			<Eli10Chip topic="and" />
		</p>
		<div class="nota"><Eli10Note topic="and" text={notes.and} /></div>
		{@render row(borrowed ? t.rowSubnet : t.rowNetwork, network, 'network')}

		<div class="frontera red" style={position(prefix)}>
		<div
			class="agarre"
			role="slider"
			tabindex="0"
			aria-label={t.prefixSlider}
			aria-valuemin={0}
			aria-valuemax={32}
			aria-valuenow={prefix}
			aria-valuetext="/{prefix}"
			onpointerdown={(e) => startDrag('red', e)}
			onpointermove={drag}
			onpointerup={() => (dragging = null)}
			onpointercancel={() => (dragging = null)}
			onkeydown={(e) => key('red', e)}
		>
			<span class="asa mono">/{prefix}</span>
		</div></div>

		{#if maxBorrowed > 0}
			<div class="frontera subred" style={position(effective)}>
			<div
				class="agarre"
				role="slider"
				tabindex="0"
				aria-label={t.subnetSlider}
				aria-valuemin={prefix}
				aria-valuemax={prefix + maxBorrowed}
				aria-valuenow={effective}
				aria-valuetext={borrowed ? `/${effective}` : t.notSplit}
				onpointerdown={(e) => startDrag('subred', e)}
				onpointermove={drag}
				onpointerup={() => (dragging = null)}
				onpointercancel={() => (dragging = null)}
				onkeydown={(e) => key('subred', e)}
			>
				<span class="asa mono">{borrowed ? `/${effective}` : t.subnetsHandle}</span>
			</div></div>
		{/if}
	</div>

	<ul class="leyenda">
		<li><i class="red"></i>{t.legendNetwork}: <b>{prefix}</b> {t.bits(prefix)}</li>
		{#if borrowed > 0}
			<li><i class="subred"></i>{t.legendSubnet}: <b>{borrowed}</b> {t.borrowedBits(borrowed)}</li>
		{/if}
		<li><i class="host"></i>{t.legendHost}: <b>{32 - effective}</b> {t.bits(32 - effective)}</li>
		<li class="pista-uso">{t.hint} <Eli10Chip topic="boundaries" /></li>
	</ul>
	<Eli10Note topic="boundaries" text={notes.boundaries} />
</div>

<style>
	.rejilla {
		--hueco: clamp(6px, 1.6vw, 20px);
		padding: 0.5rem clamp(0.75rem, 2.5vw, 2rem) 1.25rem;
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.rejilla.arrastrando {
		cursor: ew-resize;
		user-select: none;
	}

	.pista {
		position: relative;
		padding: 2.5rem 0 2.75rem;
	}

	.octetos {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--hueco);
	}

	.celdas {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
	}

	.pesos span {
		color: var(--tinta-suave);
		font-size: clamp(0.5rem, 1vw, 0.75rem);
		text-align: center;
	}

	.fila {
		margin-top: 0.75rem;
	}

	.rotulo {
		font-size: 0.875rem;
		font-weight: 600;
	}

	/* Las notas quedan por encima de las fronteras para que se puedan leer enteras. */
	.nota {
		position: relative;
		z-index: 4;
	}

	.decimal {
		display: block;
		font-size: clamp(0.95rem, 2.2vw, 1.5rem);
		font-weight: 500;
		text-align: center;
	}

	.celda {
		display: grid;
		place-items: center;
		min-width: 0;
		height: clamp(2rem, 4.2vw, 3rem);
		padding: 0;
		border: 0;
		border-right: 1px solid var(--superficie);
		border-radius: 0;
		font-size: clamp(0.7rem, 1.9vw, 1.25rem);
		font-weight: 400;
		color: var(--tinta);
		opacity: 0.55;
	}

	.celda.uno {
		font-weight: 600;
		opacity: 1;
	}

	.celda.red {
		background: var(--red-tinte);
	}

	.celda.subred {
		background: var(--subred-tinte);
	}

	.celda.host {
		background: var(--host-tinte);
	}

	.celda.apagada {
		background: var(--fondo);
	}

	button.celda:hover {
		box-shadow: inset 0 0 0 2px var(--tinta);
		opacity: 1;
	}

	button.celda:focus-visible {
		position: relative;
		z-index: 1;
	}

	.operacion {
		margin-top: 0.85rem;
		padding-top: 0.5rem;
		border-top: 2px solid var(--tinta);
		color: var(--tinta-suave);
		font-size: 0.875rem;
	}

	.frontera {
		position: absolute;
		top: 0;
		bottom: 0;
		left: calc(var(--n) * (100% - 3 * var(--hueco)) / 32 + var(--gaps) * var(--hueco));
		width: 22px;
		margin-left: -11px;
		pointer-events: none;
		transition: left 120ms ease-out;
	}

	/* Cada frontera se agarra por su mitad: la de red por arriba y la de subredes por abajo,
	   para que se puedan coger por separado cuando coinciden. */
	.agarre {
		position: absolute;
		inset: 0 0 50%;
		cursor: ew-resize;
		touch-action: none;
		pointer-events: auto;
	}

	.subred .agarre {
		inset: 50% 0 0;
	}

	.arrastrando .frontera {
		transition: none;
	}

	.frontera::before {
		content: '';
		position: absolute;
		top: 1.6rem;
		bottom: 1.6rem;
		left: 9.5px;
		width: 3px;
		border-radius: 2px;
		background: var(--color);
	}

	.frontera.red {
		--color: var(--red);
		z-index: 3;
	}

	.frontera.subred {
		--color: var(--subred);
		z-index: 2;
	}

	.asa {
		position: absolute;
		left: 50%;
		translate: -50% 0;
		padding: 0.1rem 0.55rem;
		border-radius: 999px;
		background: var(--color);
		color: #fff;
		font-size: 0.9rem;
		font-weight: 600;
		white-space: nowrap;
	}

	.frontera.red .asa {
		top: 0;
	}

	.frontera.subred .asa {
		bottom: 0;
	}

	.agarre:focus-visible {
		outline: none;
	}

	.agarre:focus-visible .asa {
		outline: 3px solid var(--tinta);
		outline-offset: 2px;
	}

	.leyenda {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.5rem;
		margin: 0.25rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.95rem;
	}

	.leyenda i {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		margin-right: 0.4rem;
		border-radius: 2px;
		vertical-align: -1px;
	}

	.leyenda i.red {
		background: var(--red);
	}

	.leyenda i.subred {
		background: var(--subred);
	}

	.leyenda i.host {
		background: var(--host);
	}

	.pista-uso {
		margin-left: auto;
		color: var(--tinta-suave);
	}

	@media (max-width: 40rem) {
		.pesos {
			display: none;
		}

		.pista-uso {
			margin-left: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.frontera {
			transition: none;
		}
	}
</style>
