<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import Waveform from '$lib/components/Waveform.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/lineCoding';
	import {
		encode4b5b,
		groupsToBits,
		longestRun,
		mlt3,
		mlt3Levels,
		nrz,
		parseBits,
		rz,
		TABLE_4B5B,
		type Level
	} from '$lib/lineCoding';

	const MAX_BITS = 64;

	const examples = [
		{ id: 'slide', bits: '1101 1000 1000', coded: true, jk: true },
		{ id: 'zeros', bits: '0000 0000 0001', coded: false, jk: false },
		{ id: 'alternate', bits: '1010 1010', coded: false, jk: false }
	] as const;

	let text = $state('1101 1000 1000');
	let coded = $state(true);
	let jk = $state(true);

	const t = $derived(messages[i18n.locale]);
	const parsed = $derived(parseBits(text));
	const data = $derived((parsed ?? []).slice(0, MAX_BITS));
	const encoded = $derived(encode4b5b(data, jk));
	const sent = $derived(coded ? groupsToBits(encoded.groups) : data);
	const groupStarts = $derived(
		coded ? encoded.groups.map((_, i) => i * 5) : data.map((_, i) => i).filter((i) => i % 4 === 0)
	);
	const levels = $derived(mlt3Levels(sent));

	const volts = (level: Level) => (level === 0 ? '0 V' : level > 0 ? '+5 V' : '−5 V');
	const changes = (samples: Level[]) => samples.filter((s, i) => i > 0 && s !== samples[i - 1]).length;

	let ready = $state(false);
	afterNavigate(() => {
		const params = page.url.searchParams;
		const fromUrl = params.get('bits');
		if (fromUrl !== null && parseBits(fromUrl) !== null) text = fromUrl;
		if (params.has('4b5b')) coded = params.get('4b5b') === '1';
		if (params.has('jk')) jk = params.get('jk') === '1';
		ready = true;
	});
	$effect(() => {
		const query = `?bits=${data.join('')}&4b5b=${coded ? 1 : 0}&jk=${jk ? 1 : 0}&lang=${i18n.locale}`;
		if (ready) replaceState(query, {});
	});
</script>

<ToolHeader id="lineCoding" />

