/** Búsqueda en la tabla de rutas por coincidencia de prefijo más largo (UD3, parte 2). */
import { maskFromPrefix } from './ipv4';

export interface Route {
	network: number;
	prefix: number;
}

export interface Evaluation {
	matches: boolean;
	/** Posición (0-31) del primer bit del prefijo que no coincide; null si coincide. */
	mismatchAt: number | null;
}

export function evaluate(route: Route, destination: number): Evaluation {
	const difference = ((route.network ^ destination) & maskFromPrefix(route.prefix)) >>> 0;
	if (difference === 0) return { matches: true, mismatchAt: null };
	return { matches: false, mismatchAt: Math.clz32(difference) };
}

export interface Lookup {
	evaluations: Evaluation[];
	/** Índice de la ruta elegida, o null si ninguna coincide. */
	best: number | null;
}

/** Entre las rutas que coinciden gana la de prefijo más largo; si empatan, la primera. */
export function lookup(routes: Route[], destination: number): Lookup {
	const evaluations = routes.map((route) => evaluate(route, destination));
	let best: number | null = null;
	evaluations.forEach((evaluation, i) => {
		if (evaluation.matches && (best === null || routes[i].prefix > routes[best].prefix)) best = i;
	});
	return { evaluations, best };
}
