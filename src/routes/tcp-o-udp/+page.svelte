<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/tcpUdp';
	import { overTcp, overUdp, split } from '$lib/transport';

	const MAX_LENGTH = 32;

	let message = $state('HOLA, ¿ME OYES BIEN?');
	/** Trozos que se pierden, por posición. */
	let lostAt = $state<number[]>([2]);

	const t = $derived(messages[i18n.locale]);
	const chunks = $derived(split(message.slice(0, MAX_LENGTH)));
	const lost = $derived(chunks.map((_, i) => lostAt.includes(i)));
	const tcp = $derived(overTcp(chunks, lost));
	const udp = $derived(overUdp(chunks, lost));
	/** Los espacios se muestran con un punto para que se vean los trozos. */
	const show = (chunk: string) => chunk.replace(/ /g, '␣');

	function toggle(index: number) {
		lostAt = lostAt.includes(index) ? lostAt.filter((i) => i !== index) : [...lostAt, index];
	}
</script>

<ToolHeader id="tcpUdp" />

<section class="seccion">
	<label class="rotulo-campo" for="mensaje">{t.message} <Eli10Chip topic="split" /></label>
	<input
		id="mensaje"
		class="entrada-texto"
		type="text"
		maxlength={MAX_LENGTH}
		autocomplete="off"
		spellcheck="false"
		bind:value={message}
	/>
	<p class="suave ayuda">{t.messageHelp}</p>
	<Eli10Note topic="split" text={t.eli10.split} />
</section>

<section class="seccion">
	<p class="rotulo-campo">{t.lose} <Eli10Chip topic="loss" /></p>
	<div class="trozos">
		{#each chunks as chunk, i (i)}
			<label class="trozo" class:perdido={lost[i]}>
				<input type="checkbox" checked={lost[i]} onchange={() => toggle(i)} />
				<span class="mono texto">{show(chunk)}</span>
				<span class="estado">{t.chunk(i + 1)}: {lost[i] ? t.lost : t.arrives}</span>
			</label>
		{/each}
	</div>
	{#if tcp.retransmissions === 0}<p class="suave ayuda">{t.noneLost}</p>{/if}
	<Eli10Note topic="loss" text={t.eli10.loss} />
</section>

<div class="dos">
	<section class="seccion panel tcp">
		<h2>{t.tcp.heading} <Eli10Chip topic="tcp" /></h2>
		<p class="suave">{t.tcp.tagline}</p>
		<Eli10Note topic="tcp" text={t.eli10.tcp} />
		<ol class="registro">
			<li class="previo">SYN, SYN + ACK, ACK. {t.tcp.handshake}</li>
			{#each chunks as chunk, i (i)}
				<li class:fallo={lost[i]}>
					<span class="mono">{show(chunk)}</span>
					{lost[i] ? t.tcp.resent : t.tcp.sent}
				</li>
			{/each}
		</ol>
		<h3>{t.tcp.received}</h3>
		<p class="recibido mono">{tcp.received}</p>
		<p class="llamada bien">{t.tcp.complete}</p>
		<dl>
			<div><dt>{t.messagesOnWire}</dt><dd class="mono">{tcp.messages}</dd></div>
			<div><dt>{t.retransmissions}</dt><dd class="mono">{tcp.retransmissions}</dd></div>
		</dl>
	</section>

	<section class="seccion panel udp">
		<h2>{t.udp.heading} <Eli10Chip topic="udp" /></h2>
		<p class="suave">{t.udp.tagline}</p>
		<Eli10Note topic="udp" text={t.eli10.udp} />
		<ol class="registro">
			<li class="previo">{t.udp.handshake}</li>
			{#each chunks as chunk, i (i)}
				<li class:fallo={lost[i]}>
					<span class="mono">{show(chunk)}</span>
					{lost[i] ? t.udp.gone : t.udp.sent}
				</li>
			{/each}
		</ol>
		<h3>{t.udp.received}</h3>
		<p class="recibido mono">
			{#each udp.received as chunk, i (i)}{#if chunk === null}<span class="hueco">{'·'.repeat(chunks[i].length)}</span>{:else}{chunk}{/if}{/each}
		</p>
		<p class="llamada {udp.lost ? 'mal' : 'aviso'}">{udp.lost ? t.udp.gaps(udp.lost) : t.udp.complete}</p>
		<dl>
			<div><dt>{t.messagesOnWire}</dt><dd class="mono">{udp.messages}</dd></div>
			<div><dt>{t.retransmissions}</dt><dd class="mono">0</dd></div>
		</dl>
	</section>
</div>

<section class="seccion">
	<h2>{t.verdict.heading} <Eli10Chip topic="choose" /></h2>
	<Eli10Note topic="choose" text={t.eli10.choose} />
	<ul class="veredicto">
		<li>{t.verdict.tcp}</li>
		<li>{t.verdict.udp}</li>
	</ul>
</section>

<style>
	#mensaje {
		display: block;
		width: min(100%, 30rem);
		margin-top: 0.25rem;
	}

	.ayuda {
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}

	.trozos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}

	.trozo {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.1rem 0.5rem;
		padding: 0.5rem 0.75rem;
		border: 2px solid var(--linea);
		border-radius: var(--radio);
		background: var(--superficie);
		cursor: pointer;
	}

	.trozo .texto {
		font-size: 1.15rem;
		font-weight: 600;
		white-space: pre;
	}

	.trozo .estado {
		grid-column: 1 / -1;
		color: var(--tinta-suave);
		font-size: 0.8rem;
	}

	.trozo.perdido {
		border-color: var(--error);
		background: var(--broadcast-tinte);
	}

	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 0 1.5rem;
		align-items: start;
	}

	.panel.tcp {
		border-top: 6px solid var(--red);
	}

	.panel.udp {
		border-top: 6px solid var(--subred);
	}

	.registro {
		display: grid;
		gap: 0.35rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.95rem;
	}

	.registro li {
		padding-left: 0.6rem;
		border-left: 3px solid var(--host);
	}

	.registro li.previo {
		border-left-color: var(--linea);
		color: var(--tinta-suave);
	}

	.registro li.fallo {
		border-left-color: var(--error);
	}

	.registro .mono {
		margin-right: 0.4rem;
		font-weight: 600;
		white-space: pre;
	}

	h3 {
		margin-top: 1.25rem;
		font-size: 0.95rem;
		font-weight: 650;
	}

	.recibido {
		margin: 0.3rem 0 0.75rem;
		padding: 0.6rem 0.8rem;
		border-radius: var(--radio);
		background: var(--fondo);
		font-size: 1.15rem;
		font-weight: 600;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.hueco {
		color: var(--error);
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		margin: 1rem 0 0;
	}

	dt {
		font-size: 0.875rem;
		font-weight: 600;
	}

	dd {
		margin: 0;
		font-size: 1.4rem;
		font-weight: 600;
	}

	.veredicto {
		display: grid;
		gap: 0.5rem;
		max-width: 75ch;
		margin: 0.6rem 0 0;
		padding-left: 1.2rem;
	}
</style>
