<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { hasRequestBody, METHODS, REASONS, RESOURCES, respond, type Method } from '$lib/http';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/http';

	const HOST = 'www.ejemplo.es';
	const REQUEST_BODY = '{"asignatura": "Redes", "nota": 8}';
	const BROKEN_BODY = '{"asignatura": "Redes", "nota": ';

	let method = $state<Method>('GET');
	let path = $state('/index.html');
	let authorized = $state(false);
	let malformed = $state(false);
	let maintenance = $state(false);
	let secure = $state(false);

	const t = $derived(messages[i18n.locale]);
	const sendsBody = $derived(hasRequestBody(method));
	const response = $derived(respond({ method, path, authorized, malformed, maintenance }));
	const family = $derived(Math.floor(response.status / 100));

	const requestHeaders = $derived([
		`Host: ${HOST}`,
		'User-Agent: Navegador/1.0',
		...(authorized ? ['Authorization: Bearer eyJhbGciOi...'] : []),
		...(sendsBody ? ['Content-Type: application/json'] : [])
	]);
	const requestBody = $derived(sendsBody ? (malformed ? BROKEN_BODY : REQUEST_BODY) : '');
	const responseBody = $derived(
		!response.hasBody
			? ''
			: response.status === 200 && path.endsWith('.html')
				? '<html>...</html>'
				: response.status === 200
					? '[{"asignatura": "Redes", "nota": 8}]'
					: response.status === 201
						? '{"id": 42, "asignatura": "Redes", "nota": 8}'
						: `{"error": "${REASONS[response.status]}"}`
	);
</script>

{#snippet message(startLine: string, headers: string[], body: string)}
	<dl class="mensaje">
		<div>
			<dt>{t.sections.startLine}</dt>
			<dd class="mono inicio">{startLine}</dd>
		</div>
		<div>
			<dt>{t.sections.headers}</dt>
			<dd class="mono">{#each headers as header (header)}<span>{header}</span>{/each}</dd>
		</div>
		<div>
			<dt>{t.sections.blank}</dt>
			<dd class="apagado">{t.sections.blankText}</dd>
		</div>
		<div>
			<dt>{t.sections.body}</dt>
			<dd class={body ? 'mono' : 'apagado'}>{body || t.sections.noBody}</dd>
		</div>
	</dl>
{/snippet}

<ToolHeader id="http" />

<section class="seccion controles">
	<div>
		<label class="rotulo-campo" for="metodo">{t.method} <Eli10Chip topic="method" /></label>
		<select id="metodo" class="entrada-texto" bind:value={method}>
			{#each METHODS as option (option)}<option value={option}>{option}</option>{/each}
		</select>
	</div>
	<div>
		<label class="rotulo-campo" for="recurso">{t.resource}</label>
		<select id="recurso" class="entrada-texto" bind:value={path}>
			{#each RESOURCES as resource (resource.path)}
				<option value={resource.path}>{resource.path} ({t.resources[resource.path]})</option>
			{/each}
		</select>
	</div>
</section>
<p class="suave descripcion">{method}: {t.methods[method]}</p>
<Eli10Note topic="method" text={t.eli10.method} />

<section class="opciones">
	<label><input type="checkbox" bind:checked={authorized} /> {t.authorized}</label>
	<label><input type="checkbox" bind:checked={malformed} disabled={!sendsBody} /> {t.malformed}</label>
	<label><input type="checkbox" bind:checked={maintenance} /> {t.maintenance}</label>
	<label><input type="checkbox" bind:checked={secure} /> {t.secure} <Eli10Chip topic="https" /></label>
</section>
<Eli10Note topic="https" text={t.eli10.https} />

<div class="dos">
	<section class="seccion panel">
		<h2>{t.request} <Eli10Chip topic="http" /> <Eli10Chip topic="sections" /></h2>
		<Eli10Note topic="http" text={t.eli10.http} />
		<Eli10Note topic="sections" text={t.eli10.sections} />
		{@render message(`${method} ${path} HTTP/1.1`, requestHeaders, requestBody)}
	</section>

	<section class="seccion panel">
		<h2>{t.response} <Eli10Chip topic="status" /></h2>
		<Eli10Note topic="status" text={t.eli10.status} />
		<div class="estado f{family}" aria-live="polite">
			<b class="mono">{response.status}</b>
			<span>
				<strong>{REASONS[response.status]}</strong>
				<small>{family}xx: {t.families[family]}</small>
			</span>
		</div>
		<p class="porque">{t.why[response.status]}</p>
		{@render message(
			`HTTP/1.1 ${response.status} ${REASONS[response.status]}`,
			Object.entries(response.headers).map(([name, value]) => `${name}: ${value}`),
			responseBody
		)}
	</section>
</div>

<section class="seccion panel">
	<h2>{t.wire.heading}</h2>
	<p class="suave">{t.wire.port(secure ? 443 : 80)}. {secure ? t.wire.encrypted : t.wire.plain}</p>
	<pre class="cable mono" class:cifrado={secure}>{secure
			? '17 03 03 00 5a 8f c1 3e a9 07 d4 6b 22 f0 9c 51 ...\ne4 b7 19 a3 5d 80 2c f6 44 1b 9e 73 c8 0a d5 ...'
			: [`${method} ${path} HTTP/1.1`, ...requestHeaders, '', requestBody].join('\n')}</pre>
</section>

<style>
	.controles {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1rem;
	}

	.controles select {
		display: block;
		max-width: 100%;
		margin-top: 0.25rem;
		font-size: 1rem;
	}

	.descripcion {
		margin-top: 0.5rem;
	}

	.opciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.75rem;
		margin-top: 1rem;
	}

	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 23rem), 1fr));
		gap: 0 1.5rem;
		align-items: start;
	}

	.mensaje {
		display: grid;
		gap: 3px;
		margin: 0.9rem 0 0;
	}

	.mensaje > div {
		display: grid;
		grid-template-columns: 8.5rem 1fr;
		gap: 0.75rem;
		padding: 0.5rem 0.7rem;
		background: var(--fondo);
	}

	.mensaje dt {
		font-size: 0.875rem;
		font-weight: 600;
	}

	.mensaje dd {
		display: grid;
		margin: 0;
		font-size: 0.9rem;
		overflow-wrap: anywhere;
	}

	.mensaje dd.inicio {
		font-weight: 600;
	}

	.mensaje dd.apagado {
		color: var(--tinta-suave);
		font-size: 0.85rem;
	}

	.estado {
		--color: var(--host);
		--tinte: var(--host-tinte);
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.9rem;
		padding: 0.75rem 1rem;
		border-left: 6px solid var(--color);
		background: var(--tinte);
	}

	.estado.f3 {
		--color: var(--red);
		--tinte: var(--red-tinte);
	}

	.estado.f4 {
		--color: var(--subred);
		--tinte: var(--subred-tinte);
	}

	.estado.f5 {
		--color: var(--broadcast);
		--tinte: var(--broadcast-tinte);
	}

	.estado b {
		font-size: 2.25rem;
		line-height: 1;
	}

	.estado span {
		display: grid;
	}

	.estado strong {
		font-size: 1.15rem;
	}

	.porque {
		margin-top: 0.6rem;
	}

	.cable {
		margin: 0.75rem 0 0;
		padding: 0.8rem 1rem;
		border-radius: var(--radio);
		background: var(--tinta);
		color: #e6ebf3;
		font-size: 0.9rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.cable.cifrado {
		color: #8b98ad;
	}

	@media (max-width: 30rem) {
		.mensaje > div {
			grid-template-columns: 1fr;
			gap: 0.1rem;
		}
	}
</style>
