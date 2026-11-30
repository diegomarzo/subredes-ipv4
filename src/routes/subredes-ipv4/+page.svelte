<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import BitGrid from '$lib/components/BitGrid.svelte';
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import { eli10 } from '$lib/eli10.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import {
		classOf,
		contains,
		formatIp,
		kindOf,
		maskFromPrefix,
		parseIp,
		roleOf,
		splitSubnets,
		subnetOf,
		toggleBit,
		type Subnet
	} from '$lib/ipv4';

	/** Como máximo 8 bits prestados (256 subredes) y sin pasar de /30. */
	const MAX_BORROWED = 8;
	const MAX_SUBNET_PREFIX = 30;

	const examples = [
		{ id: 'home', ip: '192.168.1.34', prefix: 24, borrowed: 0 },
		{ id: 'office', ip: '192.168.20.77', prefix: 24, borrowed: 2 },
		{ id: 'campus', ip: '172.16.100.9', prefix: 16, borrowed: 3 },
		{ id: 'p2p', ip: '10.0.0.5', prefix: 30, borrowed: 0 }
	] as const;

	let ip = $state(parseIp('192.168.20.77')!);
	let ipText = $state('192.168.20.77');
	let prefix = $state(24);
	let borrowed = $state(2);
	let otherText = $state('');

	const t = $derived(i18n.t.subnets);
	const ipInvalid = $derived(parseIp(ipText.split('/')[0]) === null);
	const maxBorrowed = $derived(Math.max(0, Math.min(MAX_BORROWED, MAX_SUBNET_PREFIX - prefix)));
	const effective = $derived(prefix + borrowed);
	const parent = $derived(subnetOf(ip, prefix));
	const current = $derived(subnetOf(ip, effective));
	const subnets = $derived(borrowed > 0 ? splitSubnets(ip, prefix, borrowed) : []);
	const role = $derived(roleOf(ip, current));
	const kind = $derived(kindOf(ip));
	const addressClass = $derived(classOf(ip));
	const other = $derived(parseIp(otherText));
	const hasGateway = $derived(effective <= 30);
	const number = $derived(new Intl.NumberFormat(i18n.t.numberLocale, { useGrouping: 'always' }));

	const cidr = (subnet: Subnet) => `${formatIp(subnet.network)}/${subnet.prefix}`;

	function setIp(value: number) {
		ip = value;
		ipText = formatIp(value);
	}

	function setPrefix(value: number) {
		prefix = Math.max(0, Math.min(32, Math.round(value) || 0));
		borrowed = Math.min(borrowed, Math.max(0, Math.min(MAX_BORROWED, MAX_SUBNET_PREFIX - prefix)));
	}

	/** Acepta también «192.168.1.10/24» para pegar una dirección con su prefijo. */
	function typeIp(text: string) {
		ipText = text;
		const [address, suffix] = text.split('/');
		const parsed = parseIp(address);
		if (parsed === null) return;
		ip = parsed;
		// El texto no se reescribe hasta salir del campo, para no interrumpir mientras se teclea.
		if (suffix !== undefined && /^\d{1,2}$/.test(suffix.trim()) && Number(suffix) <= 32) {
			setPrefix(Number(suffix));
		}
	}

	function load(example: (typeof examples)[number]) {
		setIp(parseIp(example.ip)!);
		setPrefix(example.prefix);
		borrowed = example.borrowed;
	}

	/** Lleva la dirección a otra subred conservando sus bits de host. */
	function moveTo(subnet: Subnet) {
		setIp((subnet.network | (ip & subnet.wildcard)) >>> 0);
	}

	// El estado viaja en la URL para poder compartir un ejercicio concreto.
	let routerReady = $state(false);

	afterNavigate(() => {
		const params = page.url.searchParams;
		const fromUrl = parseIp(params.get('ip') ?? '');
		if (fromUrl !== null) setIp(fromUrl);
		if (params.has('prefijo')) setPrefix(Number(params.get('prefijo')));
		if (params.has('prestados')) {
			const wanted = Math.max(0, Math.round(Number(params.get('prestados'))) || 0);
			borrowed = Math.min(wanted, Math.max(0, Math.min(MAX_BORROWED, MAX_SUBNET_PREFIX - prefix)));
		}
		routerReady = true;
	});

	$effect(() => {
		const query = `?ip=${formatIp(ip)}&prefijo=${prefix}&prestados=${borrowed}&lang=${i18n.locale}`;
		if (routerReady) replaceState(query, {});
	});
</script>

<svelte:head>
	<title>{i18n.t.tools.subnets.title} | {i18n.t.site.name}</title>
