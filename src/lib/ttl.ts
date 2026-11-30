/** TTL, ping y traceroute (UD3, parte 2). Cada router resta 1 al TTL; si llega a 0, descarta. */

export interface Trip {
	/** TTL con el que el paquete sale de cada router que lo ha procesado. */
	ttlAfter: number[];
	/** Router (contando desde 1) en el que el TTL llega a 0; null si el paquete llega. */
	diedAt: number | null;
}

export function send(ttl: number, routers: number): Trip {
	const ttlAfter: number[] = [];
	for (let router = 1; router <= routers; router++) {
		ttl -= 1;
		ttlAfter.push(ttl);
		if (ttl <= 0) return { ttlAfter, diedAt: router };
	}
	return { ttlAfter, diedAt: null };
}

/** traceroute envía sondas con TTL 1, 2, 3… hasta que una llega al destino. */
export function traceroute(routers: number): Trip[] {
	return Array.from({ length: routers + 1 }, (_, i) => send(i + 1, routers));
}
