<script lang="ts">
	import { eli10 } from '$lib/eli10.svelte';
	import { i18n } from '$lib/i18n/index.svelte';

	let { topic }: { topic: string } = $props();

	$effect(() => eli10.register(topic));
</script>

<button
	type="button"
	class="chip"
	aria-expanded={eli10.isOpen(topic)}
	aria-label={i18n.t.eli10.chipLabel}
	title={i18n.t.eli10.chipLabel}
	onclick={() => eli10.toggle(topic)}>ELI10</button
>

<style>
	.chip {
		padding: 0 0.4rem;
		border: 1px solid var(--nota-borde);
		border-radius: 999px;
		background: var(--superficie);
		color: var(--tinta);
		font-family: var(--sans);
		font-size: 0.7rem;
		font-weight: 650;
		line-height: 1.5;
		letter-spacing: 0;
		vertical-align: 0.15em;
		white-space: nowrap;
	}

	.chip:hover,
	.chip[aria-expanded='true'] {
		background: var(--nota);
	}
</style>
