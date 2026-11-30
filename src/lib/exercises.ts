/**
 * Ejercicios con corrección automática. Cada generador crea un problema a partir de una semilla,
 * calcula la solución con la misma lógica que usan las herramientas y devuelve solo datos:
 * los enunciados y las explicaciones se redactan en `i18n/tools/exercises.ts`.
 */
import { status as availabilityStatus } from './availability';
import { evaluate as evaluateRules, type Rule } from './firewall';
import { contains, formatIp, maskFromPrefix, parseIp, roleOf, subnetOf } from './ipv4';
import { encode4b5b, mlt3Levels } from './lineCoding';
import type { Random } from './random';
import { lookup } from './routing';
import { BROADCAST, forward, type CamTable } from './switchCam';
import type { ToolId } from './tools';
import { buildExchange } from './tcp';
import { send } from './ttl';
import { evaluateVpc, webIsPublic, type VpcConfig } from './vpc';

export type ExerciseId =
	| 'layers'
	| 'mlt3'
	| 'fourb5b'
	| 'switch'
	| 'frame'
	| 'subnet'
	| 'split'
	| 'sameNetwork'
	| 'dhcp'
	| 'route'
	| 'ttl'
	| 'nat'
	| 'transport'
	| 'handshake'
	| 'socket'
	| 'http'
	| 'firewall'
	| 'cloudModel'
	| 'vpcCidr'
	| 'vpcAccess'
	| 'availability';

export type FieldKind = 'ip' | 'number' | 'bits' | 'choice' | 'multi';

