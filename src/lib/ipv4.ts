/**
 * Aritmética IPv4. Las direcciones se manejan como enteros sin signo de 32 bits.
 * (En JavaScript los operadores de bits devuelven enteros con signo; `>>> 0` los normaliza.)
 */

export const MAX_PREFIX = 32;

/** Convierte "192.168.1.10" en un entero de 32 bits. Devuelve null si no es válida. */
export function parseIp(text: string): number | null {
	const parts = text.trim().split('.');
	if (parts.length !== 4) return null;
	let value = 0;
	for (const part of parts) {
		if (!/^\d{1,3}$/.test(part)) return null;
		const octet = Number(part);
		if (octet > 255) return null;
		value = value * 256 + octet;
	}
	return value >>> 0;
}

export function octets(ip: number): [number, number, number, number] {
	return [(ip >>> 24) & 255, (ip >>> 16) & 255, (ip >>> 8) & 255, ip & 255];
}

export function formatIp(ip: number): string {
	return octets(ip).join('.');
}

/** Los 32 bits de la dirección, del más significativo al menos significativo. */
export function bits(ip: number): number[] {
	return Array.from({ length: 32 }, (_, i) => (ip >>> (31 - i)) & 1);
}

export function maskFromPrefix(prefix: number): number {
	return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

/** Longitud de prefijo de una máscara, o null si los unos no son contiguos. */
export function prefixFromMask(mask: number): number | null {
	for (let prefix = 0; prefix <= 32; prefix++) {
		if (maskFromPrefix(prefix) === mask) return prefix;
	}
	return null;
}

export function toggleBit(ip: number, index: number): number {
	return (ip ^ (1 << (31 - index))) >>> 0;
}

export interface Subnet {
	prefix: number;
	mask: number;
	wildcard: number;
	network: number;
	broadcast: number;
	/** Primera y última dirección asignable a un equipo. */
	firstHost: number;
	lastHost: number;
	/** Número total de direcciones del bloque: 2^(32 − prefijo). */
	size: number;
	/** Direcciones asignables a equipos. */
	hosts: number;
}

export function subnetOf(ip: number, prefix: number): Subnet {
	const mask = maskFromPrefix(prefix);
	const wildcard = ~mask >>> 0;
	const network = (ip & mask) >>> 0;
	const broadcast = (network | wildcard) >>> 0;
	const size = 2 ** (32 - prefix);
	// /31 (enlaces punto a punto, RFC 3021) y /32 (un solo equipo) no reservan red ni broadcast.
	const reserved = prefix >= 31 ? 0 : 2;
	return {
		prefix,
		mask,
		wildcard,
		network,
		broadcast,
		firstHost: reserved ? network + 1 : network,
		lastHost: reserved ? broadcast - 1 : broadcast,
		size,
		hosts: size - reserved
	};
}

/** Divide la red que contiene a `ip` en 2^borrowedBits subredes iguales. */
export function splitSubnets(ip: number, prefix: number, borrowedBits: number): Subnet[] {
	const parent = subnetOf(ip, prefix);
	const childPrefix = prefix + borrowedBits;
	const step = 2 ** (32 - childPrefix);
	return Array.from({ length: 2 ** borrowedBits }, (_, i) =>
		subnetOf(parent.network + i * step, childPrefix)
	);
}

export function contains(subnet: Subnet, ip: number): boolean {
	return ip >= subnet.network && ip <= subnet.broadcast;
}

export type AddressRole = 'red' | 'broadcast' | 'host';

export function roleOf(ip: number, subnet: Subnet): AddressRole {
	if (subnet.prefix >= 31) return 'host';
	if (ip === subnet.network) return 'red';
	if (ip === subnet.broadcast) return 'broadcast';
	return 'host';
}

export interface AddressKind {
	name: string;
	detail: string;
}

const RANGES: { cidr: [string, number]; name: string; detail: string }[] = [
	{ cidr: ['10.0.0.0', 8], name: 'Privada', detail: 'Rango privado 10.0.0.0/8' },
	{ cidr: ['172.16.0.0', 12], name: 'Privada', detail: 'Rango privado 172.16.0.0/12' },
	{ cidr: ['192.168.0.0', 16], name: 'Privada', detail: 'Rango privado 192.168.0.0/16' },
	{ cidr: ['127.0.0.0', 8], name: 'Loopback', detail: 'Pruebas internas en el propio equipo (127.0.0.0/8)' },
	{ cidr: ['169.254.0.0', 16], name: 'Enlace local', detail: 'Autoconfiguración sin DHCP (169.254.0.0/16)' },
	{ cidr: ['0.0.0.0', 8], name: 'Reservada', detail: '«Esta red» (0.0.0.0/8)' },
	{ cidr: ['224.0.0.0', 4], name: 'Multidifusión', detail: 'Multicast, antigua clase D (224.0.0.0/4)' },
	{ cidr: ['240.0.0.0', 4], name: 'Reservada', detail: 'Antigua clase E (240.0.0.0/4)' }
];

export function kindOf(ip: number): AddressKind {
	for (const range of RANGES) {
		const base = parseIp(range.cidr[0])!;
		if (contains(subnetOf(base, range.cidr[1]), ip)) {
			return { name: range.name, detail: range.detail };
		}
	}
	return { name: 'Pública', detail: 'Encaminable en Internet' };
}

export interface AddressClass {
	letter: 'A' | 'B' | 'C' | 'D' | 'E';
	/** Prefijo por defecto de la clase; null para D y E, que no tienen. */
	defaultPrefix: number | null;
}

export function classOf(ip: number): AddressClass {
	const first = ip >>> 24;
	if (first < 128) return { letter: 'A', defaultPrefix: 8 };
	if (first < 192) return { letter: 'B', defaultPrefix: 16 };
	if (first < 224) return { letter: 'C', defaultPrefix: 24 };
	if (first < 240) return { letter: 'D', defaultPrefix: null };
	return { letter: 'E', defaultPrefix: null };
}
