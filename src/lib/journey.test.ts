import { describe, expect, it } from 'vitest';
import { buildSteps, hosts, INITIAL_TTL, routerPorts, sameNetwork } from './journey';

describe('decisión del origen', () => {
	it('compara la red del destino con la suya', () => {
		expect(sameNetwork(hosts.pcA.ip, hosts.pcC.ip)).toBe(true);
		expect(sameNetwork(hosts.pcA.ip, hosts.pcB.ip)).toBe(false);
	});
});

describe('destino en otra red', () => {
	const steps = buildSteps('otherNetwork');
	const dataFrames = steps.filter((s) => s.frame?.kind === 'data').map((s) => s.frame!);

	it('pasa por el router: ARP, envío, decisión, ARP y entrega', () => {
		expect(steps.map((s) => s.id)).toEqual([
			'decideOther',
			'arpRequestGateway',
			'arpReplyGateway',
			'sendToRouter',
			'routerDecides',
			'arpRequestDestination',
			'arpReplyDestination',
			'deliver',
			'received'
		]);
	});
	it('las direcciones IP no cambian en todo el recorrido', () => {
		for (const frame of dataFrames) {
			expect(frame.sourceIp).toBe(hosts.pcA.ip);
			expect(frame.destinationIp).toBe(hosts.pcB.ip);
		}
	});
	it('las direcciones MAC cambian en cada salto y el router resta 1 al TTL', () => {
		const first = steps.find((s) => s.id === 'sendToRouter')!.frame!;
		const last = steps.find((s) => s.id === 'deliver')!.frame!;
		expect([first.sourceMac, first.destinationMac]).toEqual([hosts.pcA.mac, routerPorts.lan1.mac]);
		expect([last.sourceMac, last.destinationMac]).toEqual([routerPorts.lan2.mac, hosts.pcB.mac]);
		expect(first.ttl).toBe(INITIAL_TTL);
		expect(last.ttl).toBe(INITIAL_TTL - 1);
	});
	it('el origen pregunta por ARP la MAC de su puerta de enlace, no la del destino', () => {
		const request = steps.find((s) => s.id === 'arpRequestGateway')!.frame!;
		expect(request.arpIp).toBe(hosts.pcA.gateway);
		expect(steps.at(-1)!.arp.pcA).toEqual([{ ip: hosts.pcA.gateway, mac: routerPorts.lan1.mac }]);
	});
});

describe('destino en la misma red', () => {
	const steps = buildSteps('sameNetwork');

	it('entrega directa: ARP por el destino y sin pasar por el router', () => {
		expect(steps.map((s) => s.id)).toEqual([
			'decideSame',
			'arpRequestDirect',
			'arpReplyDirect',
			'sendDirect',
			'receivedDirect'
		]);
		const sent = steps.find((s) => s.id === 'sendDirect')!;
		expect(sent.frame!.destinationMac).toBe(hosts.pcC.mac);
		expect(sent.frame!.ttl).toBe(INITIAL_TTL);
		expect(sent.links.flat()).not.toContain('router');
	});
});
