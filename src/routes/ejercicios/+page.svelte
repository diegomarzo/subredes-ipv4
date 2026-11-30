<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { exerciseById, exercises, isCorrect, type Answer, type ExerciseId, type Field } from '$lib/exercises';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages, type ExerciseText } from '$lib/i18n/tools/exercises';
	import { TABLE_4B5B } from '$lib/lineCoding';
	import { createRandom } from '$lib/random';
	import { toolById } from '$lib/tools';

	const STORAGE_KEY = 'ejercicios';
	type Score = Record<string, { right: number; total: number }>;

	const newSeed = () => 1 + Math.floor(Math.random() * 99999);

	let id = $state<ExerciseId>('subnet');
	let seed = $state(1);
	let answers = $state<Record<string, Answer>>({});
	let checked = $state(false);
	/** Solo cuenta para la puntuación el primer intento de cada ejercicio. */
	let counted = $state(false);
	let score = $state<Score>({});
	let ready = $state(false);

	const t = $derived(messages[i18n.locale]);
	const exercise = $derived(exerciseById(id)!);
	const text = $derived(t.items[id] as ExerciseText);
	const problem = $derived(exercise.generate(createRandom(seed)));
	const tool = $derived(toolById(exercise.tool));
	const results = $derived(problem.fields.map((field) => isCorrect(field, answers[field.id])));
	const wrong = $derived(results.filter((ok) => !ok).length);
	const mine = $derived(score[id]);

	const optionText = (value: string) => text.option?.(value, problem.params) ?? value;
	const answerText = (field: Field) =>
		field.kind === 'multi'
			? (field.answer as string[]).map(optionText).join(', ')
			: field.options
				? optionText(field.answer as string)
				: (field.answer as string);

	function start(nextId: ExerciseId, nextSeed = newSeed()) {
		id = nextId;
		seed = nextSeed;
		answers = {};
		checked = false;
		counted = false;
	}

	function check(event: SubmitEvent) {
		event.preventDefault();
		checked = true;
		if (counted) return;
		counted = true;
		const current = score[id] ?? { right: 0, total: 0 };
		score = { ...score, [id]: { right: current.right + (wrong === 0 ? 1 : 0), total: current.total + 1 } };
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(score));
		} catch {
			// Sin almacenamiento: la puntuación vale solo para esta visita.
		}
	}

	function resetScore() {
		const { [id]: _removed, ...rest } = score;
		score = rest;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(score));
		} catch {
			// Nada que guardar.
		}
	}

	function toggle(fieldId: string, option: string) {
		const current = (answers[fieldId] as string[] | undefined) ?? [];
		answers[fieldId] = current.includes(option) ? current.filter((item) => item !== option) : [...current, option];
		checked = false;
	}

	afterNavigate(() => {
		const params = page.url.searchParams;
		const wanted = params.get('tipo');
		const wantedSeed = Number(params.get('semilla'));
		start(
			wanted && exerciseById(wanted) ? (wanted as ExerciseId) : 'subnet',
			Number.isInteger(wantedSeed) && wantedSeed > 0 ? wantedSeed : newSeed()
		);
		try {
			score = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
		} catch {
			score = {};
		}
		ready = true;
	});

	$effect(() => {
		const query = `?tipo=${id}&semilla=${seed}&lang=${i18n.locale}`;
		if (ready) replaceState(query, {});
	});
</script>

<svelte:head>
	<title>{t.ui.title} | {i18n.t.site.name}</title>
</svelte:head>

<h1>{t.ui.title}</h1>
<p class="intro">{t.ui.intro}</p>

