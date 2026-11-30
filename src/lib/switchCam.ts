/** Comportamiento de un switch de nivel 2 (UD2, parte 2): aprender, reenviar e inundar. */

export const BROADCAST = 'FF:FF:FF:FF:FF:FF';

/** Tabla CAM: dirección MAC → puerto por el que se la ha visto. */
export type CamTable = Record<string, number>;

export type Reason = 'known' | 'unknown' | 'broadcast' | 'samePort';

export interface Forwarding {
	table: CamTable;
	/** Si la MAC de origen se ha anotado o actualizado con esta trama. */
	learned: boolean;
	outPorts: number[];
	reason: Reason;
}

export function forward(
	table: CamTable,
	ports: number[],
	inPort: number,
	source: string,
	destination: string
): Forwarding {
	// 1. Aprende: la MAC de origen está en el puerto por el que ha entrado la trama.
	const learned = table[source] !== inPort;
	const next = { ...table, [source]: inPort };
	const others = ports.filter((port) => port !== inPort);

	// 2. Decide por dónde sale.
	if (destination === BROADCAST) {
		return { table: next, learned, outPorts: others, reason: 'broadcast' };
	}
	const known = next[destination];
	if (known === undefined) {
		return { table: next, learned, outPorts: others, reason: 'unknown' };
	}
	if (known === inPort) {
		// El destino está en el mismo puerto de entrada: no hay nada que reenviar.
		return { table: next, learned, outPorts: [], reason: 'samePort' };
	}
	return { table: next, learned, outPorts: [known], reason: 'known' };
}
