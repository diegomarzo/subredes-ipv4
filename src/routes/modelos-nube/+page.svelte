<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/cloudModels';

	/** Cuántas capas, contando desde abajo, gestiona el proveedor en cada modelo. */
	const MODELS = [
		{ id: 'onPremise', provider: 0 },
		{ id: 'iaas', provider: 4 },
		{ id: 'paas', provider: 6 },
		{ id: 'saas', provider: 8 }
	] as const;
	type ModelId = (typeof MODELS)[number]['id'];

	let model = $state<ModelId>('iaas');

	const t = $derived(messages[i18n.locale]);
	const current = $derived(MODELS.find((item) => item.id === model)!);
	const total = $derived(t.stack.layers.length);
	const topic = $derived(model === 'onPremise' ? 'cloud' : model);
</script>

<ToolHeader id="cloudModels" />

<section class="seccion">
	<div class="botones" role="group" aria-label={t.model}>
		{#each MODELS as item (item.id)}
			<button type="button" class="boton" aria-pressed={model === item.id} onclick={() => (model = item.id)}>
				{t.models[item.id].short}
			</button>
		{/each}
	</div>
	<div class="escala" aria-hidden="true"><span>{t.scale.control}</span><span>{t.scale.simplicity}</span></div>
</section>

<div class="dos">
	<section class="seccion">
		<h2>{t.models[model].name} <Eli10Chip {topic} /></h2>
		<Eli10Note {topic} text={t.eli10[topic]} />
		<p class="descripcion">{t.descriptions[model]}</p>
		<p class="llamada pregunta">{t.question[model]}</p>
		<h3>{t.examples.heading}</h3>
		<ul>
			{#each t.examples[model] as example (example)}<li>{example}</li>{/each}
		</ul>
	</section>

	<section class="seccion panel">
		<h2>{t.stack.heading} <Eli10Chip topic="responsibility" /></h2>
		<Eli10Note topic="responsibility" text={t.eli10.responsibility} />
		<ol class="pila">
			{#each t.stack.layers as layer, i (layer)}
				{@const byProvider = i >= total - current.provider}
				<li class:proveedor={byProvider}>
					<b>{layer}</b>
					<span>{byProvider ? t.stack.provider : t.stack.you}</span>
				</li>
			{/each}
		</ol>
		<p class="cuenta">{t.stack.count(total - current.provider, total)}</p>
		<p class="suave nota">{t.stack.note}</p>
	</section>
</div>

<style>
	.escala {
		display: flex;
		justify-content: space-between;
		max-width: 24rem;
		margin-top: 0.4rem;
		color: var(--tinta-suave);
		font-size: 0.85rem;
	}

	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 0 2rem;
		align-items: start;
	}

	.descripcion {
		max-width: 60ch;
		margin-top: 0.6rem;
		font-size: 1.05rem;
	}

	.pregunta {
		margin-top: 1rem;
		font-weight: 600;
	}

	h3 {
		margin-top: 1.25rem;
		font-size: 1rem;
		font-weight: 650;
	}

	ul {
		margin: 0.4rem 0 0;
		padding-left: 1.2rem;
	}

	.pila {
		display: grid;
		gap: 3px;
		margin: 0.9rem 0 0;
		padding: 0;
		list-style: none;
	}

	.pila li {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.2rem 1rem;
		padding: 0.55rem 0.85rem;
		background: var(--host-tinte);
		box-shadow: inset 5px 0 0 var(--host);
	}

	.pila li span {
		font-size: 0.9rem;
	}

	.pila li.proveedor {
		background: var(--nube-tinte);
		box-shadow: inset 5px 0 0 var(--nube);
	}

	.cuenta {
		margin-top: 0.75rem;
		font-weight: 600;
	}

	.nota {
		margin-top: 0.4rem;
		font-size: 0.9rem;
	}
</style>
