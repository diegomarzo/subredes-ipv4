import { describe, expect, it } from 'vitest';
import { desired, distribute, status } from './availability';
import { evaluate, type Rule } from './firewall';
import { respond, type Request } from './http';
import { buildExchange } from './tcp';
import { overTcp, overUdp, split } from './transport';
import { evaluateVpc, RECOMMENDED } from './vpc';

describe('TCP: saludo en tres pasos', () => {
	const [syn, synAck, ack, data, dataAck] = buildExchange(100, 300, 20);
	it('cada lado confirma el número de secuencia inicial del otro más 1', () => {
		expect([syn.flags, syn.seq, syn.ack]).toEqual([['SYN'], 100, null]);
		expect([synAck.flags, synAck.seq, synAck.ack]).toEqual([['SYN', 'ACK'], 300, 101]);
		expect([ack.flags, ack.seq, ack.ack]).toEqual([['ACK'], 101, 301]);
	});
	it('los datos se confirman con el siguiente byte esperado', () => {
		expect(data.seq).toBe(101);
		expect(dataAck.ack).toBe(121);
	});
});

describe('TCP frente a UDP con pérdidas', () => {
	const chunks = split('HOLA MUNDO!!');
	const lost = [false, true, false];
	it('TCP entrega todo a costa de más mensajes', () => {
		const tcp = overTcp(chunks, lost);
		expect(tcp.received).toBe('HOLA MUNDO!!');
		expect(tcp.retransmissions).toBe(1);
		expect(tcp.messages).toBe(3 + 3 + 1 + 3);
	});
	it('UDP envía una sola vez y deja huecos', () => {
		const udp = overUdp(chunks, lost);
		expect(udp.received).toEqual(['HOLA', null, 'DO!!']);
		expect(udp.messages).toBe(3);
	});
});

describe('servidor HTTP', () => {
	const base: Request = { method: 'GET', path: '/index.html', authorized: false, malformed: false, maintenance: false };
	const status = (change: Partial<Request>) => respond({ ...base, ...change }).status;
	it('responde con el código de cada situación', () => {
		expect(status({})).toBe(200);
		expect(status({ path: '/no-existe' })).toBe(404);
		expect(status({ path: '/antigua.html' })).toBe(301);
		expect(status({ method: 'DELETE' })).toBe(405);
		expect(status({ path: '/notas' })).toBe(401);
		expect(status({ path: '/notas', authorized: true })).toBe(200);
		expect(status({ path: '/admin', authorized: true })).toBe(403);
		expect(status({ path: '/notas', authorized: true, method: 'POST' })).toBe(201);
		expect(status({ path: '/notas', authorized: true, method: 'POST', malformed: true })).toBe(400);
		expect(status({ path: '/notas', authorized: true, method: 'DELETE' })).toBe(204);
		expect(status({ maintenance: true })).toBe(503);
	});
	it('HEAD no devuelve cuerpo y OPTIONS informa de los métodos admitidos', () => {
		expect(respond({ ...base, method: 'HEAD' }).hasBody).toBe(false);
		expect(respond({ ...base, method: 'OPTIONS' }).headers.Allow).toBe('GET, HEAD, OPTIONS');
	});
});

describe('firewall', () => {
	const rules: Rule[] = [
		{ action: 'deny', source: '203.0.113.66/32', protocol: 'any', port: null },
		{ action: 'permit', source: '0.0.0.0/0', protocol: 'tcp', port: 443 },
		{ action: 'permit', source: '192.168.1.0/24', protocol: 'tcp', port: 22 }
	];
	it('decide la primera regla que encaja', () => {
		expect(evaluate(rules, { source: '8.8.8.8', protocol: 'tcp', port: 443 })).toMatchObject({ decidedBy: 1, allowed: true });
		expect(evaluate(rules, { source: '203.0.113.66', protocol: 'tcp', port: 443 })).toMatchObject({ decidedBy: 0, allowed: false });
		expect(evaluate(rules, { source: '192.168.1.50', protocol: 'tcp', port: 22 })).toMatchObject({ decidedBy: 2, allowed: true });
	});
	it('deniega por defecto lo que ninguna regla permite', () => {
		const verdict = evaluate(rules, { source: '8.8.8.8', protocol: 'tcp', port: 22 });
		expect(verdict).toMatchObject({ decidedBy: null, allowed: false });
		expect(verdict.checks).toEqual(['source', 'port', 'source']);
	});
	it('el orden de las reglas cambia el resultado', () => {
		const reordered = [rules[1], rules[0], rules[2]];
		expect(evaluate(reordered, { source: '203.0.113.66', protocol: 'tcp', port: 443 }).allowed).toBe(true);
	});
});

describe('VPC', () => {
	const passes = (change: Partial<typeof RECOMMENDED>) =>
		Object.fromEntries(evaluateVpc({ ...RECOMMENDED, ...change }).map((check) => [check.id, check.blocker]));
	it('el diseño recomendado deja pasar lo que debe y nada más', () => {
		for (const check of evaluateVpc(RECOMMENDED)) expect(check.passes).toBe(check.shouldPass);
	});
	it('indica el primer obstáculo de cada camino', () => {
		expect(passes({ igw: false }).internetToWeb).toBe('noIgw');
		expect(passes({ webRouteToIgw: false }).internetToWeb).toBe('noRoute');
		expect(passes({ naclWebHttps: false }).internetToWeb).toBe('nacl');
		expect(passes({ sgWebHttps: false }).internetToWeb).toBe('securityGroup');
		expect(passes({ nat: false }).dataToInternet).toBe('noNat');
		expect(passes({ webRouteToIgw: false }).dataToInternet).toBe('natNeedsPublic');
		expect(passes({ dataRouteToIgw: true }).internetToData).toBeNull();
	});
});

describe('alta disponibilidad', () => {
	it('reparte las instancias entre las zonas sanas', () => {
		expect(distribute(5, [true, true, true])).toEqual([2, 2, 1]);
		expect(distribute(4, [true, false, true])).toEqual([2, 0, 2]);
		expect(distribute(3, [false, false, false])).toEqual([0, 0, 0]);
	});
	it('calcula las instancias necesarias dentro de los límites', () => {
		expect(desired(900, 2, 8)).toBe(5);
		expect(desired(100, 2, 8)).toBe(2);
		expect(desired(5000, 2, 8)).toBe(8);
	});
	it('detecta caída, saturación y punto único de fallo', () => {
		expect(status([2, 0, 0], [false, true, true], 300).state).toBe('down');
		expect(status([1, 1, 0], [true, true, true], 600).state).toBe('overloaded');
		expect(status([3, 0, 0], [true, true, true], 300)).toMatchObject({ state: 'ok', singleZone: true });
		expect(status([1, 1, 1], [true, true, true], 300).singleZone).toBe(false);
	});
});
