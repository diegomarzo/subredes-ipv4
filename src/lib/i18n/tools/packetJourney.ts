import type { StepId } from '$lib/journey';

const es = {
	scenario: 'Destino del paquete de PC A',
	scenarios: {
		otherNetwork: 'PC B, en otra red',
		sameNetwork: 'PC C, en su misma red'
	},
	diagramLabel: 'Dos redes locales unidas por un router',
	nodes: { pcA: 'PC A', pcB: 'PC B', pcC: 'PC C', sw1: 'Switch 1', sw2: 'Switch 2', router: 'Router' },
	network: (cidr: string) => `Red ${cidr}`,
	frame: {
		heading: 'Lo que viaja en este paso',
		nothing: 'Todavía no se ha enviado nada: el equipo está decidiendo.',
		link: 'Trama (nivel de enlace)',
		networkLayer: 'Paquete (nivel de red)',
		noFrame: 'Sin trama: el router ha retirado la que llegó y aún no ha creado la siguiente.',
		sourceMac: 'MAC de origen',
		destinationMac: 'MAC de destino',
		sourceIp: 'IP de origen',
		destinationIp: 'IP de destino',
		ttl: 'TTL',
		broadcast: 'todos',
		changed: 'ha cambiado',
		same: 'igual que antes',
		arpRequest: (ip: string) => `ARP Request: «¿Quién tiene ${ip}? Que me diga su MAC».`,
		arpReply: (ip: string, mac: string) => `ARP Reply: «${ip} soy yo, y mi MAC es ${mac}».`
	},
	arp: {
		heading: 'Tablas ARP',
		of: (name: string) => `Tabla ARP de ${name}`,
		ip: 'Dirección IP',
		mac: 'Dirección MAC',
		empty: 'Vacía'
	},
	steps: {
		decideOther: {
			title: 'PC A decide: ¿está el destino en mi red?',
			text: 'PC A compara el destino con su propia red usando su máscara. 192.168.2.10 no pertenece a 192.168.1.0/24, así que no puede entregarlo directamente: debe enviarlo a su puerta de enlace, 192.168.1.1.'
		},
		arpRequestGateway: {
			title: 'PC A pregunta por la MAC del router',
			text: 'Para enviar una trama hace falta una dirección MAC. PC A no pregunta por la del destino final, sino por la de su puerta de enlace. La pregunta va a todos los equipos de su red; el switch la reenvía por todos sus puertos.'
		},
		arpReplyGateway: {
			title: 'El router responde con su MAC',
			text: 'Solo responde quien tiene esa dirección IP: el router. PC A guarda la respuesta en su tabla ARP para no tener que preguntar cada vez.'
		},
		sendToRouter: {
			title: 'PC A envía la trama al router',
			text: 'Fíjate en las direcciones: la MAC de destino es la del router, pero la IP de destino es la de PC B. La trama solo llega hasta el siguiente salto; el paquete va dirigido al destino final.'
		},
		routerDecides: {
			title: 'El router consulta su tabla de rutas',
			text: 'El router retira la trama y lee la IP de destino. En su tabla, la red 192.168.2.0/24 sale por la interfaz Fa0/1. Antes de reenviar el paquete, resta 1 al TTL.'
		},
		arpRequestDestination: {
			title: 'El router pregunta por la MAC de PC B',
			text: 'En la otra red el router necesita la MAC de PC B. Hace su propia pregunta ARP, esta vez por la interfaz Fa0/1.'
		},
		arpReplyDestination: {
			title: 'PC B responde con su MAC',
			text: 'PC B responde al router, y el router guarda la respuesta en su tabla ARP.'
		},
		deliver: {
			title: 'El router entrega una trama nueva a PC B',
			text: 'El router crea una trama nueva: la MAC de origen es la de su interfaz Fa0/1 y la de destino es la de PC B. Dentro va el mismo paquete IP, con las mismas direcciones IP.'
		},
		received: {
			title: 'PC B recibe el paquete',
			text: 'PC B comprueba el CRC, retira la trama y entrega los datos a las capas superiores. En todo el recorrido las direcciones MAC han cambiado en cada salto y las direcciones IP se han mantenido.'
		},
		decideSame: {
			title: 'PC A decide: ¿está el destino en mi red?',
			text: 'PC A compara el destino con su propia red usando su máscara. 192.168.1.20 pertenece a 192.168.1.0/24, igual que él: puede entregarlo directamente, sin pasar por el router.'
		},
		arpRequestDirect: {
			title: 'PC A pregunta por la MAC de PC C',
			text: 'Como el destino está en su misma red, PC A pregunta directamente por la MAC de PC C. La pregunta llega a todos los equipos de la red, también al router, pero el router no es el aludido y no responde.'
		},
		arpReplyDirect: {
			title: 'PC C responde con su MAC',
			text: 'Solo responde PC C. PC A guarda la respuesta en su tabla ARP.'
		},
		sendDirect: {
			title: 'PC A envía la trama a PC C',
			text: 'La MAC de destino y la IP de destino pertenecen al mismo equipo: PC C. El switch lleva la trama solo por el puerto de PC C. El router no interviene.'
		},
		receivedDirect: {
			title: 'PC C recibe el paquete',
			text: 'PC C comprueba el CRC, retira la trama y entrega los datos a las capas superiores. El TTL no ha cambiado, porque el paquete no ha pasado por ningún router.'
		}
	} satisfies Record<StepId, { title: string; text: string }>,
	eli10: {
		decide:
			'Antes de llevar una carta miras la dirección. Si es de tu misma calle, vas tú andando. Si es de otra calle, se la das al portero de la tuya, que sabe cómo sacarla de allí.',
		arp: 'Sabes en qué número vive tu vecino, pero no cómo se llama. Así que gritas en la calle: «¡el del número 1, que me diga su nombre!». Todos lo oyen, pero solo contesta él. ARP es ese grito.',
		addresses:
			'Imagina una carta dentro de un sobre. En la carta pone la dirección final y nunca se cambia: es la IP. En el sobre pone a quién se la das ahora en mano: es la MAC. En cada tramo se tira el sobre y se pone uno nuevo.',
		router:
			'El router es como una oficina de correos. Abre el sobre, mira la dirección final de la carta, decide por qué puerta tiene que salir y la mete en un sobre nuevo para el siguiente tramo.',
		ttl: 'El paquete lleva un contador de vidas. Cada router le quita una. Aquí empieza con 64 y pasa por un router, así que llega con 63.'
	}
};

