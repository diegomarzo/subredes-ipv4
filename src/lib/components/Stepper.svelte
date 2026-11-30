<script lang="ts">
	import { i18n } from '$lib/i18n/index.svelte';

	/** `step` empieza en 0; se muestra al usuario contando desde 1. */
	let { step = $bindable(0), total }: { step: number; total: number } = $props();

	const t = $derived(i18n.t.stepper);
</script>

<div class="pasos" role="group" aria-label={t.position(step + 1, total)}>
	<button type="button" class="boton" disabled={step === 0} onclick={() => step--}>
		{t.previous}
	</button>
	<span class="posicion" aria-live="polite">{t.position(step + 1, total)}</span>
	{#if step < total - 1}
		<button type="button" class="boton principal" onclick={() => step++}>{t.next}</button>
	{:else}
		<button type="button" class="boton principal" onclick={() => (step = 0)}>{t.restart}</button>
	{/if}
</div>

<style>
	.pasos {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.posicion {
		min-width: 7.5rem;
		font-weight: 600;
		text-align: center;
	}
</style>