<section class="seccion entrada">
	<div>
		<label class="rotulo-campo" for="bits">{t.input} <Eli10Chip topic="signal" /></label>
		<input
			id="bits"
			class="entrada-texto"
			type="text"
			inputmode="numeric"
			autocomplete="off"
			spellcheck="false"
			aria-invalid={parsed === null}
			aria-describedby="bits-ayuda"
			bind:value={text}
		/>
		<p id="bits-ayuda" class={parsed === null ? 'texto-error' : 'suave ayuda'}>
			{parsed === null ? t.inputError : t.inputHelp}
		</p>
	</div>
	<div class="botones">
		<span class="suave">{t.examples}</span>
		{#each examples as example (example.id)}
			<button
				type="button"
				class="boton"
				onclick={() => {
					text = example.bits;
					coded = example.coded;
					jk = example.jk;
				}}>{t.exampleLabels[example.id]}</button
			>
		{/each}
	</div>
</section>
<Eli10Note topic="signal" text={t.eli10.signal} />

<section class="seccion panel">
	<h2>{t.logical.heading} <Eli10Chip topic="fourb5b" /></h2>
	<Eli10Note topic="fourb5b" text={t.eli10.fourb5b} />
	<div class="conmutadores">
		<label><input type="checkbox" bind:checked={coded} /> {t.use4b5b}</label>
		<label>
			<input type="checkbox" bind:checked={jk} disabled={!coded} />
			{t.useJk}
			<Eli10Chip topic="jk" />
		</label>
	</div>
	<Eli10Note topic="jk" text={t.eli10.jk} />

	{#if !coded}
		<p class="suave">{t.logical.off}</p>
	{:else}
		<p class="suave">{t.logical.intro}</p>
		{#if encoded.groups.length > 0}
			<div class="grupos">
				{#each encoded.groups as group, i (i)}
					<div class="grupo" class:control={group.control}>
						<span class="origen mono">{group.source}</span>
						<span class="flecha" aria-hidden="true">↓</span>
						<span class="codigo mono">{group.code}</span>
						{#if group.control}<span class="marca">{t.logical.control}</span>{/if}
					</div>
				{/each}
			</div>
		{/if}
		{#if encoded.leftover > 0}
			<p class="llamada aviso">{t.logical.leftover(encoded.leftover)}</p>
		{/if}
		{#if sent.length > 0}
			<p class="enviado">
				{t.logical.sent}:
				<span class="mono">{encoded.groups.map((group) => group.code).join(' ')}</span>
			</p>
			<p class="suave">
				{t.logical.zerosBefore(longestRun(data, 0))}. {t.logical.zerosAfter(longestRun(sent, 0))}.
			</p>
		{/if}
		<details>
			<summary>{t.logical.fullTable}</summary>
			<ul class="tabla-4b5b mono">
				{#each Object.entries(TABLE_4B5B) as [source, code] (source)}
					<li>{source} → {code}</li>
				{/each}
				<li>J → 11000</li>
				<li>K → 10001</li>
			</ul>
		</details>
	{/if}
</section>

<section class="seccion panel">
	<h2>{t.physical.heading}</h2>
	<p class="suave">{t.physical.intro}</p>

	{#if sent.length === 0}
		<p class="llamada">{t.empty}</p>
	{:else}
		{#each [{ id: 'nrz', samples: nrz(sent), levels: [1, 0], color: 'var(--red)' }, { id: 'rz', samples: rz(sent), levels: [1, 0, -1], color: 'var(--host)' }, { id: 'mlt3', samples: mlt3(sent), levels: [1, 0, -1], color: 'var(--subred)' }] as const as code (code.id)}
			<div class="codigo-fisico">
				<h3 style="--color:{code.color}">
					{t.physical[code.id].name}
					<Eli10Chip topic={code.id} />
					<span class="cambios">{t.physical.transitions(changes([...code.samples]))}</span>
				</h3>
				<p class="regla">{t.physical[code.id].rule}</p>
				<Eli10Note topic={code.id} text={t.eli10[code.id]} />
				<Waveform
					samples={[...code.samples]}
					bits={sent}
					levels={[...code.levels]}
					color={code.color}
					label={t.physical[code.id].name}
					{groupStarts}
				/>
			</div>
		{/each}

		<h3 class="niveles-titulo">{t.physical.mlt3Levels}</h3>
		<ol class="niveles mono">
			{#each levels as level, i (i)}
				<li class:alto={level > 0} class:bajo={level < 0}><b>{sent[i]}</b>{volts(level)}</li>
			{/each}
		</ol>
	{/if}
</section>

<style>
	.entrada {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem 2rem;
	}

	.entrada input {
		width: min(100%, 26rem);
		margin-top: 0.25rem;
	}

	.ayuda {
		margin-top: 0.25rem;
		font-size: 0.875rem;
	}

	.entrada .botones {
		padding-top: 1.4rem;
	}

	.conmutadores {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		margin: 0.75rem 0;
	}

	.grupos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 1rem 0;
	}

	.grupo {
		display: grid;
		justify-items: center;
		padding: 0.5rem 0.8rem;
		border-radius: var(--radio);
		background: var(--red-tinte);
	}

	.grupo.control {
		background: var(--subred-tinte);
	}

	.origen {
		font-size: 1.05rem;
	}

	.flecha {
		color: var(--tinta-suave);
		line-height: 1.2;
	}

	.codigo {
		font-size: 1.2rem;
		font-weight: 600;
	}

	.marca {
		font-size: 0.75rem;
		color: var(--tinta-suave);
	}

	.enviado {
		margin-top: 0.75rem;
		font-weight: 600;
		overflow-wrap: anywhere;
	}

	details {
		margin-top: 1rem;
	}

	summary {
		cursor: pointer;
	}

	.tabla-4b5b {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: 0.15rem 1rem;
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
	}

	.codigo-fisico {
		margin-top: 1.5rem;
	}

	h3 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		font-size: 1.1rem;
		font-weight: 650;
	}

	.codigo-fisico h3::before {
		content: '';
		width: 0.9rem;
		height: 0.9rem;
		border-radius: 2px;
		background: var(--color);
	}

	.cambios {
		margin-left: auto;
		color: var(--tinta-suave);
		font-size: 0.875rem;
		font-weight: 400;
	}

	.regla {
		max-width: 75ch;
		margin: 0.2rem 0 0.5rem;
	}

	.niveles-titulo {
		margin-top: 2rem;
	}

	.niveles {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		margin: 0.6rem 0 0;
		padding: 0;
		list-style: none;
	}

	.niveles li {
		display: grid;
		justify-items: center;
		min-width: 3.4rem;
		padding: 0.25rem 0.3rem;
		border-radius: 4px;
		background: var(--fondo);
		font-size: 0.85rem;
	}

	.niveles li.alto {
		background: var(--subred-tinte);
	}

	.niveles li.bajo {
		background: var(--broadcast-tinte);
	}
</style>
