<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';

	let { children } = $props();
</script>

<header>
	<a class="marca" href={resolve('/')}>
		<span class="pares" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
		Fundamentos de Redes
	</a>
	<span class="lema">Herramientas visuales</span>
</header>

<main>
	{@render children()}
</main>

<style>
	header {
		display: flex;
		align-items: baseline;
		gap: 1rem;
		max-width: 76rem;
		margin: 0 auto;
		padding: 1rem 1.25rem;
	}

	.marca {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		font-weight: 650;
		color: var(--tinta);
		text-decoration: none;
	}

	.pares {
		display: inline-flex;
		gap: 2px;
	}

	.pares i {
		width: 5px;
		height: 1.1rem;
		border-radius: 1px;
		background: var(--red);
	}

	.pares i:nth-child(2) {
		background: var(--subred);
	}

	.pares i:nth-child(3) {
		background: var(--host);
	}

	.pares i:nth-child(4) {
		background: var(--broadcast);
	}

	.lema {
		color: var(--tinta-suave);
		font-size: 0.9rem;
	}

	@media (max-width: 30rem) {
		.lema {
			display: none;
		}
	}

	main {
		max-width: 76rem;
		margin: 0 auto;
		padding: 0.5rem 1.25rem 4rem;
	}
</style>
