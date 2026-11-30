/** Reparto de instancias entre zonas de disponibilidad y escalado automático (UD5). */

export const CAPACITY_PER_INSTANCE = 200;

/** Reparte `total` instancias de la forma más igualada posible entre las zonas sanas. */
export function distribute(total: number, healthy: boolean[]): number[] {
	const zones = healthy.filter(Boolean).length;
	if (zones === 0) return healthy.map(() => 0);
	const base = Math.floor(total / zones);
	let extra = total % zones;
	return healthy.map((ok) => {
		if (!ok) return 0;
		const count = base + (extra > 0 ? 1 : 0);
		if (extra > 0) extra--;
		return count;
	});
}

/** Instancias que hacen falta para atender la carga, dentro de los límites del grupo. */
export function desired(load: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, Math.ceil(load / CAPACITY_PER_INSTANCE)));
}

export type State = 'ok' | 'overloaded' | 'down';

export interface Status {
	running: number;
	capacity: number;
	state: State;
	/** Todas las instancias en marcha están en una sola zona. */
	singleZone: boolean;
}

export function status(perZone: number[], healthy: boolean[], load: number): Status {
	const alive = perZone.map((count, i) => (healthy[i] ? count : 0));
	const running = alive.reduce((sum, count) => sum + count, 0);
	const capacity = running * CAPACITY_PER_INSTANCE;
	return {
		running,
		capacity,
		state: running === 0 ? 'down' : capacity < load ? 'overloaded' : 'ok',
		singleZone: running > 0 && alive.filter((count) => count > 0).length === 1
	};
}
