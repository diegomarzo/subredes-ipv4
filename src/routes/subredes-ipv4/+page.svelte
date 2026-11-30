<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import BitGrid from '$lib/components/BitGrid.svelte';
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
		{ label: 'Red doméstica', ip: '192.168.1.34', prefix: 24, borrowed: 0 },
		{ label: 'Oficina en 4 subredes', ip: '192.168.20.77', prefix: 24, borrowed: 2 },
		{ label: 'Campus en 8 subredes', ip: '172.16.100.9', prefix: 16, borrowed: 3 },
		{ label: 'Enlace punto a punto', ip: '10.0.0.5', prefix: 30, borrowed: 0 }
	];

	let ip = $state(parseIp('192.168.20.77')!);
	let ipText = $state('192.168.20.77');
	let prefix = $state(24);
	let borrowed = $state(2);
	let otherText = $state('');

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

	const number = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });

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
		const query = `?ip=${formatIp(ip)}&prefijo=${prefix}&prestados=${borrowed}`;
		if (routerReady) replaceState(query, {});
	});
</script>

<svelte:head>
	<title>Subredes IPv4 | Fundamentos de Redes</title>
</svelte:head>

<h1>Subredes IPv4</h1>

<section class="entrada" aria-label="Dirección y máscara">
	<label class="campo ip">
		<span>Dirección IP</span>
		<input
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
	</label>
	<span class="barra mono" aria-hidden="true">/</span>
	<label class="campo prefijo">
		<span>Prefijo CIDR</span>
		<input
			class="mono"
			type="number"
			min="0"
			max="32"
			value={prefix}
			oninput={(e) => e.currentTarget.value !== '' && setPrefix(e.currentTarget.valueAsNumber)}
		/>
	</label>
	<label class="campo mascara">
		<span>Máscara de red</span>
		<select class="mono" value={prefix} onchange={(e) => setPrefix(Number(e.currentTarget.value))}>
			{#each { length: 33 }, p (p)}
				<option value={p}>{formatIp(maskFromPrefix(p))}</option>
			{/each}
		</select>
	</label>
	<div class="ejemplos">
		<span>Ejemplos</span>
		{#each examples as example (example.label)}
			<button type="button" onclick={() => load(example)}>{example.label}</button>
		{/each}
	</div>
	{#if ipInvalid}
		<p class="error" id="ip-error">
			Escribe cuatro números entre 0 y 255 separados por puntos, por ejemplo 192.168.1.10. Se
			mantiene la última dirección válida: {formatIp(ip)}.
		</p>
	{/if}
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

<section class="dividir" aria-label="Dividir en subredes">
	<h2>Dividir la red {formatIp(parent.network)}/{prefix} en</h2>
	{#if maxBorrowed === 0}
		<p class="nota">Con un prefijo /{prefix} no quedan bits de host suficientes para crear subredes.</p>
	{:else}
		<div class="opciones" role="group" aria-label="Número de subredes">
			{#each { length: maxBorrowed + 1 }, b (b)}
				<button type="button" aria-pressed={borrowed === b} onclick={() => (borrowed = b)}>
					{b === 0 ? 'Sin dividir' : 2 ** b}
				</button>
			{/each}
		</div>
		{#if borrowed > 0}
			<p class="formula">
				<span class="mono">2<sup>{borrowed}</sup> = {2 ** borrowed}</span> subredes iguales con máscara
				<span class="mono">/{effective}</span>
			</p>
		{/if}
	{/if}
</section>

<section class="resultado">
	<h2>
		{#if borrowed > 0}
			La subred de <span class="mono">{formatIp(ip)}</span>
		{:else}
			La red de <span class="mono">{formatIp(ip)}</span>
		{/if}
	</h2>

	{#if role === 'red'}
		<p class="aviso">
			{formatIp(ip)} es la dirección de red: identifica a la red completa y no se puede asignar a un
			equipo.
		</p>
	{:else if role === 'broadcast'}
		<p class="aviso">
			{formatIp(ip)} es la dirección de broadcast: llega a todos los equipos de la red y no se puede
			asignar a uno solo.
		</p>
	{:else if effective === 31}
		<p class="aviso">
			Un /31 solo tiene 2 direcciones. Se usa en enlaces punto a punto entre routers, sin dirección de
			red ni de broadcast (RFC 3021).
		</p>
	{:else if effective === 32}
		<p class="aviso">Un /32 identifica una única dirección: un solo equipo, sin red alrededor.</p>
	{/if}

	<div class="anatomia" aria-hidden="true">
		{#if hasGateway}
			<div class="tramo red"><b>Red</b><span class="mono">{formatIp(current.network)}</span></div>
			<div class="tramo puerta">
				<b>Puerta de enlace</b><span class="mono">{formatIp(current.firstHost)}</span>
			</div>
			<div class="tramo hosts">
				<b>Resto de equipos</b>
				<span class="mono">
					{#if current.hosts > 2}
						{formatIp(current.firstHost + 1)} a {formatIp(current.lastHost)}
					{:else if current.hosts === 2}
						{formatIp(current.lastHost)}
					{:else}
						ninguno
					{/if}
				</span>
			</div>
			<div class="tramo broadcast">
				<b>Broadcast</b><span class="mono">{formatIp(current.broadcast)}</span>
			</div>
		{:else}
			<div class="tramo hosts">
				<b>Equipos</b>
				<span class="mono">
					{formatIp(current.firstHost)}{effective === 31 ? ` y ${formatIp(current.lastHost)}` : ''}
				</span>
			</div>
		{/if}
	</div>

	<dl>
		<div>
			<dt>Dirección de red</dt>
			<dd class="mono">{formatIp(current.network)}/{effective}</dd>
			<dd class="detalle">Todos los bits de host a 0</dd>
		</div>
		<div>
			<dt>Máscara de red</dt>
			<dd class="mono">{formatIp(current.mask)}</dd>
			<dd class="detalle">{effective} unos seguidos de {32 - effective} ceros</dd>
		</div>
		<div>
			<dt>Puerta de enlace habitual</dt>
			<dd class="mono">{hasGateway ? formatIp(current.firstHost) : 'No aplica'}</dd>
			<dd class="detalle">
				Por convenio, el router recibe la primera dirección utilizable. Podría ser cualquier otra.
			</dd>
		</div>
		<div>
			<dt>Rango de equipos</dt>
			<dd class="mono rango">{formatIp(current.firstHost)} a {formatIp(current.lastHost)}</dd>
			<dd class="detalle">Direcciones que se pueden asignar</dd>
		</div>
		<div>
			<dt>Dirección de broadcast</dt>
			<dd class="mono">{hasGateway ? formatIp(current.broadcast) : 'No aplica'}</dd>
			<dd class="detalle">Todos los bits de host a 1</dd>
		</div>
		<div>
			<dt>Equipos posibles</dt>
			<dd class="mono">{number.format(current.hosts)}</dd>
			<dd class="detalle mono">
				2<sup>{32 - effective}</sup>{hasGateway ? ' − 2' : ''} = {number.format(current.hosts)}
			</dd>
		</div>
		<div>
			<dt>Tipo de dirección</dt>
			<dd>{kind.name}</dd>
			<dd class="detalle">{kind.detail}</dd>
		</div>
		<div>
			<dt>Clase histórica</dt>
			<dd>Clase {addressClass.letter}</dd>
			<dd class="detalle">
				{#if addressClass.defaultPrefix}
					Máscara por defecto /{addressClass.defaultPrefix}. Hoy se usa CIDR.
				{:else}
					Sin máscara por defecto
				{/if}
			</dd>
		</div>
	</dl>
</section>

{#if borrowed > 0}
	<section class="subredes">
		<h2>Las {2 ** borrowed} subredes de {formatIp(parent.network)}/{prefix}</h2>
		<p class="nota">Pulsa una subred para llevar la dirección IP a ella.</p>

		<div class="mapa">
			{#each subnets as subnet, i (subnet.network)}
				<button
					type="button"
					class="mono"
					class:actual={contains(subnet, ip)}
					title="{formatIp(subnet.network)}/{subnet.prefix}"
					aria-label="Subred {i + 1}: {formatIp(subnet.network)}/{subnet.prefix}"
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
						<th>N.º</th>
						<th>Dirección de red</th>
						<th>Puerta de enlace</th>
						<th>Último equipo</th>
						<th>Broadcast</th>
					</tr>
				</thead>
				<tbody class="mono">
					{#each subnets as subnet, i (subnet.network)}
						<tr class:actual={contains(subnet, ip)}>
							<td>{i + 1}</td>
							<td>
								<button type="button" onclick={() => moveTo(subnet)}>
									{formatIp(subnet.network)}/{subnet.prefix}
								</button>
							</td>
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
	<h2>¿Entrega directa o por la puerta de enlace?</h2>
	<p class="nota">
		Un equipo compara la red del destino con la suya. Si coinciden, entrega directamente; si no, envía
		el paquete a su puerta de enlace.
	</p>
	<label class="campo">
		<span>Dirección IP de destino</span>
		<input
			class="mono"
			type="text"
			inputmode="decimal"
			autocomplete="off"
			spellcheck="false"
			placeholder={formatIp(current.lastHost)}
			bind:value={otherText}
		/>
	</label>
	{#if other !== null}
		{#if contains(current, other)}
			<p class="veredicto misma">
				<b>Misma red.</b>
				{formatIp(other)} también pertenece a {formatIp(current.network)}/{effective}.
				{formatIp(ip)} pregunta por ARP la MAC del destino y le entrega la trama directamente, sin pasar
				por el router.
			</p>
		{:else}
			<p class="veredicto otra">
				<b>Otra red.</b>
				{formatIp(other)} pertenece a {formatIp(subnetOf(other, effective).network)}/{effective}, no a
				{formatIp(current.network)}/{effective}.
				{formatIp(ip)} pregunta por ARP la MAC de su puerta de enlace y le envía el paquete para que el
				router lo encamine.
			</p>
		{/if}
	{:else if otherText.trim() !== ''}
		<p class="error">Escribe una dirección completa, por ejemplo {formatIp(current.lastHost)}.</p>
	{/if}
</section>

<style>
	h1 {
		margin-top: 1rem;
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

	.campo > span {
		font-size: 0.875rem;
		font-weight: 600;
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
