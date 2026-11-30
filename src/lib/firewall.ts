/** Evaluación de una lista de control de acceso (UD4, parte 2): gana la primera regla que encaja. */
import { contains, parseIp, subnetOf } from './ipv4';

export type Protocol = 'tcp' | 'udp';

export interface Rule {
	action: 'permit' | 'deny';
	/** Origen en notación CIDR; «0.0.0.0/0» significa cualquiera. */
	source: string;
	protocol: Protocol | 'any';
	/** Puerto de destino; null significa cualquiera. */
	port: number | null;
}

export interface Packet {
	source: string;
	protocol: Protocol;
	port: number;
}

export type Mismatch = 'source' | 'protocol' | 'port' | 'invalid';

/** Devuelve null si la regla encaja con el paquete, o el primer campo que no coincide. */
export function mismatch(rule: Rule, packet: Packet): Mismatch | null {
	const [address, prefixText] = rule.source.split('/');
	const network = parseIp(address ?? '');
	const prefix = prefixText === undefined ? 32 : Number(prefixText);
	const packetSource = parseIp(packet.source);
	if (network === null || packetSource === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
		return 'invalid';
	}
	if (!contains(subnetOf(network, prefix), packetSource)) return 'source';
	if (rule.protocol !== 'any' && rule.protocol !== packet.protocol) return 'protocol';
	if (rule.port !== null && rule.port !== packet.port) return 'port';
	return null;
}

export interface Verdict {
	/** Resultado de cada regla hasta la que decide; las posteriores no se evalúan. */
	checks: (Mismatch | null)[];
	/** Índice de la regla que decide, o null si se aplica la denegación por defecto. */
	decidedBy: number | null;
	allowed: boolean;
}

export function evaluate(rules: Rule[], packet: Packet): Verdict {
	const checks: (Mismatch | null)[] = [];
	for (let i = 0; i < rules.length; i++) {
		const result = mismatch(rules[i], packet);
		checks.push(result);
		if (result === null) return { checks, decidedBy: i, allowed: rules[i].action === 'permit' };
	}
	// Lo que no está permitido expresamente se deniega.
	return { checks, decidedBy: null, allowed: false };
}
