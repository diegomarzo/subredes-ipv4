import { describe, expect, it } from 'vitest';
import {
	classOf,
	formatIp,
	kindOf,
	maskFromPrefix,
	parseIp,
	prefixFromMask,
	roleOf,
	splitSubnets,
	subnetOf,
	toggleBit
} from './ipv4';

const ip = (text: string) => parseIp(text)!;

describe('parseIp', () => {
	it('acepta direcciones válidas, incluidas las de primer bit a 1', () => {
		expect(formatIp(ip('192.168.1.10'))).toBe('192.168.1.10');
		expect(ip('255.255.255.255')).toBe(0xffffffff);
		expect(ip('0.0.0.0')).toBe(0);
	});
	it('rechaza direcciones mal formadas', () => {
		for (const bad of ['', '1.2.3', '1.2.3.4.5', '256.1.1.1', '1.2.3.a', '1..2.3', '-1.2.3.4']) {
			expect(parseIp(bad)).toBeNull();
		}
	});
});

describe('máscaras', () => {
	it('convierte entre prefijo y máscara', () => {
		expect(formatIp(maskFromPrefix(0))).toBe('0.0.0.0');
		expect(formatIp(maskFromPrefix(26))).toBe('255.255.255.192');
		expect(formatIp(maskFromPrefix(30))).toBe('255.255.255.252');
		expect(formatIp(maskFromPrefix(32))).toBe('255.255.255.255');
		expect(prefixFromMask(ip('255.255.0.0'))).toBe(16);
		expect(prefixFromMask(ip('255.0.255.0'))).toBeNull();
	});
});

describe('subnetOf', () => {
	it('calcula red, broadcast y rango de hosts', () => {
		const s = subnetOf(ip('172.20.14.9'), 16);
		expect(formatIp(s.network)).toBe('172.20.0.0');
		expect(formatIp(s.broadcast)).toBe('172.20.255.255');
		expect(formatIp(s.firstHost)).toBe('172.20.0.1');
		expect(formatIp(s.lastHost)).toBe('172.20.255.254');
		expect(s.hosts).toBe(65534);
	});
	it('funciona en la parte alta del espacio de direcciones', () => {
		const s = subnetOf(ip('255.255.255.200'), 26);
		expect(formatIp(s.network)).toBe('255.255.255.192');
		expect(formatIp(s.broadcast)).toBe('255.255.255.255');
	});
	it('trata /0, /31 y /32 como casos especiales', () => {
		expect(subnetOf(ip('8.8.8.8'), 0).size).toBe(2 ** 32);
		const p2p = subnetOf(ip('10.0.0.5'), 31);
		expect(p2p.hosts).toBe(2);
		expect(formatIp(p2p.firstHost)).toBe('10.0.0.4');
		expect(formatIp(p2p.lastHost)).toBe('10.0.0.5');
		const single = subnetOf(ip('10.0.0.5'), 32);
		expect(single.hosts).toBe(1);
		expect(roleOf(ip('10.0.0.5'), single)).toBe('host');
	});
	it('distingue la dirección de red y la de broadcast', () => {
		const s = subnetOf(ip('192.168.1.64'), 26);
		expect(roleOf(ip('192.168.1.64'), s)).toBe('red');
		expect(roleOf(ip('192.168.1.127'), s)).toBe('broadcast');
		expect(roleOf(ip('192.168.1.65'), s)).toBe('host');
	});
});

describe('splitSubnets', () => {
	it('divide una /24 en 4 subredes /26', () => {
		const subnets = splitSubnets(ip('192.168.20.77'), 24, 2);
		expect(subnets.map((s) => `${formatIp(s.network)}-${formatIp(s.broadcast)}`)).toEqual([
			'192.168.20.0-192.168.20.63',
			'192.168.20.64-192.168.20.127',
			'192.168.20.128-192.168.20.191',
			'192.168.20.192-192.168.20.255'
		]);
		expect(subnets.every((s) => s.prefix === 26 && s.hosts === 62)).toBe(true);
	});
	it('sin bits prestados devuelve la red original', () => {
		const [only, ...rest] = splitSubnets(ip('10.1.2.3'), 8, 0);
		expect(rest).toHaveLength(0);
		expect(formatIp(only.network)).toBe('10.0.0.0');
	});
});

describe('clasificación', () => {
	it('reconoce los rangos privados y sus límites', () => {
		expect(kindOf(ip('172.31.255.255'))).toEqual({ id: 'private', range: '172.16.0.0/12' });
		expect(kindOf(ip('172.32.0.1'))).toEqual({ id: 'public', range: null });
		expect(kindOf(ip('192.169.0.5')).id).toBe('public');
		expect(kindOf(ip('127.0.0.1')).id).toBe('loopback');
		expect(kindOf(ip('169.254.3.4')).id).toBe('linkLocal');
	});
	it('asigna la clase histórica', () => {
		expect(classOf(ip('10.0.0.1')).letter).toBe('A');
		expect(classOf(ip('172.16.0.1')).letter).toBe('B');
		expect(classOf(ip('192.168.0.1')).letter).toBe('C');
		expect(classOf(ip('224.0.0.5')).letter).toBe('D');
		expect(classOf(ip('250.0.0.1')).letter).toBe('E');
	});
});

describe('toggleBit', () => {
	it('invierte un bit contando desde el más significativo', () => {
		expect(formatIp(toggleBit(ip('0.0.0.0'), 0))).toBe('128.0.0.0');
		expect(formatIp(toggleBit(ip('192.168.1.1'), 31))).toBe('192.168.1.0');
	});
});