<nav class="tipos" aria-label={t.ui.choose}>
	{#each [1, 2, 3, 4, 5] as unit (unit)}
		<div class="unidad u{unit}">
			<h2>{i18n.t.units.label(unit)}</h2>
			<div class="botones">
				{#each exercises.filter((item) => item.unit === unit) as item (item.id)}
					<button type="button" class="boton" aria-pressed={id === item.id} onclick={() => start(item.id)}>
						{t.items[item.id].title}
					</button>
				{/each}
			</div>
		</div>
	{/each}
</nav>

{#if ready}
	<article class="panel ejercicio u{exercise.unit}">
		<p class="contexto">
			<span class="unidad-nombre">{i18n.t.units.label(exercise.unit)}: {i18n.t.units.names[exercise.unit]}</span>
			<span class="numero">{t.ui.number(seed)}</span>
		</p>
		<h2>{text.title}</h2>

		<div class="enunciado">
			{#each text.statement(problem.params) as paragraph, i (i)}
				<p>{paragraph}</p>
			{/each}
		</div>

		{#if id === 'route'}
			<div class="desplazable">
				<table class="tabla-datos apoyo">
					<thead><tr><th>{t.ui.routeTable.network}</th><th>{t.ui.routeTable.out}</th></tr></thead>
					<tbody>
						{#each problem.params.table as route (route.out)}
							<tr>
								<td class="mono">
									{route.network}/{route.prefix}
									{#if route.prefix === 0}<span class="nota-tabla">{t.ui.routeTable.default}</span>{/if}
								</td>
								<td class="mono">{route.out}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else if id === 'firewall'}
			<div class="desplazable">
				<table class="tabla-datos apoyo">
					<thead>
						<tr>
							<th>{t.ui.ruleTable.number}</th>
							<th>{t.ui.ruleTable.action}</th>
							<th>{t.ui.ruleTable.source}</th>
							<th>{t.ui.ruleTable.protocol}</th>
							<th>{t.ui.ruleTable.port}</th>
						</tr>
					</thead>
					<tbody>
						{#each problem.params.rules as rule, i (i)}
							<tr>
								<td class="mono">{i + 1}</td>
								<td>{rule.action === 'permit' ? t.ui.ruleTable.permit : t.ui.ruleTable.deny}</td>
								<td class="mono">{rule.source === '0.0.0.0/0' ? t.ui.ruleTable.any : rule.source}</td>
								<td>{rule.protocol === 'any' ? t.ui.ruleTable.any : rule.protocol.toUpperCase()}</td>
								<td class="mono">{rule.port ?? t.ui.ruleTable.any}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else if id === 'fourb5b'}
			<details open>
				<summary>{t.ui.table4b5b}</summary>
				<ul class="tabla-4b5b mono">
					{#each Object.entries(TABLE_4B5B) as [source, code] (source)}
						<li>{source} → {code}</li>
					{/each}
					<li>J → 11000</li>
					<li>K → 10001</li>
				</ul>
			</details>
		{/if}

		<form onsubmit={check}>
			<div class="campos">
				{#each problem.fields as field, i (field.id)}
					{@const label = text.labels[field.label](field.labelArg)}
					{@const ok = results[i]}
					<div class="campo" class:enlinea={field.inline} class:bien={checked && ok} class:mal={checked && !ok}>
						{#if field.kind === 'choice' && field.inline}
							<label for="f-{field.id}">{label}</label>
							<select
								id="f-{field.id}"
								class="entrada-texto"
								value={answers[field.id] ?? ''}
								onchange={(e) => {
									answers[field.id] = e.currentTarget.value;
									checked = false;
								}}
							>
								<option value="" disabled>?</option>
								{#each field.options ?? [] as option (option)}
									<option value={option}>{optionText(option)}</option>
								{/each}
							</select>
						{:else if field.kind === 'choice' || field.kind === 'multi'}
							<fieldset>
								<legend>{label}</legend>
								{#each field.options ?? [] as option (option)}
									<label class="opcion">
										{#if field.kind === 'choice'}
											<input
												type="radio"
												name="f-{field.id}"
												value={option}
												checked={answers[field.id] === option}
												onchange={() => {
													answers[field.id] = option;
													checked = false;
												}}
											/>
										{:else}
											<input
												type="checkbox"
												checked={((answers[field.id] as string[]) ?? []).includes(option)}
												onchange={() => toggle(field.id, option)}
											/>
										{/if}
										<span>{optionText(option)}</span>
									</label>
								{/each}
							</fieldset>
						{:else}
							<label for="f-{field.id}">{label}</label>
							<input
								id="f-{field.id}"
								class="entrada-texto"
								class:larga={field.kind === 'bits'}
								type="text"
								inputmode={field.kind === 'ip' ? 'decimal' : 'numeric'}
								autocomplete="off"
								spellcheck="false"
								value={answers[field.id] ?? ''}
								oninput={(e) => {
									answers[field.id] = e.currentTarget.value;
									checked = false;
								}}
							/>
						{/if}
						{#if checked}
							<p class="veredicto">
								<b>{ok ? t.ui.right : t.ui.wrong}</b>
								{#if !ok && !field.inline}
									<span>{t.ui.expected} <span class:mono={!field.options}>{answerText(field)}</span></span>
								{:else if !ok}
									<span class="mono">{answerText(field)}</span>
								{/if}
							</p>
						{/if}
					</div>
				{/each}
			</div>

			<div class="botones acciones">
				<button type="submit" class="boton principal">{t.ui.check}</button>
				<button type="button" class="boton" onclick={() => start(id)}>{t.ui.another}</button>
			</div>
		</form>

		{#if checked}
			<div class="resultado" aria-live="polite">
				<p class="llamada {wrong === 0 ? 'bien' : 'aviso'}">
					{wrong === 0 ? t.ui.allRight : t.ui.someWrong(wrong, problem.fields.length)}
				</p>
				<h3>{t.ui.explanation}</h3>
				<ol>
					{#each text.explain(problem.params) as step, i (i)}
						<li>{step}</li>
					{/each}
				</ol>
			</div>
		{/if}

		<p class="pie">
			{#if problem.toolQuery && checked}
				<a href={resolve('/') + problem.toolQuery.slice(1) + `&lang=${i18n.locale}`}>{t.ui.openTool}</a>
			{:else}
				{t.ui.tool}: <a href={resolve(tool.path)}>{i18n.t.tools[tool.id].title}</a>
			{/if}
		</p>
	</article>

	<p class="puntuacion">
		{#if mine}
			{t.ui.score(mine.right, mine.total)}
			<button type="button" class="enlace" onclick={resetScore}>{t.ui.resetScore}</button>
		{:else}
			{t.ui.noScore}
		{/if}
	</p>
	<p class="suave compartir">{t.ui.share}</p>
{/if}

<style>
	h1 {
		margin-top: 1rem;
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		font-weight: 650;
	}

	.intro {
		max-width: 70ch;
		margin-top: 0.5rem;
		font-size: 1.05rem;
	}

	.tipos {
		display: grid;
		gap: 0.9rem;
		margin-top: 1.5rem;
	}

	.u1 {
		--color: var(--red);
	}

	.u2 {
		--color: var(--subred);
	}

	.u3 {
		--color: var(--host);
	}

	.u4 {
		--color: var(--broadcast);
	}

	.u5 {
		--color: var(--nube);
	}

	.tipos .unidad {
		display: grid;
		grid-template-columns: 5.5rem 1fr;
		align-items: start;
		gap: 0.5rem;
	}

	.tipos h2 {
		padding: 0.45rem 0 0 0.5rem;
		border-left: 4px solid var(--color);
		font-size: 0.95rem;
		font-weight: 650;
		letter-spacing: 0;
		line-height: 1.4;
	}

	.ejercicio {
		margin-top: 1.75rem;
		border-top: 6px solid var(--color);
	}

	.contexto {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.25rem 1rem;
		color: var(--tinta-suave);
		font-size: 0.9rem;
	}

	.unidad-nombre {
		color: var(--color);
		font-weight: 650;
	}

	.ejercicio > h2 {
		margin-top: 0.25rem;
		font-size: 1.5rem;
	}

	.enunciado {
		display: grid;
		gap: 0.5rem;
		max-width: 75ch;
		margin-top: 0.75rem;
		font-size: 1.05rem;
	}

	.apoyo {
		width: auto;
		min-width: min(100%, 22rem);
		margin-top: 1rem;
	}

	.nota-tabla {
		margin-left: 0.5rem;
		color: var(--tinta-suave);
		font-family: var(--sans);
		font-size: 0.85rem;
	}

	details {
		margin-top: 1rem;
	}

	summary {
		cursor: pointer;
		font-weight: 600;
	}

	.tabla-4b5b {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: 0.15rem 1rem;
		margin: 0.6rem 0 0;
		padding: 0;
		list-style: none;
	}

	form {
		margin-top: 1.5rem;
	}

	.campos {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem 0.6rem;
	}

	.campo {
		flex: 1 1 100%;
		max-width: 46rem;
		padding-left: 0.75rem;
		border-left: 4px solid transparent;
	}

	.campo.enlinea {
		flex: 0 0 auto;
		padding-left: 0;
		border-left: 0;
	}

	.campo > label,
	legend {
		display: block;
		margin-bottom: 0.3rem;
		padding: 0;
		font-weight: 600;
	}

	.campo.enlinea > label {
		font-family: var(--mono);
		text-align: center;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	.opcion {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		padding: 0.2rem 0;
	}

	.campo input.entrada-texto {
		width: min(100%, 15rem);
	}

	.campo input.entrada-texto.larga {
		width: min(100%, 26rem);
	}

	.campo.enlinea select {
		width: 5.5rem;
		padding: 0 0.3rem;
		font-size: 1rem;
	}

	.campo.bien {
		border-left-color: var(--host);
	}

	.campo.mal {
		border-left-color: var(--error);
	}

	.campo.enlinea.bien select {
		border-color: var(--host);
		background: var(--host-tinte);
	}

	.campo.enlinea.mal select {
		border-color: var(--error);
		background: var(--broadcast-tinte);
	}

	.veredicto {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 0.6rem;
		margin-top: 0.35rem;
		font-size: 0.95rem;
	}

	.bien .veredicto b {
		color: var(--host);
	}

	.mal .veredicto b {
		color: var(--error);
	}

	.enlinea .veredicto {
		display: grid;
		justify-items: center;
		font-size: 0.8rem;
	}

	.acciones {
		margin-top: 1.5rem;
	}

	.resultado {
		margin-top: 1.5rem;
	}

	.resultado h3 {
		margin-top: 1.25rem;
		font-size: 1.1rem;
		font-weight: 650;
	}

	.resultado ol {
		display: grid;
		gap: 0.4rem;
		max-width: 75ch;
		margin: 0.5rem 0 0;
		padding-left: 1.4rem;
	}

	.pie {
		margin-top: 1.5rem;
		padding-top: 0.9rem;
		border-top: 1px solid var(--linea);
	}

	.puntuacion {
		margin-top: 1rem;
		font-weight: 600;
	}

	.enlace {
		margin-left: 0.6rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--red);
		font-weight: 400;
		text-decoration: underline;
	}

	.compartir {
		margin-top: 0.25rem;
		font-size: 0.9rem;
	}

	@media (max-width: 34rem) {
		.tipos .unidad {
			grid-template-columns: 1fr;
		}
	}
</style>
