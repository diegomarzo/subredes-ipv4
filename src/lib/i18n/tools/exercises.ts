import type { ExerciseId, Params } from '$lib/exercises';

export interface ExerciseText {
	title: string;
	summary: string;
	statement: (p: Params) => string[];
	labels: Record<string, (arg?: string | number) => string>;
	/** Texto de una opción; si devuelve undefined se muestra el valor tal cual. */
	option?: (value: string, p: Params) => string | undefined;
	explain: (p: Params) => string[];
}

const routerNumber = (value: string) => Number(value.replace('router', ''));

const esLayers: Record<number, string> = {
	7: 'Aplicación',
	6: 'Presentación',
	5: 'Sesión',
	4: 'Transporte',
	3: 'Red',
	2: 'Enlace de datos',
	1: 'Física'
};
const enLayers: Record<number, string> = {
	7: 'Application',
	6: 'Presentation',
	5: 'Session',
	4: 'Transport',
	3: 'Network',
	2: 'Data link',
	1: 'Physical'
};
const dhcpNames: Record<string, string> = { discover: 'Discover', offer: 'Offer', request: 'Request', ack: 'ACK' };
const volts: Record<string, string> = { '1': '+5 V', '0': '0 V', '-1': '−5 V' };
const icmp: Record<string, string> = {
	echoReply: 'Echo Reply',
	timeExceeded: 'Time Exceeded',
	unreachable: 'Destination Unreachable',
	redirect: 'Redirect'
};