const en: typeof es = {
	scenario: "Destination of PC A's packet",
	scenarios: {
		otherNetwork: 'PC B, in another network',
		sameNetwork: 'PC C, in its own network'
	},
	diagramLabel: 'Two local networks joined by a router',
	nodes: { pcA: 'PC A', pcB: 'PC B', pcC: 'PC C', sw1: 'Switch 1', sw2: 'Switch 2', router: 'Router' },
	network: (cidr) => `Network ${cidr}`,
	frame: {
		heading: 'What travels at this step',
		nothing: 'Nothing has been sent yet: the device is deciding.',
		link: 'Frame (data link layer)',
		networkLayer: 'Packet (network layer)',
		noFrame: 'No frame: the router removed the one that arrived and has not built the next one yet.',
		sourceMac: 'Source MAC',
		destinationMac: 'Destination MAC',
		sourceIp: 'Source IP',
		destinationIp: 'Destination IP',
		ttl: 'TTL',
		broadcast: 'everyone',
		changed: 'changed',
		same: 'same as before',
		arpRequest: (ip) => `ARP Request: "Who has ${ip}? Tell me your MAC."`,
		arpReply: (ip, mac) => `ARP Reply: "${ip} is me, and my MAC is ${mac}."`
	},
	arp: {
		heading: 'ARP tables',
		of: (name) => `ARP table of ${name}`,
		ip: 'IP address',
		mac: 'MAC address',
		empty: 'Empty'
	},
	steps: {
		decideOther: {
			title: 'PC A decides: is the destination in my network?',
			text: 'PC A compares the destination with its own network using its mask. 192.168.2.10 does not belong to 192.168.1.0/24, so it cannot deliver it directly: it must send it to its gateway, 192.168.1.1.'
		},
		arpRequestGateway: {
			title: "PC A asks for the router's MAC",
			text: "Sending a frame needs a MAC address. PC A does not ask for the final destination's, but for its gateway's. The question goes to every device in its network; the switch forwards it out of all its ports."
		},
		arpReplyGateway: {
			title: 'The router answers with its MAC',
			text: 'Only the owner of that IP address answers: the router. PC A stores the answer in its ARP table so it does not have to ask every time.'
		},
		sendToRouter: {
			title: 'PC A sends the frame to the router',
			text: "Look at the addresses: the destination MAC is the router's, but the destination IP is PC B's. The frame only goes as far as the next hop; the packet is addressed to the final destination."
		},
		routerDecides: {
			title: 'The router checks its routing table',
			text: 'The router removes the frame and reads the destination IP. In its table, network 192.168.2.0/24 leaves through interface Fa0/1. Before forwarding the packet it subtracts 1 from the TTL.'
		},
		arpRequestDestination: {
			title: "The router asks for PC B's MAC",
			text: "In the other network the router needs PC B's MAC. It asks its own ARP question, this time through interface Fa0/1."
		},
		arpReplyDestination: {
			title: 'PC B answers with its MAC',
			text: 'PC B answers the router, and the router stores the answer in its ARP table.'
		},
		deliver: {
			title: 'The router delivers a new frame to PC B',
			text: "The router builds a new frame: the source MAC is that of its Fa0/1 interface and the destination MAC is PC B's. Inside is the same IP packet, with the same IP addresses."
		},
		received: {
			title: 'PC B receives the packet',
			text: 'PC B checks the CRC, removes the frame and hands the data to the upper layers. Along the whole trip the MAC addresses changed at every hop and the IP addresses stayed the same.'
		},
		decideSame: {
			title: 'PC A decides: is the destination in my network?',
			text: 'PC A compares the destination with its own network using its mask. 192.168.1.20 belongs to 192.168.1.0/24, just like PC A: it can deliver directly, without going through the router.'
		},
		arpRequestDirect: {
			title: "PC A asks for PC C's MAC",
			text: "Since the destination is in its own network, PC A asks directly for PC C's MAC. The question reaches every device in the network, the router too, but the router is not the one being asked and does not answer."
		},
		arpReplyDirect: {
			title: 'PC C answers with its MAC',
			text: 'Only PC C answers. PC A stores the answer in its ARP table.'
		},
		sendDirect: {
			title: 'PC A sends the frame to PC C',
			text: "The destination MAC and the destination IP belong to the same device: PC C. The switch carries the frame out of PC C's port only. The router is not involved."
		},
		receivedDirect: {
			title: 'PC C receives the packet',
			text: 'PC C checks the CRC, removes the frame and hands the data to the upper layers. The TTL has not changed, because the packet did not go through any router.'
		}
	},
	eli10: {
		decide:
			'Before delivering a letter you look at the address. If it is on your own street, you walk it there yourself. If it is on another street, you give it to your street\'s doorman, who knows how to get it out.',
		arp: 'You know which number your neighbour lives at, but not their name. So you shout in the street: "whoever is at number 1, tell me your name!". Everyone hears, but only they answer. ARP is that shout.',
		addresses:
			'Picture a letter inside an envelope. The letter has the final address on it and never changes: that is the IP. The envelope says who you hand it to right now: that is the MAC. On every stretch the envelope is thrown away and a new one is put on.',
		router:
			'The router is like a post office. It opens the envelope, looks at the final address on the letter, decides which door it must leave through and puts it in a new envelope for the next stretch.',
		ttl: 'The packet carries a counter of lives. Every router takes one away. Here it starts with 64 and passes one router, so it arrives with 63.'
	}
};

export const messages = { es, en };
