import { describe, expect, it } from 'vitest';
import { BROADCAST, forward } from './switchCam';

const PORTS = [1, 2, 3, 4];

describe('switch', () => {
	it('inunda por todos los puertos menos el de entrada si no conoce el destino', () => {
		const result = forward({}, PORTS, 1, 'A', 'B');
		expect(result.reason).toBe('unknown');
		expect(result.outPorts).toEqual([2, 3, 4]);
		expect(result.table).toEqual({ A: 1 });
		expect(result.learned).toBe(true);
	});
	it('reenvía por un solo puerto cuando ya conoce el destino', () => {
		const result = forward({ A: 1 }, PORTS, 2, 'B', 'A');
		expect(result.reason).toBe('known');
		expect(result.outPorts).toEqual([1]);
		expect(result.table).toEqual({ A: 1, B: 2 });
	});
	it('trata el broadcast como inundación aunque conozca a todos', () => {
		const result = forward({ A: 1, B: 2, C: 3, D: 4 }, PORTS, 3, 'C', BROADCAST);
		expect(result.reason).toBe('broadcast');
		expect(result.outPorts).toEqual([1, 2, 4]);
		expect(result.learned).toBe(false);
	});
	it('actualiza el puerto si un equipo cambia de sitio y filtra si origen y destino comparten puerto', () => {
		expect(forward({ A: 1 }, PORTS, 4, 'A', BROADCAST).table).toEqual({ A: 4 });
		expect(forward({ A: 1, B: 1 }, PORTS, 1, 'A', 'B').outPorts).toEqual([]);
	});
});