const es = {
	ui: {
		title: 'Ejercicios',
		intro:
			'Practica con ejercicios que se corrigen solos. Los números cambian cada vez, así que puedes repetir cada tipo todas las veces que quieras.',
		choose: 'Tipo de ejercicio',
		check: 'Comprobar',
		another: 'Otro ejercicio de este tipo',
		right: 'Correcto',
		wrong: 'No es correcto',
		expected: 'Respuesta correcta:',
		allRight: 'Todo correcto. Buen trabajo.',
		someWrong: (wrong: number, total: number) =>
			`${wrong === 1 ? 'Hay 1 respuesta que' : `Hay ${wrong} respuestas que`} no ${wrong === 1 ? 'es correcta' : 'son correctas'}, de ${total}. Puedes corregirlas y comprobar de nuevo.`,
		explanation: 'Cómo se resuelve',
		openTool: 'Verlo en la herramienta',
		tool: 'Herramienta relacionada',
		score: (right: number, total: number) => `Aciertos al primer intento: ${right} de ${total}`,
		noScore: 'Todavía no has comprobado ningún ejercicio de este tipo.',
		resetScore: 'Poner a cero',
		share: 'Cada ejercicio tiene su propia dirección: copia la de esta página para compartir exactamente este.',
		number: (seed: number) => `Ejercicio n.º ${seed}`,
		table4b5b: 'Tabla 4B/5B',
		routeTable: { network: 'Red destino', out: 'Salida', default: 'ruta por defecto' },
		practise: 'Practicar con ejercicios de este tema',
		nav: { tools: 'Herramientas', exercises: 'Ejercicios' },
		homeHeading: 'Ejercicios con corrección automática',
		homeText: (count: number) =>
			`${count} tipos de ejercicio sobre las tres unidades, con números distintos cada vez y la solución explicada paso a paso.`,
		homeLink: 'Ir a los ejercicios'
	},
	items: {
		layers: {
			title: 'Capas y encapsulación',
			summary: 'Qué añade cada capa y cómo se corresponden OSI y TCP/IP.',
			statement: (p) => [
				`Un cliente envía una petición HTTP a un servidor. Fíjate en la capa ${p.layer} del modelo OSI: ${esLayers[p.layer]}.`
			],
			labels: {
				added: () => '¿Qué añade esta capa a los datos que recibe de la capa superior?',
				pdu: () => '¿Cómo se llama la unidad de datos resultante?',
				tcpip: (n) => `Otra pregunta: ¿a qué capa del modelo TCP/IP corresponde la capa ${n} de OSI (${esLayers[n as number]})?`
			},
			option: (value) =>
				({
					ports: 'Los puertos de origen y destino',
					ip: 'Las direcciones IP de origen y destino',
					mac: 'Las direcciones MAC de origen y destino',
					segment: 'Segmento',
					packet: 'Paquete',
					frame: 'Trama',
					application: 'Aplicación',
					transport: 'Transporte',
					internet: 'Internet',
					link: 'Enlace o interfaz de red'
				})[value],
			explain: (p) => [
				'Al bajar por las capas se añaden, en este orden: los puertos (segmento), las direcciones IP (paquete) y las direcciones MAC (trama).',
				`La capa ${p.layer}, ${esLayers[p.layer]}, es la que ${p.layer === 4 ? 'añade los puertos y forma el segmento' : p.layer === 3 ? 'añade las direcciones IP y forma el paquete' : 'añade las direcciones MAC y forma la trama'}.`,
				'En TCP/IP, la capa de aplicación reúne las capas 5, 6 y 7 de OSI; transporte es la 4; Internet es la 3; y la de enlace reúne la 1 y la 2.'
			]
		},
		mlt3: {
			title: 'Señal MLT-3',
			summary: 'Dada una secuencia de bits, indica el nivel de voltaje de cada uno.',
			statement: (p) => [
				`Se transmite la secuencia ${p.bits} con codificación MLT-3, usando los niveles +5 V, 0 V y −5 V. La señal parte de 0 V y el primer cambio sube a +5 V.`,
				'Indica el nivel que se transmite para cada bit, en orden.'
			],
			labels: { bit: (bit) => `Bit ${bit}` },
			option: (value) => volts[value],
			explain: () => [
				'Un 1 cambia de nivel; un 0 mantiene el nivel anterior.',
				'Los cambios siguen siempre el mismo ciclo: 0 V, +5 V, 0 V, −5 V, y vuelta a empezar.',
				'Como la señal parte de 0 V, los ceros iniciales se quedan en 0 V y el primer 1 sube a +5 V.'
			]
		},
		fourb5b: {
			title: '4B/5B con inicio de trama',
			summary: 'Codifica una cadena en 4B/5B precedida del delimitador JK.',
			statement: (p) => [
				`Se quiere enviar la cadena ${p.data} codificada en 4B/5B y precedida del delimitador de inicio de trama JK.`,
				'Escribe la secuencia completa que se transmite. Tienes la tabla debajo.'
			],
			labels: { sent: () => 'Secuencia transmitida' },
			explain: () => [
				'Primero va el delimitador de inicio de trama: J = 11000 y K = 10001.',
				'Después, cada grupo de 4 bits de datos se sustituye por su código de 5 bits de la tabla.'
			]
		},
		switch: {
			title: 'Qué hace el switch',
			summary: 'Con una tabla CAM dada, decide por qué puertos sale una trama.',
			statement: (p) => [
				'Un switch tiene cuatro equipos conectados: PC A en el puerto 1, PC B en el 2, PC C en el 3 y PC D en el 4.',
				p.known.length === 0
					? 'Su tabla CAM está vacía.'
					: `Su tabla CAM ya contiene ${p.known.length === 1 ? 'la MAC de' : 'las MAC de'} ${p.known.map((name: string) => `PC ${name}`).join(', ')}.`,
				p.destination
					? `PC ${p.source} envía una trama a PC ${p.destination}.`
					: `PC ${p.source} envía una trama a la dirección de broadcast, FF:FF:FF:FF:FF:FF.`
			],
			labels: {
				ports: () => '¿Por qué puertos sale la trama? Marca todos los que correspondan.',
				learns: () => '¿Anota el switch una MAC nueva en su tabla al recibir esta trama?'
			},
			option: (value) => ({ yes: 'Sí', no: 'No' })[value] ?? `Puerto ${value}`,
			explain: (p) => [
				p.learned
					? `La MAC de origen, la de PC ${p.source}, no estaba en la tabla: el switch la anota junto al puerto ${p.sourcePort}.`
					: `La MAC de origen, la de PC ${p.source}, ya estaba en la tabla: no anota nada nuevo.`,
				p.reason === 'known'
					? `La MAC de PC ${p.destination} está en la tabla, así que la trama sale solo por su puerto: el ${p.outPorts[0]}.`
					: p.reason === 'broadcast'
						? `El destino es la dirección de broadcast: la trama sale por todos los puertos menos el de entrada (${p.outPorts.join(', ')}).`
						: `La MAC de PC ${p.destination} no está en la tabla, así que el switch inunda: la trama sale por todos los puertos menos el de entrada (${p.outPorts.join(', ')}).`
			]
		},
		frame: {
			title: 'Direcciones de una trama',
			summary: 'Qué direcciones MAC e IP lleva una trama en cada punto del camino.',
			statement: (p) => [
				'PC A y PC C están en la red 192.168.1.0/24. PC B está en la red 192.168.2.0/24. Un router une las dos redes: su interfaz Fa0/0 está en la primera y su interfaz Fa0/1, en la segunda.',
				`PC A envía un paquete a ${p.destination === 'pcB' ? 'PC B' : 'PC C'}. Las tablas ARP ya están completas.`,
				p.point === 'leaving'
					? 'Fíjate en la trama en el momento en que sale de PC A.'
					: `Fíjate en la trama en el momento en que llega a ${p.destination === 'pcB' ? 'PC B' : 'PC C'}.`
			],
			labels: {
				destinationMac: () => 'MAC de destino',
				sourceMac: () => 'MAC de origen',
				destinationIp: () => 'IP de destino'
			},
			option: (value) =>
				({
					pcA: 'La de PC A',
					pcB: 'La de PC B',
					pcC: 'La de PC C',
					fa00: 'La de la interfaz Fa0/0 del router',
					fa01: 'La de la interfaz Fa0/1 del router',
					broadcast: 'La de broadcast'
				})[value],
			explain: (p) =>
				p.viaRouter
					? [
							'PC B está en otra red, así que PC A envía la trama a su puerta de enlace: la interfaz Fa0/0 del router.',
							'El router crea una trama nueva para la segunda red: la MAC de origen es la de su interfaz Fa0/1 y la de destino, la de PC B.',
							'Las direcciones MAC cambian en cada salto, pero las direcciones IP no: la IP de destino es la de PC B durante todo el recorrido.'
						]
					: [
							'PC C está en la misma red que PC A, así que la entrega es directa y no interviene el router.',
							'La trama va de la MAC de PC A a la MAC de PC C, y la IP de destino es la de PC C, tanto al salir como al llegar.'
						]
		},
		subnet: {
			title: 'Datos de una red',
			summary: 'Dirección de red, broadcast, primera dirección y número de equipos.',
			statement: (p) => [`Un equipo tiene la dirección ${p.ip}/${p.prefix}.`, 'Calcula los datos de su red.'],
			labels: {
				network: () => 'Dirección de red',
				broadcast: () => 'Dirección de broadcast',
				first: () => 'Primera dirección utilizable (la puerta de enlace habitual)',
				hosts: () => 'Número de equipos posibles'
			},
			explain: (p) => [
				`El prefijo /${p.prefix} equivale a la máscara ${p.mask}: ${p.prefix} bits de red y ${p.hostBits} de host.`,
				`Con todos los bits de host a 0 se obtiene la dirección de red: ${p.network}.`,
				`Con todos los bits de host a 1, la de broadcast: ${p.broadcast}.`,
				`La primera dirección utilizable es la siguiente a la de red: ${p.first}.`,
				`Equipos posibles: 2 elevado a ${p.hostBits}, menos 2, es decir, ${p.hosts}.`
			]
		},
		split: {
			title: 'Dividir en subredes',
			summary: 'Divide una red en partes iguales y localiza la subred de un equipo.',
			statement: (p) => [
				`La red ${p.parent} se divide en ${p.count} subredes iguales.`,
				`Responde para la subred a la que pertenece el equipo ${p.host}.`
			],
			labels: {
				prefix: () => 'Prefijo de las subredes (el número que va tras la barra)',
				network: () => 'Dirección de la subred',
				broadcast: () => 'Dirección de broadcast de la subred',
				hosts: () => 'Equipos posibles en cada subred'
			},
			explain: (p) => [
				`Para ${p.count} subredes hacen falta ${p.borrowed} ${p.borrowed === 1 ? 'bit prestado' : 'bits prestados'}, porque 2 elevado a ${p.borrowed} es ${p.count}. El prefijo pasa de /24 a /${p.prefix}.`,
				`Cada subred tiene ${p.size} direcciones, así que empiezan en los múltiplos de ${p.size}: 0, ${p.size}${p.size * 2 < 256 ? `, ${p.size * 2}` : ''}…`,
				`${p.host} cae en el bloque que empieza en ${p.network} y termina en ${p.broadcast}.`,
				`Equipos por subred: ${p.size} menos 2, es decir, ${p.hosts}.`
			]
		},
		sameNetwork: {
			title: '¿Entrega directa o puerta de enlace?',
			summary: 'Decide si un destino está en la misma subred que el origen.',
			statement: (p) => [
				`PC A tiene la dirección ${p.a}/${p.prefix}.`,
				'Indica cómo envía un paquete a cada uno de estos destinos.'
			],
			labels: { to: (address) => `Destino ${address}` },
			option: (value) =>
				({
					direct: 'Directamente: pregunta por ARP la MAC del destino',
					gateway: 'A través de su puerta de enlace: pregunta por ARP la MAC del router'
				})[value],
			explain: (p) => [
				`La subred de PC A va de ${p.network} (red) a ${p.broadcast} (broadcast).`,
				`${p.b} ${p.bInside ? 'está dentro de ese rango: entrega directa.' : 'está fuera de ese rango: va por la puerta de enlace.'}`,
				`${p.c} ${p.cInside ? 'está dentro de ese rango: entrega directa.' : 'está fuera de ese rango: va por la puerta de enlace.'}`
			]
		},
		dhcp: {
			title: 'Mensajes de DHCP',
			summary: 'Quién envía cada mensaje del proceso DORA y cuál viene después.',
			statement: (p) => [`En el proceso DHCP, fíjate en el mensaje ${dhcpNames[p.message]}.`],
			labels: {
				sender: () => '¿Quién lo envía?',
				next: () => '¿Qué mensaje viene justo después?'
			},
			option: (value) =>
				({
					client: 'El equipo que pide la dirección',
					server: 'El servidor DHCP',
					none: 'Ninguno: es el último',
					...dhcpNames
				})[value],
			explain: () => [
				'El orden es Discover, Offer, Request y ACK. Sus iniciales forman DORA.',
				'Discover y Request los envía el equipo que pide la dirección; Offer y ACK, el servidor DHCP.'
			]
		},
		route: {
			title: 'Elegir la ruta',
			summary: 'Aplica la coincidencia de prefijo más largo en una tabla de rutas.',
			statement: (p) => [
				`Un router recibe un paquete con destino ${p.destination}. Su tabla de rutas es la que ves debajo.`
			],
			labels: { out: () => '¿Por dónde reenvía el paquete?' },
			option: (value) =>
				value === 'drop'
					? 'Por ninguna: lo descarta y responde con ICMP Destination Unreachable'
					: `Por ${value}`,
			explain: (p) =>
				p.best === null
					? [
							'Ninguna red de la tabla contiene al destino, y no hay ruta por defecto (0.0.0.0/0).',
							'El router no puede entregarlo: lo descarta y responde al origen con ICMP Destination Unreachable.'
						]
					: [
							`Rutas cuya red contiene al destino: ${p.matching.join(', ')}.`,
							p.bestPrefix === 0
								? `Solo coincide la ruta por defecto, así que se usa esa: sale por ${p.out}.`
								: `Gana la de prefijo más largo, ${p.best}, porque es la más concreta: sale por ${p.out}.`
						]
		},
		ttl: {
			title: 'TTL y mensajes ICMP',
			summary: 'Averigua si un paquete llega y qué mensaje ICMP vuelve.',
			statement: (p) => [
				`PC A hace ping a un servidor situado detrás de ${p.routers} routers. El paquete sale con TTL = ${p.ttl}. Ningún router tiene problemas de encaminamiento.`
			],
			labels: {
				fate: () => '¿Qué ocurre con el paquete?',
				icmp: () => '¿Qué mensaje ICMP recibe PC A?'
			},
			option: (value) =>
				value === 'arrives'
					? 'Llega al servidor'
					: value.startsWith('router')
						? `Lo descarta el router ${routerNumber(value)}`
						: icmp[value],
			explain: (p) => [
				'Cada router resta 1 al TTL antes de reenviar el paquete. Si el resultado es 0, lo descarta.',
				p.diedAt === null
					? `Tras los ${p.routers} routers el TTL vale ${p.finalTtl}, mayor que 0: el paquete llega y el servidor responde con Echo Reply.`
					: `En el router ${p.diedAt} el TTL llega a 0: ese router descarta el paquete y envía a PC A un Time Exceeded.`
			]
		},
		nat: {
			title: 'Direcciones con NAT',
			summary: 'Qué direcciones IP lleva un paquete antes y después de pasar por el router.',
			statement: (p) => [
				`Un portátil con la dirección ${p.inside} pide una página al servidor ${p.server}. Sale a Internet por un router con NAT cuya dirección privada es ${p.gateway} y cuya dirección pública es ${p.outside}.`,
				[
					'Fíjate en el paquete de la petición cuando sale del portátil, todavía dentro de la red de casa.',
					'Fíjate en el paquete de la petición cuando ya ha pasado por el router y viaja por Internet.',
					'Fíjate en el paquete de la respuesta del servidor mientras viaja por Internet.',
					'Fíjate en el paquete de la respuesta cuando el router ya lo ha pasado a la red de casa.'
				][p.point]
			],
			labels: { source: () => 'IP de origen', destination: () => 'IP de destino' },
			explain: () => [
				'Al salir a Internet, el router sustituye la IP de origen privada por su IP pública.',
				'El servidor solo ve la IP pública del router, así que responde a ella.',
				'Al volver, el router sustituye la IP de destino pública por la IP privada del portátil.',
				'La dirección privada del router (su lado de casa) no aparece en estos paquetes: solo sirve de puerta de enlace.'
			]
		}
	} satisfies Record<ExerciseId, ExerciseText>
};

