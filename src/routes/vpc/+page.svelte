<script lang="ts">
	import Eli10Chip from '$lib/components/Eli10Chip.svelte';
	import Eli10Note from '$lib/components/Eli10Note.svelte';
	import ToolHeader from '$lib/components/ToolHeader.svelte';
	import { i18n } from '$lib/i18n/index.svelte';
	import { messages } from '$lib/i18n/tools/vpc';
	import { dataIsPublic, evaluateVpc, RECOMMENDED, webIsPublic, type VpcConfig } from '$lib/vpc';

	const GROUPS: { id: 'internet' | 'routes' | 'security'; keys: (keyof VpcConfig)[] }[] = [
		{ id: 'internet', keys: ['igw', 'nat'] },
		{ id: 'routes', keys: ['webRouteToIgw', 'dataRouteToNat', 'dataRouteToIgw'] },
		{ id: 'security', keys: ['naclWebHttps', 'sgWebHttps', 'sgDataFromWeb'] }
	];
	const GROUP_TOPIC = { internet: 'igw', routes: 'subnets', security: 'securityGroup' } as const;

	let config = $state<VpcConfig>({ ...RECOMMENDED });

	const t = $derived(messages[i18n.locale]);
	const checks = $derived(evaluateVpc(config));
	const wrong = $derived(checks.filter((check) => check.passes !== check.shouldPass).length);
	const webPublic = $derived(webIsPublic(config));
	const dataPublic = $derived(dataIsPublic(config));
	const allowed = (ok: boolean) => (ok ? t.diagram.allowed : t.diagram.blocked);
</script>

<ToolHeader id="vpc" />

