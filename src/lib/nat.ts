/**
 * NAT con traducción de puertos, como hace un router doméstico (UD3, parte 2).
 * Muchos equipos privados comparten una única dirección pública; el puerto público
 * distingue a qué equipo pertenece cada respuesta.
 */

export interface Endpoint {
	ip: string;
	port: number;
}

export interface Entry {
	inside: Endpoint;
	/** Puerto que el router usa hacia Internet para esta conversación. */
	publicPort: number;
}

export const FIRST_PUBLIC_PORT = 40001;

export interface Outbound {
	table: Entry[];
	entry: Entry;
	isNew: boolean;
}

/** Al salir: busca la conversación en la tabla o la anota con un puerto público libre. */
export function translateOut(table: Entry[], inside: Endpoint): Outbound {
	const existing = table.find(
		(entry) => entry.inside.ip === inside.ip && entry.inside.port === inside.port
	);
	if (existing) return { table, entry: existing, isNew: false };
	const used = new Set(table.map((entry) => entry.publicPort));
	let publicPort = FIRST_PUBLIC_PORT;
	while (used.has(publicPort)) publicPort++;
	const entry = { inside, publicPort };
	return { table: [...table, entry], entry, isNew: true };
}

/** Al volver: el puerto público dice a qué equipo privado hay que entregar la respuesta. */
export function translateIn(table: Entry[], publicPort: number): Entry | null {
	return table.find((entry) => entry.publicPort === publicPort) ?? null;
}
