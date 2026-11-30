/** El mismo mensaje enviado por TCP y por UDP cuando se pierden segmentos (UD4, parte 1). */

export const CHUNK = 4;
/** Mensajes del saludo en tres pasos con el que TCP abre la conexión. */
export const HANDSHAKE = 3;

export function split(message: string): string[] {
	const chunks: string[] = [];
	for (let i = 0; i < message.length; i += CHUNK) chunks.push(message.slice(i, i + CHUNK));
	return chunks;
}

export interface TcpResult {
	received: string;
	/** Mensajes que circulan por la red: saludo, datos, retransmisiones y confirmaciones. */
	messages: number;
	retransmissions: number;
}

export interface UdpResult {
	/** Lo que llega, con null en el lugar de cada datagrama perdido. */
	received: (string | null)[];
	messages: number;
	lost: number;
}

/** `lost[i]` indica si el trozo i se pierde en su primer envío. */
export function overTcp(chunks: string[], lost: boolean[]): TcpResult {
	const retransmissions = chunks.filter((_, i) => lost[i]).length;
	return {
		// TCP reenvía lo perdido y entrega todo, en orden.
		received: chunks.join(''),
		messages: HANDSHAKE + chunks.length + retransmissions + chunks.length,
		retransmissions
	};
}

export function overUdp(chunks: string[], lost: boolean[]): UdpResult {
	return {
		received: chunks.map((chunk, i) => (lost[i] ? null : chunk)),
		messages: chunks.length,
		lost: chunks.filter((_, i) => lost[i]).length
	};
}
