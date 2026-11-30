/** Saludo en tres pasos de TCP y un intercambio de datos confirmado (UD4, parte 1). */

export type Flag = 'SYN' | 'ACK' | 'PSH';

export interface Segment {
	id: 'syn' | 'synAck' | 'ack' | 'data' | 'dataAck';
	fromClient: boolean;
	flags: Flag[];
	seq: number;
	/** null cuando el segmento no confirma nada (el primer SYN). */
	ack: number | null;
	/** Bytes de datos que transporta. */
	length: number;
}

/**
 * `clientIsn` y `serverIsn` son los números de secuencia iniciales de cada lado.
 * SYN consume un número de secuencia: por eso la confirmación es el número recibido más 1.
 */
export function buildExchange(clientIsn: number, serverIsn: number, dataLength: number): Segment[] {
	return [
		{ id: 'syn', fromClient: true, flags: ['SYN'], seq: clientIsn, ack: null, length: 0 },
		{ id: 'synAck', fromClient: false, flags: ['SYN', 'ACK'], seq: serverIsn, ack: clientIsn + 1, length: 0 },
		{ id: 'ack', fromClient: true, flags: ['ACK'], seq: clientIsn + 1, ack: serverIsn + 1, length: 0 },
		{
			id: 'data',
			fromClient: true,
			flags: ['PSH', 'ACK'],
			seq: clientIsn + 1,
			ack: serverIsn + 1,
			length: dataLength
		},
		{
			id: 'dataAck',
			fromClient: false,
			flags: ['ACK'],
			seq: serverIsn + 1,
			ack: clientIsn + 1 + dataLength,
			length: 0
		}
	];
}