const en: { ui: typeof es.ui; items: Record<ExerciseId, ExerciseText> } = {
	ui: {
		title: 'Exercises',
		intro:
			'Practise with exercises that mark themselves. The numbers change every time, so you can repeat each type as often as you like.',
		choose: 'Exercise type',
		check: 'Check',
		another: 'Another exercise of this type',
		right: 'Correct',
		wrong: 'Not correct',
		expected: 'Correct answer:',
		allRight: 'All correct. Well done.',
		someWrong: (wrong, total) =>
			`${wrong === 1 ? '1 answer is' : `${wrong} answers are`} not correct, out of ${total}. You can fix ${wrong === 1 ? 'it' : 'them'} and check again.`,
		explanation: 'How to solve it',
		openTool: 'See it in the tool',
		tool: 'Related tool',
		score: (right, total) => `Right at the first attempt: ${right} of ${total}`,
		noScore: 'You have not checked any exercise of this type yet.',
		resetScore: 'Reset',
		share: "Each exercise has its own address: copy this page's address to share exactly this one.",
		number: (seed) => `Exercise no. ${seed}`,
		table4b5b: '4B/5B table',
		routeTable: { network: 'Destination network', out: 'Output', default: 'default route' },
		practise: 'Practise with exercises on this topic',
		nav: { tools: 'Tools', exercises: 'Exercises' },
		homeHeading: 'Self-marking exercises',
		homeText: (count) =>
			`${count} exercise types across the three units, with different numbers every time and the solution explained step by step.`,
		homeLink: 'Go to the exercises'
	},
	items: {
		layers: {
			title: 'Layers and encapsulation',
			summary: 'What each layer adds and how OSI and TCP/IP map to each other.',
			statement: (p) => [
				`A client sends an HTTP request to a server. Look at layer ${p.layer} of the OSI model: ${enLayers[p.layer]}.`
			],
			labels: {
				added: () => 'What does this layer add to the data it gets from the layer above?',
				pdu: () => 'What is the resulting data unit called?',
				tcpip: (n) => `Another question: which TCP/IP layer does OSI layer ${n} (${enLayers[n as number]}) correspond to?`
			},
			option: (value) =>
				({
					ports: 'The source and destination ports',
					ip: 'The source and destination IP addresses',
					mac: 'The source and destination MAC addresses',
					segment: 'Segment',
					packet: 'Packet',
					frame: 'Frame',
					application: 'Application',
					transport: 'Transport',
					internet: 'Internet',
					link: 'Link or network interface'
				})[value],
			explain: (p) => [
				'Going down the layers, these are added in this order: ports (segment), IP addresses (packet) and MAC addresses (frame).',
				`Layer ${p.layer}, ${enLayers[p.layer]}, is the one that ${p.layer === 4 ? 'adds the ports and forms the segment' : p.layer === 3 ? 'adds the IP addresses and forms the packet' : 'adds the MAC addresses and forms the frame'}.`,
				'In TCP/IP, the application layer groups OSI layers 5, 6 and 7; transport is layer 4; Internet is layer 3; and the link layer groups layers 1 and 2.'
			]
		},
		mlt3: {
			title: 'MLT-3 signal',
			summary: 'Given a bit sequence, give the voltage level for each bit.',
			statement: (p) => [
				`The sequence ${p.bits} is transmitted with MLT-3 coding, using the levels +5 V, 0 V and −5 V. The signal starts at 0 V and the first change goes up to +5 V.`,
				'Give the level transmitted for each bit, in order.'
			],
			labels: { bit: (bit) => `Bit ${bit}` },
			option: (value) => volts[value],
			explain: () => [
				'A 1 changes level; a 0 keeps the previous level.',
				'The changes always follow the same cycle: 0 V, +5 V, 0 V, −5 V, and round again.',
				'Since the signal starts at 0 V, any leading zeros stay at 0 V and the first 1 goes up to +5 V.'
			]
		},
		fourb5b: {
			title: '4B/5B with start of frame',
			summary: 'Encode a string in 4B/5B preceded by the JK delimiter.',
			statement: (p) => [
				`The string ${p.data} is to be sent encoded in 4B/5B and preceded by the JK start-of-frame delimiter.`,
				'Type the complete sequence that is transmitted. The table is below.'
			],
			labels: { sent: () => 'Transmitted sequence' },
			explain: () => [
				'The start-of-frame delimiter goes first: J = 11000 and K = 10001.',
				'Then each group of 4 data bits is replaced by its 5-bit code from the table.'
			]
		},
		switch: {
			title: 'What the switch does',
			summary: 'Given a CAM table, decide which ports a frame leaves through.',
			statement: (p) => [
				'A switch has four devices connected: PC A on port 1, PC B on port 2, PC C on port 3 and PC D on port 4.',
				p.known.length === 0
					? 'Its CAM table is empty.'
					: `Its CAM table already holds the ${p.known.length === 1 ? 'MAC of' : 'MACs of'} ${p.known.map((name: string) => `PC ${name}`).join(', ')}.`,
				p.destination
					? `PC ${p.source} sends a frame to PC ${p.destination}.`
					: `PC ${p.source} sends a frame to the broadcast address, FF:FF:FF:FF:FF:FF.`
			],
			labels: {
				ports: () => 'Which ports does the frame leave through? Tick all that apply.',
				learns: () => 'Does the switch write a new MAC in its table when it receives this frame?'
			},
			option: (value) => ({ yes: 'Yes', no: 'No' })[value] ?? `Port ${value}`,
			explain: (p) => [
				p.learned
					? `The source MAC, PC ${p.source}'s, was not in the table: the switch writes it down next to port ${p.sourcePort}.`
					: `The source MAC, PC ${p.source}'s, was already in the table: nothing new is written.`,
				p.reason === 'known'
					? `PC ${p.destination}'s MAC is in the table, so the frame leaves through its port only: port ${p.outPorts[0]}.`
					: p.reason === 'broadcast'
						? `The destination is the broadcast address: the frame leaves through every port except the incoming one (${p.outPorts.join(', ')}).`
						: `PC ${p.destination}'s MAC is not in the table, so the switch floods: the frame leaves through every port except the incoming one (${p.outPorts.join(', ')}).`
			]
		},
		frame: {
			title: 'Addresses in a frame',
			summary: 'Which MAC and IP addresses a frame carries at each point of the path.',
			statement: (p) => [
				'PC A and PC C are in network 192.168.1.0/24. PC B is in network 192.168.2.0/24. A router joins the two networks: its Fa0/0 interface is in the first and its Fa0/1 interface in the second.',
				`PC A sends a packet to ${p.destination === 'pcB' ? 'PC B' : 'PC C'}. The ARP tables are already complete.`,
				p.point === 'leaving'
					? 'Look at the frame at the moment it leaves PC A.'
					: `Look at the frame at the moment it reaches ${p.destination === 'pcB' ? 'PC B' : 'PC C'}.`
			],
			labels: {
				destinationMac: () => 'Destination MAC',
				sourceMac: () => 'Source MAC',
				destinationIp: () => 'Destination IP'
			},
			option: (value) =>
				({
					pcA: "PC A's",
					pcB: "PC B's",
					pcC: "PC C's",
					fa00: "The router's Fa0/0 interface",
					fa01: "The router's Fa0/1 interface",
					broadcast: 'The broadcast address'
				})[value],
			explain: (p) =>
				p.viaRouter
					? [
							"PC B is in another network, so PC A sends the frame to its gateway: the router's Fa0/0 interface.",
							"The router builds a new frame for the second network: the source MAC is that of its Fa0/1 interface and the destination MAC is PC B's.",
							"MAC addresses change at every hop, but IP addresses do not: the destination IP is PC B's for the whole trip."
						]
					: [
							'PC C is in the same network as PC A, so delivery is direct and the router is not involved.',
							"The frame goes from PC A's MAC to PC C's MAC, and the destination IP is PC C's, both when leaving and when arriving."
						]
		},
		subnet: {
			title: 'Facts about a network',
			summary: 'Network address, broadcast, first address and number of devices.',
			statement: (p) => [`A device has the address ${p.ip}/${p.prefix}.`, 'Work out the facts about its network.'],
			labels: {
				network: () => 'Network address',
				broadcast: () => 'Broadcast address',
				first: () => 'First usable address (the usual gateway)',
				hosts: () => 'Number of possible devices'
			},
			explain: (p) => [
				`The prefix /${p.prefix} is the same as the mask ${p.mask}: ${p.prefix} network bits and ${p.hostBits} host bits.`,
				`With all host bits set to 0 you get the network address: ${p.network}.`,
				`With all host bits set to 1, the broadcast address: ${p.broadcast}.`,
				`The first usable address is the one after the network address: ${p.first}.`,
				`Possible devices: 2 to the power of ${p.hostBits}, minus 2, which is ${p.hosts}.`
			]
		},
		split: {
			title: 'Splitting into subnets',
			summary: "Split a network into equal parts and find a device's subnet.",
			statement: (p) => [
				`The network ${p.parent} is split into ${p.count} equal subnets.`,
				`Answer for the subnet that the device ${p.host} belongs to.`
			],
			labels: {
				prefix: () => 'Prefix of the subnets (the number after the slash)',
				network: () => 'Subnet address',
				broadcast: () => "Subnet's broadcast address",
				hosts: () => 'Possible devices in each subnet'
			},
			explain: (p) => [
				`${p.count} subnets need ${p.borrowed} borrowed ${p.borrowed === 1 ? 'bit' : 'bits'}, because 2 to the power of ${p.borrowed} is ${p.count}. The prefix goes from /24 to /${p.prefix}.`,
				`Each subnet has ${p.size} addresses, so they start at the multiples of ${p.size}: 0, ${p.size}${p.size * 2 < 256 ? `, ${p.size * 2}` : ''}…`,
				`${p.host} falls in the block that starts at ${p.network} and ends at ${p.broadcast}.`,
				`Devices per subnet: ${p.size} minus 2, which is ${p.hosts}.`
			]
		},
		sameNetwork: {
			title: 'Direct delivery or gateway?',
			summary: 'Decide whether a destination is in the same subnet as the source.',
			statement: (p) => [
				`PC A has the address ${p.a}/${p.prefix}.`,
				'Say how it sends a packet to each of these destinations.'
			],
			labels: { to: (address) => `Destination ${address}` },
			option: (value) =>
				({
					direct: "Directly: it uses ARP to ask for the destination's MAC",
					gateway: "Through its gateway: it uses ARP to ask for the router's MAC"
				})[value],
			explain: (p) => [
				`PC A's subnet goes from ${p.network} (network) to ${p.broadcast} (broadcast).`,
				`${p.b} ${p.bInside ? 'is inside that range: direct delivery.' : 'is outside that range: it goes through the gateway.'}`,
				`${p.c} ${p.cInside ? 'is inside that range: direct delivery.' : 'is outside that range: it goes through the gateway.'}`
			]
		},
		dhcp: {
			title: 'DHCP messages',
			summary: 'Who sends each message of the DORA process and which comes next.',
			statement: (p) => [`In the DHCP process, look at the ${dhcpNames[p.message]} message.`],
			labels: {
				sender: () => 'Who sends it?',
				next: () => 'Which message comes right after it?'
			},
			option: (value) =>
				({
					client: 'The device asking for an address',
					server: 'The DHCP server',
					none: 'None: it is the last one',
					...dhcpNames
				})[value],
			explain: () => [
				'The order is Discover, Offer, Request and ACK. Their initials spell DORA.',
				'Discover and Request are sent by the device asking for an address; Offer and ACK, by the DHCP server.'
			]
		},
		route: {
			title: 'Choosing the route',
			summary: 'Apply longest prefix match on a routing table.',
			statement: (p) => [
				`A router receives a packet with destination ${p.destination}. Its routing table is shown below.`
			],
			labels: { out: () => 'Where does it forward the packet?' },
			option: (value) =>
				value === 'drop'
					? 'Nowhere: it discards it and answers with ICMP Destination Unreachable'
					: `Through ${value}`,
			explain: (p) =>
				p.best === null
					? [
							'No network in the table contains the destination, and there is no default route (0.0.0.0/0).',
							'The router cannot deliver it: it discards it and answers the source with ICMP Destination Unreachable.'
						]
					: [
							`Routes whose network contains the destination: ${p.matching.join(', ')}.`,
							p.bestPrefix === 0
								? `Only the default route matches, so that one is used: it leaves through ${p.out}.`
								: `The one with the longest prefix wins, ${p.best}, because it is the most specific: it leaves through ${p.out}.`
						]
		},
		ttl: {
			title: 'TTL and ICMP messages',
			summary: 'Work out whether a packet arrives and which ICMP message comes back.',
			statement: (p) => [
				`PC A pings a server that is behind ${p.routers} routers. The packet leaves with TTL = ${p.ttl}. No router has routing problems.`
			],
			labels: {
				fate: () => 'What happens to the packet?',
				icmp: () => 'Which ICMP message does PC A receive?'
			},
			option: (value) =>
				value === 'arrives'
					? 'It reaches the server'
					: value.startsWith('router')
						? `Router ${routerNumber(value)} discards it`
						: icmp[value],
			explain: (p) => [
				'Every router subtracts 1 from the TTL before forwarding the packet. If the result is 0, it discards it.',
				p.diedAt === null
					? `After all ${p.routers} routers the TTL is ${p.finalTtl}, greater than 0: the packet arrives and the server answers with Echo Reply.`
					: `At router ${p.diedAt} the TTL reaches 0: that router discards the packet and sends PC A a Time Exceeded.`
			]
		},
		nat: {
			title: 'Addresses with NAT',
			summary: 'Which IP addresses a packet carries before and after passing the router.',
			statement: (p) => [
				`A laptop with the address ${p.inside} asks the server ${p.server} for a page. It reaches the Internet through a NAT router whose private address is ${p.gateway} and whose public address is ${p.outside}.`,
				[
					'Look at the request packet when it leaves the laptop, still inside the home network.',
					'Look at the request packet once it has passed the router and is travelling across the Internet.',
					"Look at the server's reply packet while it travels across the Internet.",
					'Look at the reply packet once the router has passed it into the home network.'
				][p.point]
			],
			labels: { source: () => 'Source IP', destination: () => 'Destination IP' },
			explain: () => [
				'On the way out to the Internet, the router replaces the private source IP with its public IP.',
				"The server only sees the router's public IP, so it answers that.",
				"On the way back, the router replaces the public destination IP with the laptop's private IP.",
				"The router's private address (its home side) does not appear in these packets: it only serves as the gateway."
			]
		}
	}
};

export const messages = { es, en };