<div class="principal">
	<section class="seccion panel ajustes">
		<h2>{t.settings.heading}</h2>
		{#each GROUPS as group (group.id)}
			<fieldset>
				<legend>{t.settings.groups[group.id]} <Eli10Chip topic={GROUP_TOPIC[group.id]} /></legend>
				<Eli10Note topic={GROUP_TOPIC[group.id]} text={t.eli10[GROUP_TOPIC[group.id]]} />
				{#each group.keys as key (key)}
					<label><input type="checkbox" bind:checked={config[key]} /> <span>{t.settings[key]}</span></label>
				{/each}
			</fieldset>
		{/each}
		<button type="button" class="boton" onclick={() => (config = { ...RECOMMENDED })}>{t.settings.reset}</button>
	</section>

	<section class="seccion diagrama-vpc">
		<p class="exterior">{t.diagram.internet}</p>
		<p class="puerta" class:falta={!config.igw}>
			{t.diagram.igw}{config.igw ? '' : `: ${t.diagram.missing}`}
		</p>
		<div class="vpc">
			<h2>{t.diagram.vpc} <span class="mono">10.0.0.0/16</span> <Eli10Chip topic="vpc" /></h2>
			<Eli10Note topic="vpc" text={t.eli10.vpc} />
			<div class="subredes">
				<div class="subred" class:publica={webPublic}>
					<h3>
						{t.diagram.web} <span class="mono">10.0.1.0/24</span>
						<b class="tipo">{webPublic ? t.diagram.public : t.diagram.private}</b>
					</h3>
					<p class="detalle">
						{t.diagram.routes}: <span class="mono">10.0.0.0/16 → {t.diagram.local}</span>{#if config.webRouteToIgw}, <span class="mono">0.0.0.0/0 → {t.diagram.igw}</span>{/if}
					</p>
					<p class="detalle">
						{t.diagram.acl} <Eli10Chip topic="nacl" />: {t.diagram.https}, <b>{allowed(config.naclWebHttps)}</b>
					</p>
					<Eli10Note topic="nacl" text={t.eli10.nacl} />
					<div class="instancia">
						<b>{t.diagram.webServer}</b> <span class="mono">10.0.1.10</span>
						<p class="detalle">{t.diagram.securityGroup}: {t.diagram.https}, <b>{allowed(config.sgWebHttps)}</b></p>
					</div>
					<div class="instancia nat" class:falta={!config.nat}>
						<b>{t.diagram.nat}</b>{config.nat ? '' : `: ${t.diagram.missing}`} <Eli10Chip topic="nat" />
					</div>
					<Eli10Note topic="nat" text={t.eli10.nat} />
				</div>
				<div class="subred" class:publica={dataPublic}>
					<h3>
						{t.diagram.data} <span class="mono">10.0.2.0/24</span>
						<b class="tipo">{dataPublic ? t.diagram.public : t.diagram.private}</b>
					</h3>
					<p class="detalle">
						{t.diagram.routes}: <span class="mono">10.0.0.0/16 → {t.diagram.local}</span>{#if config.dataRouteToIgw}, <span class="mono">0.0.0.0/0 → {t.diagram.igw}</span>{:else if config.dataRouteToNat}, <span class="mono">0.0.0.0/0 → {t.diagram.nat}</span>{/if}
					</p>
					<div class="instancia">
						<b>{t.diagram.database}</b> <span class="mono">10.0.2.10</span>
						<p class="detalle">{t.diagram.securityGroup}: {t.diagram.fromWeb}, <b>{allowed(config.sgDataFromWeb)}</b></p>
					</div>
				</div>
			</div>
		</div>
	</section>
</div>

<section class="seccion">
	<h2>{t.checks.heading}</h2>
	<p class="llamada resumen {wrong === 0 ? 'bien' : 'aviso'}" aria-live="polite">
		{wrong === 0 ? t.summary.good : t.summary.bad(wrong)}
	</p>
	<ul class="caminos">
		{#each checks as check (check.id)}
			{@const fine = check.passes === check.shouldPass}
			<li class:correcto={fine} class:incorrecto={!fine}>
				<b>{t.checks.names[check.id]}</b>
				<span class="estado">{check.passes ? t.checks.passes : t.checks.blockedLabel}</span>
				<p>
					{#if check.blocker}{t.checks.blockers[check.blocker]}{/if}
					{fine ? t.checks.asItShould : check.shouldPass ? t.checks.problem : t.checks.risk}
				</p>
			</li>
		{/each}
	</ul>
</section>

<style>
	.principal {
		display: grid;
		grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
		gap: 0 1.5rem;
		align-items: start;
	}

	fieldset {
		display: grid;
		gap: 0.4rem;
		margin: 1rem 0 0;
		padding: 0;
		border: 0;
	}

	legend {
		padding: 0;
		font-size: 0.95rem;
		font-weight: 650;
	}

	.ajustes label {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		font-size: 0.95rem;
	}

	.ajustes .boton {
		margin-top: 1.1rem;
	}

	.exterior {
		padding: 0.5rem;
		border-radius: var(--radio);
		background: var(--tinta);
		color: #fff;
		font-weight: 650;
		text-align: center;
	}

	.puerta {
		width: fit-content;
		margin: 0.4rem auto;
		padding: 0.3rem 0.9rem;
		border: 2px solid var(--nube);
		border-radius: 999px;
		background: var(--superficie);
		font-size: 0.95rem;
		font-weight: 600;
	}

	.falta {
		border-style: dashed !important;
		color: var(--tinta-suave);
		opacity: 0.7;
	}

	.vpc {
		padding: 1rem;
		border: 3px solid var(--nube);
		border-radius: var(--radio);
		background: var(--nube-tinte);
	}

	.vpc h2 {
		font-size: 1.15rem;
		font-weight: 650;
	}

	.subredes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: 0.75rem;
		margin-top: 0.75rem;
	}

	.subred {
		padding: 0.85rem;
		border: 2px solid var(--tinta-suave);
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.subred.publica {
		border-color: var(--host);
	}

	.subred h3 {
		font-size: 1rem;
		font-weight: 650;
		line-height: 1.5;
	}

	.tipo {
		display: inline-block;
		margin-left: 0.25rem;
		padding: 0 0.5rem;
		border-radius: 999px;
		background: var(--tinta-suave);
		color: #fff;
		font-size: 0.8rem;
	}

	.publica .tipo {
		background: var(--host);
	}

	.detalle {
		margin-top: 0.35rem;
		font-size: 0.875rem;
	}

	.detalle .mono {
		font-size: 0.8rem;
	}

	.instancia {
		margin-top: 0.6rem;
		padding: 0.6rem 0.75rem;
		border-radius: var(--radio);
		background: var(--fondo);
	}

	.instancia.nat {
		border: 2px solid var(--nube);
		background: var(--superficie);
	}

	.resumen {
		margin-top: 0.75rem;
	}

	.caminos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 0.6rem;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}

	.caminos li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.3rem 1rem;
		padding: 0.8rem 1rem;
		border-left: 6px solid var(--host);
		border-radius: var(--radio);
		background: var(--superficie);
	}

	.caminos li.incorrecto {
		border-left-color: var(--error);
		background: var(--broadcast-tinte);
	}

	.estado {
		font-weight: 650;
	}

	.caminos p {
		grid-column: 1 / -1;
		font-size: 0.95rem;
	}

	@media (max-width: 52rem) {
		.principal {
			grid-template-columns: 1fr;
		}
	}
</style>
