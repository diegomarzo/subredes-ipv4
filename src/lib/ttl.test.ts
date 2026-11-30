import { describe, expect, it } from 'vitest';
import { send, traceroute } from './ttl';

describe('send', () => {
	it('el router en el que el TTL llega a 0 descarta el paquete', () => {
		expect(send(2, 5)).toEqual({ ttlAfter: [1, 0], diedAt: 2 });
		expect(send(1, 1).diedAt).toBe(1);
	});
	it('llega al destino si el TTL es mayor que el número de routers', () => {
		expect(send(6, 5)).toEqual({ ttlAfter: [5, 4, 3, 2, 1], diedAt: null });
		expect(send(5, 5).diedAt).toBe(5);
	});
});

describe('traceroute', () => {
	it('descubre un router por sonda y termina en el destino', () => {
		const probes = traceroute(3);
		expect(probes.map((probe) => probe.diedAt)).toEqual([1, 2, 3, null]);
	});
});
