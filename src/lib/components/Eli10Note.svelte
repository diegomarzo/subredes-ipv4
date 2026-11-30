<script lang="ts">
	import { eli10 } from '$lib/eli10.svelte';

	let { topic, text }: { topic: string; text: string } = $props();
</script>

{#if eli10.isOpen(topic)}
	<p class="nota-eli10"><b>ELI10</b> {text}</p>
{/if}

<style>
	.nota-eli10 {
		max-width: 70ch;
		margin: 0.5rem 0;
		padding: 0.6rem 0.85rem;
		border-left: 4px solid var(--nota-borde);
		border-radius: 0 var(--radio) var(--radio) 0;
		background: var(--nota);
		color: var(--tinta);
		font-family: var(--sans);
		font-size: 0.95rem;
		font-weight: 400;
		line-height: 1.5;
	}

	b {
		margin-right: 0.35rem;
		font-size: 0.75rem;
		font-weight: 650;
	}
</style>