</svelte:head>

<div class="cabecera">
	<h1>{i18n.t.tools.subnets.title}</h1>
	<button
		type="button"
		class="todas"
		aria-pressed={eli10.allOpen}
		onclick={() => eli10.setAll(!eli10.allOpen)}
	>
		{eli10.allOpen ? i18n.t.eli10.hideAll : i18n.t.eli10.showAll}
	</button>
</div>
<p class="nota">{i18n.t.eli10.hint}</p>

<section class="entrada" aria-label="{t.fields.ip}, {t.fields.mask}">
	<div class="campo ip">
		<span class="etiqueta"><label for="campo-ip">{t.fields.ip}</label> <Eli10Chip topic="ip" /></span>
		<input
			id="campo-ip"
			class="mono"
			type="text"
			inputmode="decimal"
			autocomplete="off"
			spellcheck="false"
			value={ipText}
			aria-invalid={ipInvalid}
			aria-describedby={ipInvalid ? 'ip-error' : undefined}
			oninput={(e) => typeIp(e.currentTarget.value)}
			onblur={() => (ipText = formatIp(ip))}
		/>
	</div>
	<span class="barra mono" aria-hidden="true">/</span>
	<div class="campo prefijo">
		<span class="etiqueta">
			<label for="campo-prefijo">{t.fields.prefix}</label>
			<Eli10Chip topic="prefix" />
		</span>
		<input
			id="campo-prefijo"
			class="mono"
			type="number"
			min="0"
			max="32"
			value={prefix}
			oninput={(e) => e.currentTarget.value !== '' && setPrefix(e.currentTarget.valueAsNumber)}
		/>
	</div>
	<div class="campo mascara">
		<span class="etiqueta">
			<label for="campo-mascara">{t.fields.mask}</label>
			<Eli10Chip topic="mask" />
		</span>
		<select
			id="campo-mascara"
			class="mono"
			value={prefix}
			onchange={(e) => setPrefix(Number(e.currentTarget.value))}
		>
			{#each { length: 33 }, p (p)}
				<option value={p}>{formatIp(maskFromPrefix(p))}</option>
			{/each}
		</select>
	</div>
	<div class="ejemplos">
		<span>{t.fields.examples}</span>
		{#each examples as example (example.id)}
			<button type="button" onclick={() => load(example)}>
				{t.fields.exampleLabels[example.id]}
			</button>
		{/each}
	</div>
	{#if ipInvalid}
		<p class="error" id="ip-error">{t.fields.ipError(formatIp(ip))}</p>
	{/if}
	<div class="notas">
		<Eli10Note topic="ip" />
		<Eli10Note topic="prefix" />
		<Eli10Note topic="mask" />
	</div>
</section>

<BitGrid
	{ip}
	{prefix}
	{borrowed}
	{maxBorrowed}
	onToggleBit={(index) => setIp(toggleBit(ip, index))}
	onPrefix={setPrefix}
	onBorrowed={(value) => (borrowed = value)}
/>

<section class="dividir">
	<h2>{t.split.heading(cidr(parent))} <Eli10Chip topic="split" /></h2>
	<Eli10Note topic="split" />
	{#if maxBorrowed === 0}
		<p class="nota">{t.split.unavailable(prefix)}</p>
	{:else}
		<div class="opciones" role="group" aria-label={t.split.groupLabel}>
			{#each { length: maxBorrowed + 1 }, b (b)}
				<button type="button" aria-pressed={borrowed === b} onclick={() => (borrowed = b)}>
					{b === 0 ? t.split.noSplit : 2 ** b}
				</button>
			{/each}
		</div>
		{#if borrowed > 0}
			<p class="formula">
				<span class="mono">2<sup>{borrowed}</sup> = {2 ** borrowed}</span>
				{t.split.equalSubnets}
				<span class="mono">/{effective}</span>
			</p>
		{/if}
	{/if}
</section>

<section class="resultado">
	<h2>
		{borrowed > 0 ? t.result.headingSubnet : t.result.headingNetwork}
		<span class="mono">{formatIp(ip)}</span>
		<Eli10Chip topic="subnet" />
	</h2>
	<Eli10Note topic="subnet" />

	{#if role === 'red'}
		<p class="aviso">{t.result.warnNetwork(formatIp(ip))}</p>
	{:else if role === 'broadcast'}
		<p class="aviso">{t.result.warnBroadcast(formatIp(ip))}</p>
	{:else if effective === 31}
		<p class="aviso">{t.result.warn31}</p>
	{:else if effective === 32}
		<p class="aviso">{t.result.warn32}</p>
	{/if}

	<div class="anatomia" aria-hidden="true">
		{#if hasGateway}
			<div class="tramo red">
				<b>{t.result.strip.network}</b><span class="mono">{formatIp(current.network)}</span>
			</div>
			<div class="tramo puerta">
				<b>{t.result.strip.gateway}</b><span class="mono">{formatIp(current.firstHost)}</span>
			</div>
			<div class="tramo hosts">
				<b>{t.result.strip.rest}</b>
				<span class="mono">
					{#if current.hosts > 2}
						{formatIp(current.firstHost + 1)} {t.result.to} {formatIp(current.lastHost)}
					{:else if current.hosts === 2}
						{formatIp(current.lastHost)}
					{:else}
						{t.result.strip.none}
					{/if}
				</span>
			</div>
			<div class="tramo broadcast">
				<b>{t.result.strip.broadcast}</b><span class="mono">{formatIp(current.broadcast)}</span>
			</div>
		{:else}
			<div class="tramo hosts">
				<b>{t.result.strip.hosts}</b>
				<span class="mono">
					{formatIp(current.firstHost)}{effective === 31
						? ` ${t.result.and} ${formatIp(current.lastHost)}`
						: ''}
				</span>
			</div>
		{/if}
	</div>

	<dl>
		<div>
			<dt>{t.result.network.term} <Eli10Chip topic="network" /></dt>
			<dd class="mono">{cidr(current)}</dd>
			<dd class="detalle">{t.result.network.detail}</dd>
			<dd class="eli"><Eli10Note topic="network" /></dd>
		</div>
		<div>
			<dt>{t.result.mask.term} <Eli10Chip topic="mask" /></dt>
			<dd class="mono">{formatIp(current.mask)}</dd>
			<dd class="detalle">{t.result.mask.detail(effective, 32 - effective)}</dd>
			<dd class="eli"><Eli10Note topic="mask" /></dd>
		</div>
		<div>
			<dt>{t.result.gateway.term} <Eli10Chip topic="gateway" /></dt>
			<dd class="mono">{hasGateway ? formatIp(current.firstHost) : t.result.notApplicable}</dd>
			<dd class="detalle">{t.result.gateway.detail}</dd>
			<dd class="eli"><Eli10Note topic="gateway" /></dd>
		</div>
		<div>
			<dt>{t.result.range.term} <Eli10Chip topic="range" /></dt>
			<dd class="mono rango">
				{formatIp(current.firstHost)}
				{t.result.to}
				{formatIp(current.lastHost)}
			</dd>
			<dd class="detalle">{t.result.range.detail}</dd>
			<dd class="eli"><Eli10Note topic="range" /></dd>
		</div>
		<div>
			<dt>{t.result.broadcast.term} <Eli10Chip topic="broadcast" /></dt>
			<dd class="mono">{hasGateway ? formatIp(current.broadcast) : t.result.notApplicable}</dd>
			<dd class="detalle">{t.result.broadcast.detail}</dd>
			<dd class="eli"><Eli10Note topic="broadcast" /></dd>
		</div>
		<div>
			<dt>{t.result.hosts.term} <Eli10Chip topic="hosts" /></dt>
			<dd class="mono">{number.format(current.hosts)}</dd>
			<dd class="detalle mono">
				2<sup>{32 - effective}</sup>{hasGateway ? ' − 2' : ''} = {number.format(current.hosts)}
			</dd>
			<dd class="eli"><Eli10Note topic="hosts" /></dd>
		</div>
		<div>
			<dt>{t.result.kind.term} <Eli10Chip topic="kind" /></dt>
			<dd>{t.result.kind.names[kind.id]}</dd>
			<dd class="detalle">{t.result.kind.details[kind.id](kind.range ?? '')}</dd>
			<dd class="eli"><Eli10Note topic="kind" /></dd>
		</div>
		<div>
			<dt>{t.result.class.term} <Eli10Chip topic="class" /></dt>
			<dd>{t.result.class.value(addressClass.letter)}</dd>
			<dd class="detalle">
				{addressClass.defaultPrefix
					? t.result.class.withDefault(addressClass.defaultPrefix)
					: t.result.class.withoutDefault}
			</dd>
			<dd class="eli"><Eli10Note topic="class" /></dd>
		</div>
	</dl>
</section>

{#if borrowed > 0}
	<section class="subredes">
		<h2>{t.list.heading(2 ** borrowed, cidr(parent))} <Eli10Chip topic="subnetList" /></h2>
		<Eli10Note topic="subnetList" />
		<p class="nota">{t.list.hint}</p>

		<div class="mapa">
			{#each subnets as subnet, i (subnet.network)}
				<button
					type="button"
					class="mono"
					class:actual={contains(subnet, ip)}
					title={cidr(subnet)}
					aria-label={t.list.subnetLabel(i + 1, cidr(subnet))}
					onclick={() => moveTo(subnet)}
				>
					{#if subnets.length <= 8}{formatIp(subnet.network)}{/if}
				</button>
			{/each}
		</div>
		<div class="extremos mono" aria-hidden="true">
			<span>{formatIp(parent.network)}</span><span>{formatIp(parent.broadcast)}</span>
		</div>

		<div class="tabla">
			<table>
				<thead>
					<tr>
						<th>{t.list.columns.number}</th>
						<th>{t.list.columns.network}</th>
						<th>{t.list.columns.gateway}</th>
						<th>{t.list.columns.last}</th>
						<th>{t.list.columns.broadcast}</th>
					</tr>
				</thead>
				<tbody class="mono">
					{#each subnets as subnet, i (subnet.network)}
						<tr class:actual={contains(subnet, ip)}>
							<td>{i + 1}</td>
							<td><button type="button" onclick={() => moveTo(subnet)}>{cidr(subnet)}</button></td>
							<td>{formatIp(subnet.firstHost)}</td>
							<td>{formatIp(subnet.lastHost)}</td>
							<td>{formatIp(subnet.broadcast)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
{/if}

<section class="alcance">
	<h2>{t.delivery.heading} <Eli10Chip topic="delivery" /></h2>
	<Eli10Note topic="delivery" />
	<p class="nota">{t.delivery.intro}</p>
	<div class="campo">
		<label class="etiqueta" for="campo-destino">{t.delivery.destination}</label>
		<input
			id="campo-destino"
			class="mono"
			type="text"
			inputmode="decimal"
			autocomplete="off"
			spellcheck="false"
			placeholder={formatIp(current.lastHost)}
			bind:value={otherText}
		/>
	</div>
	{#if other !== null}
		{#if contains(current, other)}
			<p class="veredicto misma">
				<b>{t.delivery.sameLead}</b>
				{t.delivery.same(formatIp(other), cidr(current), formatIp(ip))}
			</p>
		{:else}
			<p class="veredicto otra">
				<b>{t.delivery.otherLead}</b>
				{t.delivery.other(
					formatIp(other),
					cidr(subnetOf(other, effective)),
					cidr(current),
					formatIp(ip)
				)}
			</p>
		{/if}
	{:else if otherText.trim() !== ''}
		<p class="error">{t.delivery.error(formatIp(current.lastHost))}</p>
	{/if}
</section>

<style>
	.cabecera {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.5rem;
		margin-top: 1rem;
	}

	.todas {
		padding: 0.4rem 0.9rem;
		border: 1px solid var(--nota-borde);
		border-radius: 999px;
		background: var(--superficie);
		font-size: 0.95rem;
		font-weight: 600;
	}

	.todas:hover,
	.todas[aria-pressed='true'] {
		background: var(--nota);
	}

	h1 {
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		font-weight: 650;
	}

	h2 {
		font-size: 1.35rem;
		font-weight: 650;
	}

	section {
		margin-top: 2.5rem;
	}

	.nota {
		max-width: 75ch;
		margin-top: 0.35rem;
		color: var(--tinta-suave);
	}

	.error {
		flex-basis: 100%;
		margin-top: 0.5rem;
		color: var(--error);
	}

	/* Entrada */

	.entrada {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.75rem;
		margin: 1.25rem 0 1rem;
	}

	.campo {
		display: grid;
		gap: 0.25rem;
	}

	.etiqueta {
		font-size: 0.875rem;
		font-weight: 600;
	}

	.notas {
		flex-basis: 100%;
	}

	.notas:empty {
		display: none;
	}

	.campo input,
	.campo select {
		height: 3.25rem;
		padding: 0 0.75rem;
		border: 2px solid var(--tinta);
		border-radius: var(--radio);
		background: var(--superficie);
		font-size: 1.5rem;
		font-weight: 500;
	}

	.campo input[aria-invalid='true'] {
		border-color: var(--error);
	}

	.ip input {
		width: calc(15ch + 1.75rem);
	}

	.prefijo input {
		width: 5.5rem;
	}

	.mascara select {
		font-size: 1.15rem;
	}

	.barra {
		padding-bottom: 0.55rem;
		font-size: 1.75rem;
		color: var(--tinta-suave);
	}

	.ejemplos {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-left: auto;
		font-size: 0.9rem;
	}

	.ejemplos span {
		margin-right: 0.25rem;
		color: var(--tinta-suave);
	}

	.ejemplos button,
	.opciones button {
		padding: 0.35rem 0.75rem;
		border: 1px solid var(--linea);
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.ejemplos button:hover,
	.opciones button:hover {
		border-color: var(--tinta);
	}

	/* Dividir */

	.dividir {
		margin-top: 1.5rem;
	}

	.opciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 0.75rem;
	}

	.opciones button {
		min-width: 3rem;
		font-family: var(--mono);
		font-weight: 500;
	}

	.opciones button[aria-pressed='true'] {
		border-color: var(--subred);
		background: var(--subred);
		color: #fff;
	}

	.formula {
		margin-top: 0.75rem;
	}

	/* Resultado */

	.aviso {
		max-width: 75ch;
		margin-top: 0.75rem;
		padding: 0.6rem 0.9rem;
		border-left: 4px solid var(--broadcast);
		background: var(--broadcast-tinte);
	}

	.anatomia {
		display: flex;
		margin-top: 1rem;
		border-radius: var(--radio);
		overflow: hidden;
	}

	.tramo {
		display: grid;
		gap: 0.1rem;
		min-width: 0;
		padding: 0.6rem 0.85rem;
		color: #fff;
		font-size: 0.9rem;
	}

	.tramo span {
		font-size: 0.95rem;
		overflow-wrap: anywhere;
	}

	.tramo.red {
		background: var(--red);
	}

	.tramo.puerta {
		background: var(--host);
		border-right: 2px dashed var(--host-tinte);
	}

	.tramo.hosts {
		flex: 1;
		background: var(--host);
	}

	.tramo.broadcast {
		background: var(--broadcast);
	}

	dl {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
		gap: 1.5rem 2rem;
		margin: 1.5rem 0 0;
	}

	dt {
		font-size: 0.875rem;
		font-weight: 600;
	}

	dd {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 500;
	}

	dd.rango {
		font-size: 1.05rem;
		line-height: 1.75;
	}

	dd.eli {
		font-size: inherit;
	}

	dd.detalle {
		color: var(--tinta-suave);
		font-size: 0.875rem;
		font-weight: 400;
	}

	/* Subredes */

	.mapa {
		display: flex;
		gap: 2px;
		margin-top: 1rem;
	}

	.mapa button {
		flex: 1;
		min-width: 0;
		height: 3rem;
		padding: 0;
		border: 0;
		border-radius: 2px;
		background: var(--subred-tinte);
		font-size: 0.8rem;
		overflow: hidden;
	}

	.mapa button:hover {
		box-shadow: inset 0 0 0 2px var(--subred);
	}

	.mapa button.actual {
		background: var(--subred);
		color: #fff;
		font-weight: 600;
	}

	.extremos {
		display: flex;
		justify-content: space-between;
		margin-top: 0.25rem;
		color: var(--tinta-suave);
		font-size: 0.8rem;
	}

	.tabla {
		max-height: 26rem;
		margin-top: 1.25rem;
		border-radius: var(--radio);
		background: var(--superficie);
		overflow: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		white-space: nowrap;
	}

	th,
	td {
		padding: 0.5rem 1rem;
		text-align: left;
	}

	th {
		position: sticky;
		top: 0;
		background: var(--superficie);
		box-shadow: inset 0 -2px 0 var(--tinta);
		font-size: 0.875rem;
		font-weight: 600;
	}

	tbody tr + tr td {
		border-top: 1px solid var(--linea);
	}

	tr.actual td {
		background: var(--subred-tinte);
		font-weight: 600;
	}

	td button {
		padding: 0;
		border: 0;
		background: none;
		font-weight: inherit;
		text-decoration: underline;
		text-decoration-color: var(--subred);
		text-underline-offset: 3px;
	}

	/* Alcance */

	.alcance .campo {
		max-width: 16rem;
		margin-top: 1rem;
	}

	.alcance .campo input {
		width: 100%;
	}

	.alcance input::placeholder {
		color: var(--linea);
	}

	.veredicto {
		max-width: 75ch;
		margin-top: 1rem;
		padding: 0.75rem 1rem;
		border-left: 4px solid var(--host);
		background: var(--host-tinte);
	}

	.veredicto.otra {
		border-left-color: var(--subred);
		background: var(--subred-tinte);
	}

	@media (max-width: 40rem) {
		.ejemplos {
			margin-left: 0;
		}

		.campo input,
		.campo select {
			font-size: 1.2rem;
		}

		.anatomia {
			flex-direction: column;
		}

		.tramo.puerta {
			border-right: 0;
			border-bottom: 2px dashed var(--host-tinte);
		}
	}
</style>
