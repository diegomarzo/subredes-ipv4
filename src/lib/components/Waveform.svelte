<script lang="ts">
	import type { Level } from '$lib/lineCoding';

	interface Props {
		/** Dos muestras por bit. */
		samples: Level[];
		bits: number[];
		/** Niveles que usa este código, para dibujar solo esas líneas de referencia. */
		levels: Level[];
		color: string;
		label: string;
		/** Índices de bit donde empieza un grupo, para marcar la separación. */
		groupStarts?: number[];
	}

	let { samples, bits, levels, color, label, groupStarts = [] }: Props = $props();

	const CELL = 34;
	const LEFT = 52;
	const TOP = 26;
	const HALF = 30;

	const width = $derived(LEFT + bits.length * CELL + 8);
	const height = TOP + HALF * 2 + 14;
	const y = (level: number) => TOP + HALF - level * HALF;
	const volts = (level: Level) => (level === 0 ? '0 V' : level > 0 ? '+5 V' : '−5 V');

	const path = $derived.by(() => {
		if (samples.length === 0) return '';
		let d = `M ${LEFT} ${y(samples[0])}`;
		samples.forEach((level, i) => {
			const x = LEFT + (i * CELL) / 2;
			d += ` L ${x} ${y(level)} L ${x + CELL / 2} ${y(level)}`;
		});
		return d;
	});
</script>

<div class="desplazable">
	<svg
		class="onda"
		viewBox="0 0 {width} {height}"
		width={width}
		{height}
		role="img"
		aria-label={label}
		style="--color:{color}"
	>
		{#each levels as level (level)}
			<line class="nivel" x1={LEFT} x2={width - 8} y1={y(level)} y2={y(level)} />
			<text class="voltios" x={LEFT - 8} y={y(level) + 4} text-anchor="end">{volts(level)}</text>
		{/each}
		{#each bits as bit, i (i)}
			<line
				class="borde"
				class:grupo={groupStarts.includes(i)}
				x1={LEFT + i * CELL}
				x2={LEFT + i * CELL}
				y1={8}
				y2={height - 4}
			/>
			<text class="bit" x={LEFT + i * CELL + CELL / 2} y={16} text-anchor="middle">{bit}</text>
		{/each}
		<path d={path} />
	</svg>
</div>

<style>
	.onda {
		display: block;
		max-width: none;
	}

	.nivel {
		stroke: var(--linea);
		stroke-width: 1;
	}

	.borde {
		stroke: var(--linea);
		stroke-dasharray: 2 3;
	}

	.borde.grupo {
		stroke: var(--tinta-suave);
		stroke-dasharray: none;
	}

	.voltios {
		fill: var(--tinta-suave);
		font-family: var(--mono);
		font-size: 11px;
	}

	.bit {
		fill: var(--tinta);
		font-family: var(--mono);
		font-size: 14px;
		font-weight: 600;
	}

	path {
		fill: none;
		stroke: var(--color);
		stroke-width: 3;
		stroke-linejoin: round;
	}
</style>
