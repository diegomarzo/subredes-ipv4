import { describe, expect, it } from 'vitest';
import { parseIp } from './ipv4';
import { evaluate, lookup } from './routing';

const ip = (text: string) => parseIp(text)!;
const routes = [
	{ network: ip('10.0.0.0'), prefix: 8 },
	{ network: ip('10.20.0.0'), prefix: 16 },
	{ network: ip('10.20.30.0'), prefix: 24 },
	{ network: ip('0.0.0.0'), prefix: 0 }
];

describe('lookup', () => {
	it('elige la coincidencia más larga', () => {
		expect(lookup(routes, ip('10.20.30.77')).best).toBe(2);
		expect(lookup(routes, ip('10.20.99.1')).best).toBe(1);
		expect(lookup(routes, ip('10.99.1.1')).best).toBe(0);
	});
	it('cae en la ruta por defecto y, sin ella, no hay ruta', () => {
		expect(lookup(routes, ip('8.8.8.8')).best).toBe(3);
		expect(lookup(routes.slice(0, 3), ip('8.8.8.8')).best).toBeNull();
	});
	it('no depende del orden de la tabla', () => {
		expect(lookup([...routes].reverse(), ip('10.20.30.77')).best).toBe(1);
	});
});

describe('evaluate', () => {
	it('indica el primer bit que no coincide', () => {
		expect(evaluate(routes[2], ip('10.20.31.5'))).toEqual({ matches: false, mismatchAt: 23 });
		expect(evaluate(routes[0], ip('138.0.0.1'))).toEqual({ matches: false, mismatchAt: 0 });
		expect(evaluate(routes[3], ip('255.255.255.255')).matches).toBe(true);
	});
});
