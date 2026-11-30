/**
 * El viaje de un paquete entre dos equipos (UD2, parte 2, y UD3, parte 2):
 * decisión del origen, ARP, cambio de direcciones MAC en cada salto y TTL.
 */
import { contains, formatIp, parseIp, subnetOf } from './ipv4';

export type NodeId = 'pcA' | 'pcC' | 'sw1' | 'router' | 'sw2' | 'pcB';
export type Scenario = 'otherNetwork' | 'sameNetwork';

export const BROADCAST_MAC = 'FF:FF:FF:FF:FF:FF';
export const PREFIX = 24;
export const INITIAL_TTL = 64;

export const hosts = {
	pcA: { ip: '192.168.1.10', mac: '00:1A:2B:00:00:0A', gateway: '192.168.1.1' },
	pcC: { ip: '192.168.1.20', mac: '00:1A:2B:00:00:0C', gateway: '192.168.1.1' },
	pcB: { ip: '192.168.2.10', mac: '00:1A:2B:00:00:0B', gateway: '192.168.2.1' }
};

export const routerPorts = {
	lan1: { name: 'Fa0/0', ip: '192.168.1.1', mac: '00:1A:2B:00:00:01', network: '192.168.1.0/24' },
	lan2: { name: 'Fa0/1', ip: '192.168.2.1', mac: '00:1A:2B:00:00:02', network: '192.168.2.0/24' }
};

export interface Frame {
	kind: 'arpRequest' | 'arpReply' | 'data';
	/** null mientras el router tiene el paquete sin trama (la ha retirado). */
	sourceMac: string | null;
	destinationMac: string | null;
	sourceIp: string;
	destinationIp: string;
	ttl: number | null;
	/** En ARP: la dirección IP por la que se pregunta o se responde. */
	arpIp?: string;
	/** Campos que han cambiado respecto a la trama de datos anterior. */
	changed: ('mac' | 'ttl')[];
}

export type StepId =
	| 'decideOther'
	| 'arpRequestGateway'
	| 'arpReplyGateway'
	| 'sendToRouter'
	| 'routerDecides'
	| 'arpRequestDestination'
	| 'arpReplyDestination'
	| 'deliver'
	| 'received'
	| 'decideSame'
	| 'arpRequestDirect'
	| 'arpReplyDirect'
	| 'sendDirect'
	| 'receivedDirect';

export type ArpEntry = { ip: string; mac: string };

export interface Step {
	id: StepId;
	/** Quién actúa en este paso. */
	actor: NodeId;
	/** Enlaces por los que viaja la trama, como pares de nodos. */
	links: [NodeId, NodeId][];
	frame: Frame | null;
	arp: { pcA: ArpEntry[]; router: ArpEntry[] };
}

/** ¿Está el destino en la red del origen? Es la comparación que hace el equipo con su máscara. */
export function sameNetwork(sourceIp: string, destinationIp: string): boolean {
	return contains(subnetOf(parseIp(sourceIp)!, PREFIX), parseIp(destinationIp)!);
}

export function networkOf(ip: string): string {
	return `${formatIp(subnetOf(parseIp(ip)!, PREFIX).network)}/${PREFIX}`;
}

export function buildSteps(scenario: Scenario): Step[] {
	const a = hosts.pcA;
	const destination = scenario === 'sameNetwork' ? hosts.pcC : hosts.pcB;
	const { lan1, lan2 } = routerPorts;
	const steps: Step[] = [];
	let arpA: ArpEntry[] = [];
	let arpRouter: ArpEntry[] = [];
	const add = (id: StepId, actor: NodeId, links: [NodeId, NodeId][], frame: Frame | null) =>
		steps.push({ id, actor, links, frame, arp: { pcA: arpA, router: arpRouter } });
	const data = (
		sourceMac: string | null,
		destinationMac: string | null,
		ttl: number,
		changed: Frame['changed']
	): Frame => ({
		kind: 'data',
		sourceMac,
		destinationMac,
		sourceIp: a.ip,
		destinationIp: destination.ip,
		ttl,
		changed
	});
	const arp = (
		kind: 'arpRequest' | 'arpReply',
		from: { ip: string; mac: string },
		to: { ip: string; mac: string },
		arpIp: string
	): Frame => ({
		kind,
		sourceMac: from.mac,
		destinationMac: kind === 'arpRequest' ? BROADCAST_MAC : to.mac,
		sourceIp: from.ip,
		destinationIp: to.ip,
		ttl: null,
		arpIp,
		changed: []
	});

	if (sameNetwork(a.ip, destination.ip)) {
		add('decideSame', 'pcA', [], null);
		add(
			'arpRequestDirect',
			'pcA',
			[
				['pcA', 'sw1'],
				['sw1', 'pcC'],
				['sw1', 'router']
			],
			arp('arpRequest', a, destination, destination.ip)
		);
		arpA = [{ ip: destination.ip, mac: destination.mac }];
		add(
			'arpReplyDirect',
			'pcC',
			[
				['pcC', 'sw1'],
				['sw1', 'pcA']
			],
			arp('arpReply', destination, a, destination.ip)
		);
		const direct: [NodeId, NodeId][] = [
			['pcA', 'sw1'],
			['sw1', 'pcC']
		];
		add('sendDirect', 'pcA', direct, data(a.mac, destination.mac, INITIAL_TTL, []));
		add('receivedDirect', 'pcC', [], data(a.mac, destination.mac, INITIAL_TTL, []));
		return steps;
	}

	const gateway = { ip: lan1.ip, mac: lan1.mac };
	add('decideOther', 'pcA', [], null);
	add(
		'arpRequestGateway',
		'pcA',
		[
			['pcA', 'sw1'],
			['sw1', 'pcC'],
			['sw1', 'router']
		],
		arp('arpRequest', a, gateway, gateway.ip)
	);
	arpA = [{ ip: gateway.ip, mac: gateway.mac }];
	add(
		'arpReplyGateway',
		'router',
		[
			['router', 'sw1'],
			['sw1', 'pcA']
		],
		arp('arpReply', gateway, a, gateway.ip)
	);
	add(
		'sendToRouter',
		'pcA',
		[
			['pcA', 'sw1'],
			['sw1', 'router']
		],
		data(a.mac, lan1.mac, INITIAL_TTL, [])
	);
	add('routerDecides', 'router', [], data(null, null, INITIAL_TTL - 1, ['ttl']));
	const routerOut = { ip: lan2.ip, mac: lan2.mac };
	add(
		'arpRequestDestination',
		'router',
		[
			['router', 'sw2'],
			['sw2', 'pcB']
		],
		arp('arpRequest', routerOut, destination, destination.ip)
	);
	arpRouter = [{ ip: destination.ip, mac: destination.mac }];
	add(
		'arpReplyDestination',
		'pcB',
		[
			['pcB', 'sw2'],
			['sw2', 'router']
		],
		arp('arpReply', destination, routerOut, destination.ip)
	);
	const lastHop = data(lan2.mac, destination.mac, INITIAL_TTL - 1, ['mac']);
	add(
		'deliver',
		'router',
		[
			['router', 'sw2'],
			['sw2', 'pcB']
		],
		lastHop
	);
	add('received', 'pcB', [], lastHop);
	return steps;
}