export interface Field {
	id: string;
	kind: FieldKind;
	/** Clave del rótulo en los textos, con un argumento opcional (por ejemplo, el número de bit). */
	label: string;
	labelArg?: string | number;
	answer: string | string[];
	options?: string[];
	/** Campos pequeños que se muestran en fila, como los niveles de MLT-3. */
	inline?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Params = Record<string, any>;

export interface Problem {
	params: Params;
	fields: Field[];
	/** Ruta y consulta para abrir este mismo caso en su herramienta, si se puede. */
	toolQuery?: string;
}

export interface Exercise {
	id: ExerciseId;
	unit: 1 | 2 | 3 | 4 | 5;
	tool: ToolId;
	generate(random: Random): Problem;
}

export type Answer = string | string[];

export function isCorrect(field: Field, value: Answer | undefined): boolean {
	if (value === undefined) return false;
	if (field.kind === 'multi') {
		const given = [...(value as string[])].sort();
		const expected = [...(field.answer as string[])].sort();
		return given.length === expected.length && given.every((item, i) => item === expected[i]);
	}
	const text = (value as string).trim();
	const expected = field.answer as string;
	switch (field.kind) {
		case 'ip':
			return parseIp(text) !== null && parseIp(text) === parseIp(expected);
		case 'number':
			return /^\d+$/.test(text.replace(/[.\s]/g, '')) && Number(text.replace(/[.\s]/g, '')) === Number(expected);
		case 'bits':
			return text.replace(/\s+/g, '') === expected.replace(/\s+/g, '');
		default:
			return text === expected;
	}
}

const ip = (text: string) => parseIp(text)!;
const PRIVATE_BASES = ['10.', '172.16.', '192.168.'];

/** Una dirección privada al azar que, con ese prefijo, sea de equipo (ni red ni broadcast). */
function randomHost(random: Random, prefix: number): number {
	for (;;) {
		const base = random.pick(PRIVATE_BASES);
		const rest = Array.from({ length: 4 - (base.split('.').length - 1) }, () => random.int(0, 255));
		const address = ip(base + rest.join('.'));
		if (roleOf(address, subnetOf(address, prefix)) === 'host') return address;
	}
}

const HOSTS = [
	{ name: 'A', port: 1 },
	{ name: 'B', port: 2 },
	{ name: 'C', port: 3 },
	{ name: 'D', port: 4 }
];

export const exercises: Exercise[] = [
	{
		id: 'layers',
		unit: 1,
		tool: 'encapsulation',
		generate(random) {
			const layer = random.pick([4, 3, 2]);
			const other = random.int(1, 7);
			const added = { 4: 'ports', 3: 'ip', 2: 'mac' }[layer]!;
			const pdu = { 4: 'segment', 3: 'packet', 2: 'frame' }[layer]!;
			const tcpip = other >= 5 ? 'application' : other === 4 ? 'transport' : other === 3 ? 'internet' : 'link';
			return {
				params: { layer, other },
				fields: [
					{ id: 'added', kind: 'choice', label: 'added', answer: added, options: ['ports', 'ip', 'mac'] },
					{ id: 'pdu', kind: 'choice', label: 'pdu', answer: pdu, options: ['segment', 'packet', 'frame'] },
					{
						id: 'tcpip',
						kind: 'choice',
						label: 'tcpip',
						labelArg: other,
						answer: tcpip,
						options: ['application', 'transport', 'internet', 'link']
					}
				]
			};
		}
	},
	{
		id: 'mlt3',
		unit: 2,
		tool: 'lineCoding',
		generate(random) {
			let bits: number[];
			do {
				bits = Array.from({ length: random.int(6, 8) }, () => (random.chance(0.6) ? 1 : 0));
			} while (bits.filter(Boolean).length < 3);
			const levels = mlt3Levels(bits);
			return {
				params: { bits: bits.join(' ') },
				fields: bits.map((bit, i) => ({
					id: `b${i}`,
					kind: 'choice' as const,
					label: 'bit',
					labelArg: bit,
					answer: String(levels[i]),
					options: ['1', '0', '-1'],
					inline: true
				})),
				toolQuery: `/codificacion-de-linea?bits=${bits.join('')}&4b5b=0&jk=0`
			};
		}
	},
	{
		id: 'fourb5b',
		unit: 2,
		tool: 'lineCoding',
		generate(random) {
			const data = Array.from({ length: 8 }, () => random.int(0, 1));
			const { groups } = encode4b5b(data, true);
			const text = `${data.slice(0, 4).join('')} ${data.slice(4).join('')}`;
			return {
				params: { data: text },
				fields: [
					{ id: 'sent', kind: 'bits', label: 'sent', answer: groups.map((group) => group.code).join(' ') }
				],
				toolQuery: `/codificacion-de-linea?bits=${data.join('')}&4b5b=1&jk=1`
			};
		}
	},
	{
		id: 'switch',
		unit: 2,
		tool: 'switchCam',
		generate(random) {
			const table: CamTable = {};
			for (const host of HOSTS) if (random.chance(0.5)) table[host.name] = host.port;
			const source = random.pick(HOSTS);
			const broadcast = random.chance(0.2);
			const destination = random.pick(HOSTS.filter((host) => host !== source));
			const result = forward(
				table,
				HOSTS.map((host) => host.port),
				source.port,
				source.name,
				broadcast ? BROADCAST : destination.name
			);
			return {
				params: {
					known: Object.keys(table),
					source: source.name,
					sourcePort: source.port,
					destination: broadcast ? null : destination.name,
					reason: result.reason,
					outPorts: result.outPorts,
					learned: result.learned
				},
				fields: [
					{
						id: 'ports',
						kind: 'multi',
						label: 'ports',
						answer: result.outPorts.map(String),
						options: ['1', '2', '3', '4']
					},
					{
						id: 'learns',
						kind: 'choice',
						label: 'learns',
						answer: result.learned ? 'yes' : 'no',
						options: ['yes', 'no']
					}
				]
			};
		}
	},
	{
		id: 'frame',
		unit: 2,
		tool: 'packetJourney',
		generate(random) {
			const destination = random.pick(['pcB', 'pcC'] as const);
			const point = random.pick(['leaving', 'arriving'] as const);
			const viaRouter = destination === 'pcB';
			const destinationMac = viaRouter && point === 'leaving' ? 'fa00' : destination;
			const sourceMac = viaRouter && point === 'arriving' ? 'fa01' : 'pcA';
			const options = ['pcA', 'pcB', 'pcC', 'fa00', 'fa01', 'broadcast'];
			return {
				params: { destination, point, viaRouter },
				fields: [
					{ id: 'destinationMac', kind: 'choice', label: 'destinationMac', answer: destinationMac, options },
					{ id: 'sourceMac', kind: 'choice', label: 'sourceMac', answer: sourceMac, options },
					{
						id: 'destinationIp',
						kind: 'choice',
						label: 'destinationIp',
						answer: destination,
						options: ['pcA', 'pcB', 'pcC', 'fa00', 'fa01']
					}
				]
			};
		}
	},
	{
		id: 'subnet',
		unit: 3,
		tool: 'subnets',
		generate(random) {
			const prefix = random.pick([8, 16, 20, 22, 23, 24, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30]);
			const address = randomHost(random, prefix);
			const subnet = subnetOf(address, prefix);
			return {
				params: {
					ip: formatIp(address),
					prefix,
					mask: formatIp(subnet.mask),
					hostBits: 32 - prefix,
					network: formatIp(subnet.network),
					broadcast: formatIp(subnet.broadcast),
					first: formatIp(subnet.firstHost),
					hosts: subnet.hosts
				},
				fields: [
					{ id: 'network', kind: 'ip', label: 'network', answer: formatIp(subnet.network) },
					{ id: 'broadcast', kind: 'ip', label: 'broadcast', answer: formatIp(subnet.broadcast) },
					{ id: 'first', kind: 'ip', label: 'first', answer: formatIp(subnet.firstHost) },
					{ id: 'hosts', kind: 'number', label: 'hosts', answer: String(subnet.hosts) }
				],
				toolQuery: `/subredes-ipv4?ip=${formatIp(address)}&prefijo=${prefix}&prestados=0`
			};
		}
	},
	{
		id: 'split',
		unit: 3,
		tool: 'subnets',
		generate(random) {
			const borrowed = random.int(1, 4);
			const prefix = 24 + borrowed;
			let address: number;
			do {
				address = ((randomHost(random, 24) & maskFromPrefix(24)) >>> 0) + random.int(1, 254);
			} while (roleOf(address, subnetOf(address, prefix)) !== 'host');
			const parent = subnetOf(address, 24);
			const subnet = subnetOf(address, prefix);
			return {
				params: {
					parent: `${formatIp(parent.network)}/24`,
					count: 2 ** borrowed,
					borrowed,
					prefix,
					size: subnet.size,
					host: formatIp(address),
					network: formatIp(subnet.network),
					broadcast: formatIp(subnet.broadcast),
					hosts: subnet.hosts
				},
				fields: [
					{ id: 'prefix', kind: 'number', label: 'prefix', answer: String(prefix) },
					{ id: 'network', kind: 'ip', label: 'network', answer: formatIp(subnet.network) },
					{ id: 'broadcast', kind: 'ip', label: 'broadcast', answer: formatIp(subnet.broadcast) },
					{ id: 'hosts', kind: 'number', label: 'hosts', answer: String(subnet.hosts) }
				],
				toolQuery: `/subredes-ipv4?ip=${formatIp(address)}&prefijo=24&prestados=${borrowed}`
			};
		}
	},
	{
		id: 'sameNetwork',
		unit: 3,
		tool: 'subnets',
		generate(random) {
			const prefix = random.pick([25, 26, 27, 28]);
			let a: number;
			do {
				a = ((randomHost(random, 24) & maskFromPrefix(24)) >>> 0) + random.int(1, 254);
			} while (roleOf(a, subnetOf(a, prefix)) !== 'host');
			const subnet = subnetOf(a, prefix);
			const parent = subnetOf(a, 24);
			/** Otro equipo del mismo /24, dentro o fuera de la subred de A. */
			const other = (inside: boolean, avoid: number[]): number => {
				for (;;) {
					const candidate = parent.network + random.int(1, 254);
					const isInside = candidate >= subnet.network && candidate <= subnet.broadcast;
					if (isInside !== inside || avoid.includes(candidate)) continue;
					if (inside && roleOf(candidate, subnet) !== 'host') continue;
					return candidate;
				}
			};
			const bInside = random.chance(0.5);
			const cInside = random.chance(0.5);
			const b = other(bInside, [a]);
			const c = other(cInside, [a, b]);
			const options = ['direct', 'gateway'];
			return {
				params: {
					a: formatIp(a),
					prefix,
					b: formatIp(b),
					c: formatIp(c),
					network: formatIp(subnet.network),
					broadcast: formatIp(subnet.broadcast),
					bInside,
					cInside
				},
				fields: [
					{ id: 'b', kind: 'choice', label: 'to', labelArg: formatIp(b), answer: bInside ? 'direct' : 'gateway', options },
					{ id: 'c', kind: 'choice', label: 'to', labelArg: formatIp(c), answer: cInside ? 'direct' : 'gateway', options }
				],
				toolQuery: `/subredes-ipv4?ip=${formatIp(a)}&prefijo=${prefix}&prestados=0`
			};
		}
	},
	{
		id: 'dhcp',
		unit: 3,
		tool: 'dhcp',
		generate(random) {
			const order = ['discover', 'offer', 'request', 'ack'];
			const index = random.int(0, 3);
			return {
				params: { message: order[index] },
				fields: [
					{
						id: 'sender',
						kind: 'choice',
						label: 'sender',
						answer: index % 2 === 0 ? 'client' : 'server',
						options: ['client', 'server']
					},
					{
						id: 'next',
						kind: 'choice',
						label: 'next',
						answer: order[index + 1] ?? 'none',
						options: [...order, 'none']
					}
				]
			};
		}
	},
	{
		id: 'route',
		unit: 3,
		tool: 'routing',
		generate(random) {
			const a = random.int(1, 250);
			const b = random.int(1, 250);
			const c = random.int(1, 250);
			const interfaces = random.shuffle(['Fa0/0', 'Fa0/1', 'Fa1/0', 'Fa1/1', 'Se0/0']);
			const routes = [
				{ network: `10.0.0.0`, prefix: 8 },
				{ network: `10.${a}.0.0`, prefix: 16 },
				{ network: `10.${a}.${b}.0`, prefix: 24 },
				{ network: `172.16.${c}.0`, prefix: 24 }
			];
			if (random.chance(0.6)) routes.push({ network: '0.0.0.0', prefix: 0 });
			const table = random.shuffle(routes.map((route, i) => ({ ...route, out: interfaces[i] })));
			const otherB = b === 250 ? 1 : b + 1;
			const otherA = a === 250 ? 1 : a + 1;
			const destination = random.pick([
				`10.${a}.${b}.${random.int(1, 254)}`,
				`10.${a}.${otherB}.${random.int(1, 254)}`,
				`10.${otherA}.${random.int(0, 255)}.${random.int(1, 254)}`,
				`172.16.${c}.${random.int(1, 254)}`,
				`${random.pick([8, 80, 151, 200])}.${random.int(1, 254)}.${random.int(0, 255)}.${random.int(1, 254)}`
			]);
			const result = lookup(
				table.map((route) => ({ network: ip(route.network), prefix: route.prefix })),
				ip(destination)
			);
			const matching = table.filter((_, i) => result.evaluations[i].matches);
			const best = result.best === null ? null : table[result.best];
			return {
				params: {
					table,
					destination,
					matching: matching.map((route) => `${route.network}/${route.prefix}`),
					best: best ? `${best.network}/${best.prefix}` : null,
					bestPrefix: best?.prefix ?? null,
					out: best?.out ?? null
				},
				fields: [
					{
						id: 'out',
						kind: 'choice',
						label: 'out',
						answer: best ? best.out : 'drop',
						options: [...table.map((route) => route.out), 'drop']
					}
				]
			};
		}
	},
	{
		id: 'ttl',
		unit: 3,
		tool: 'ttl',
		generate(random) {
			const routers = random.int(2, 6);
			const ttl = random.int(1, 8);
			const trip = send(ttl, routers);
			return {
				params: { routers, ttl, diedAt: trip.diedAt, finalTtl: trip.ttlAfter.at(-1) },
				fields: [
					{
						id: 'fate',
						kind: 'choice',
						label: 'fate',
						answer: trip.diedAt === null ? 'arrives' : `router${trip.diedAt}`,
						options: ['arrives', ...Array.from({ length: routers }, (_, i) => `router${i + 1}`)]
					},
					{
						id: 'icmp',
						kind: 'choice',
						label: 'icmp',
						answer: trip.diedAt === null ? 'echoReply' : 'timeExceeded',
						options: ['echoReply', 'timeExceeded', 'unreachable', 'redirect']
					}
				]
			};
		}
	},
	{
		id: 'nat',
		unit: 3,
		tool: 'nat',
		generate(random) {
			const inside = `192.168.1.${random.int(10, 200)}`;
			const gateway = '192.168.1.1';
			const outside = `203.0.113.${random.int(2, 250)}`;
			const server = `198.51.100.${random.int(2, 250)}`;
			const point = random.int(0, 3);
			const source = [inside, outside, server, server][point];
			const destination = [server, server, outside, inside][point];
			const options = random.shuffle([inside, gateway, outside, server]);
			return {
				params: { inside, gateway, outside, server, point, source, destination },
				fields: [
					{ id: 'source', kind: 'choice', label: 'source', answer: source, options },
					{ id: 'destination', kind: 'choice', label: 'destination', answer: destination, options }
				]
			};
		}
	},
	{
		id: 'transport',
		unit: 4,
		tool: 'tcpUdp',
		generate(random) {
			const cases = random
				.shuffle([
					['web', 'tcp'],
					['email', 'tcp'],
					['download', 'tcp'],
					['videoCall', 'udp'],
					['game', 'udp'],
					['voice', 'udp']
				] as const)
				.slice(0, 3);
			return {
				params: { cases: cases.map(([name]) => name) },
				fields: cases.map(([name, answer]) => ({
					id: name,
					kind: 'choice' as const,
					label: 'case',
					labelArg: name,
					answer,
					options: ['tcp', 'udp']
				}))
			};
		}
	},
	{
		id: 'handshake',
		unit: 4,
		tool: 'tcp',
		generate(random) {
			const clientIsn = random.int(1, 90) * 100;
			const serverIsn = random.int(1, 90) * 100 + 50;
			const length = random.pick([10, 20, 50, 100, 200]);
			const [, synAck, ack, , dataAck] = buildExchange(clientIsn, serverIsn, length);
			return {
				params: { clientIsn, serverIsn, length, firstData: clientIsn + 1 },
				fields: [
					{ id: 'flags', kind: 'choice', label: 'flags', answer: 'synAck', options: ['syn', 'synAck', 'ack', 'fin'] },
					{ id: 'synAck', kind: 'number', label: 'synAck', answer: String(synAck.ack) },
					{ id: 'ack', kind: 'number', label: 'ack', answer: String(ack.ack) },
					{ id: 'dataAck', kind: 'number', label: 'dataAck', labelArg: length, answer: String(dataAck.ack) }
				]
			};
		}
	},
	{
		id: 'socket',
		unit: 4,
		tool: 'ports',
		generate(random) {
			const server = `203.0.113.${random.int(2, 250)}`;
			const client = `198.51.100.${random.int(2, 250)}`;
			const clientPort = random.int(49152, 65000);
			const service = random.pick([
				{ id: 'http', port: 80 },
				{ id: 'https', port: 443 },
				{ id: 'ssh', port: 22 }
			]);
			return {
				params: { server, client, clientPort, servicePort: service.port },
				fields: [
					{ id: 'service', kind: 'choice', label: 'service', answer: service.id, options: ['http', 'https', 'ssh'] },
					{ id: 'replyPort', kind: 'number', label: 'replyPort', answer: String(clientPort) },
					{
						id: 'replySource',
						kind: 'choice',
						label: 'replySource',
						answer: `${server}:${service.port}`,
						options: random.shuffle([
							`${server}:${service.port}`,
							`${client}:${clientPort}`,
							`${server}:${clientPort}`,
							`${client}:${service.port}`
						])
					}
				]
			};
		}
	},
	{
		id: 'http',
		unit: 4,
		tool: 'http',
		generate(random) {
			const codes = ['200', '201', '204', '301', '400', '401', '403', '404', '405', '500', '503'];
			const code = random.pick(codes);
			const method = random.pick(['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS']);
			const others = random.shuffle(codes.filter((item) => item !== code)).slice(0, 4);
			return {
				params: { code, method },
				fields: [
					{
						id: 'status',
						kind: 'choice',
						label: 'status',
						labelArg: code,
						answer: code,
						options: [...others, code].sort()
					},
					{
						id: 'method',
						kind: 'choice',
						label: 'method',
						labelArg: method,
						answer: method,
						options: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS']
					}
				]
			};
		}
	},
	{
		id: 'firewall',
		unit: 4,
		tool: 'firewall',
		generate(random) {
			const lan = `192.168.${random.int(1, 200)}`;
			const banned = `203.0.113.${random.int(2, 250)}`;
			const outsider = `198.51.100.${random.int(2, 250)}`;
			const rules: Rule[] = random.shuffle([
				{ action: 'deny', source: `${banned}/32`, protocol: 'any', port: null },
				{ action: 'permit', source: '0.0.0.0/0', protocol: 'tcp', port: 443 },
				{ action: 'permit', source: `${lan}.0/24`, protocol: 'tcp', port: 22 }
			]);
			const packet = random.pick([
				{ source: outsider, protocol: 'tcp' as const, port: 443 },
				{ source: outsider, protocol: 'tcp' as const, port: 22 },
				{ source: `${lan}.${random.int(2, 250)}`, protocol: 'tcp' as const, port: 22 },
				{ source: banned, protocol: 'tcp' as const, port: 443 },
				{ source: outsider, protocol: 'udp' as const, port: 53 },
				{ source: `${lan}.${random.int(2, 250)}`, protocol: 'tcp' as const, port: 80 }
			]);
			const verdict = evaluateRules(rules, packet);
			return {
				params: { rules, packet, decidedBy: verdict.decidedBy, allowed: verdict.allowed },
				fields: [
					{
						id: 'result',
						kind: 'choice',
						label: 'result',
						answer: verdict.allowed ? 'permit' : 'deny',
						options: ['permit', 'deny']
					},
					{
						id: 'rule',
						kind: 'choice',
						label: 'rule',
						answer: verdict.decidedBy === null ? 'default' : String(verdict.decidedBy + 1),
						options: ['1', '2', '3', 'default']
					}
				]
			};
		}
	},
	{
		id: 'cloudModel',
		unit: 5,
		tool: 'cloudModels',
		generate(random) {
			const cases = random
				.shuffle([
					['ec2', 'iaas'],
					['vpc', 'iaas'],
					['servers', 'iaas'],
					['beanstalk', 'paas'],
					['rds', 'paas'],
					['deploy', 'paas'],
					['gmail', 'saas'],
					['zoom', 'saas'],
					['useApp', 'saas']
				] as const)
				.slice(0, 3);
			return {
				params: { cases: cases.map(([name]) => name) },
				fields: cases.map(([name, answer]) => ({
					id: name,
					kind: 'choice' as const,
					label: 'case',
					labelArg: name,
					answer,
					options: ['iaas', 'paas', 'saas']
				}))
			};
		}
	},
	{
		id: 'vpcCidr',
		unit: 5,
		tool: 'vpc',
		generate(random) {
			const second = random.int(0, 200);
			const prefix = random.pick([16, 20]);
			const third = prefix === 20 ? random.pick([0, 16, 32, 64]) : 0;
			const block = subnetOf(ip(`10.${second}.${third}.0`), prefix);
			const lastThird = third + (prefix === 20 ? 15 : 255);
			const candidates = random.shuffle([
				`10.${second}.${random.int(third, lastThird)}.0/24`,
				`10.${second}.${random.int(third, lastThird)}.${random.pick([0, 64, 128])}/26`,
				`10.${second + 1}.${random.int(0, 255)}.0/24`,
				`192.168.${random.int(0, 255)}.0/24`,
				`10.${second}.0.0/${prefix - 4}`
			]);
			const fits = candidates.filter((candidate) => {
				const [address, bits] = candidate.split('/');
				const subnet = subnetOf(ip(address), Number(bits));
				return Number(bits) >= prefix && contains(block, subnet.network) && contains(block, subnet.broadcast);
			});
			return {
				params: { vpc: `${formatIp(block.network)}/${prefix}`, prefix, hostBits: 32 - prefix, size: block.size, fits },
				fields: [
					{ id: 'size', kind: 'number', label: 'size', answer: String(block.size) },
					{ id: 'fits', kind: 'multi', label: 'fits', answer: fits, options: candidates }
				]
			};
		}
	},
	{
		id: 'vpcAccess',
		unit: 5,
		tool: 'vpc',
		generate(random) {
			const config: VpcConfig = {
				igw: random.chance(0.8),
				webRouteToIgw: random.chance(0.75),
				nat: random.chance(0.6),
				dataRouteToNat: random.chance(0.7),
				dataRouteToIgw: false,
				naclWebHttps: random.chance(0.85),
				sgWebHttps: random.chance(0.8),
				sgDataFromWeb: true
			};
			const checks = evaluateVpc(config);
			const blockerOf = (id: string) => checks.find((check) => check.id === id)!.blocker;
			const yesNo = (blocker: string | null) => (blocker === null ? 'yes' : 'no');
			return {
				params: {
					config,
					webPublic: webIsPublic(config),
					webBlocker: blockerOf('internetToWeb'),
					dataBlocker: blockerOf('dataToInternet')
				},
				fields: [
					{
						id: 'webType',
						kind: 'choice',
						label: 'webType',
						answer: webIsPublic(config) ? 'public' : 'private',
						options: ['public', 'private']
					},
					{ id: 'web', kind: 'choice', label: 'web', answer: yesNo(blockerOf('internetToWeb')), options: ['yes', 'no'] },
					{ id: 'data', kind: 'choice', label: 'data', answer: yesNo(blockerOf('dataToInternet')), options: ['yes', 'no'] }
				]
			};
		}
	},
	{
		id: 'availability',
		unit: 5,
		tool: 'availability',
		generate(random) {
			let perZone: number[];
			do {
				perZone = [random.int(0, 3), random.int(0, 3), random.int(0, 3)];
			} while (perZone.reduce((sum, count) => sum + count, 0) < 2);
			const failed = random.int(0, 2);
			const load = random.int(1, 6) * 100;
			const healthy = [0, 1, 2].map((zone) => zone !== failed);
			const result = availabilityStatus(perZone, healthy, load);
			return {
				params: { perZone, failed: 'abc'[failed], load, running: result.running, capacity: result.capacity, state: result.state },
				fields: [
					{ id: 'running', kind: 'number', label: 'running', answer: String(result.running) },
					{
						id: 'state',
						kind: 'choice',
						label: 'state',
						answer: result.state,
						options: ['ok', 'overloaded', 'down']
					}
				]
			};
		}
	}
];

export function exerciseById(id: string): Exercise | undefined {
	return exercises.find((exercise) => exercise.id === id);
}
