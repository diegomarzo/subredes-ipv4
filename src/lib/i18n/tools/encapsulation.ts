const es = {
	client: 'Cliente',
	server: 'Servidor',
	sends: 'Envía hacia la red: encapsulación',
	receives: 'Recibe desde la red: desencapsulación',
	osi: 'Modelo OSI',
	tcpip: 'Modelo TCP/IP',
	layer: (n: number) => `Capa ${n}`,
	layers: {
		7: { name: 'Aplicación', examples: 'HTTP, DNS' },
		6: { name: 'Presentación', examples: 'Codificación, cifrado y compresión: ASCII, SSL, GZIP' },
		5: { name: 'Sesión', examples: '' },
		4: { name: 'Transporte', examples: 'TCP, UDP' },
		3: { name: 'Red', examples: 'IP' },
		2: { name: 'Enlace de datos', examples: 'Ethernet' },
		1: { name: 'Física', examples: 'Señales por el medio' }
	} as Record<number, { name: string; examples: string }>,
	tcpipLayers: {
		application: 'Aplicación',
		transport: 'Transporte',
		internet: 'Internet',
		link: 'Enlace o interfaz de red'
	},
	pdu: {
		heading: 'Lo que maneja esta capa',
		names: ['Datos', 'Segmento', 'Paquete', 'Trama', 'Bits'],
		data: 'Datos',
		ports: 'Puertos',
		ip: 'Direcciones IP',
		mac: 'Direcciones MAC',
		source: 'origen',
		destination: 'destino',
		added: 'se añade aquí',
		removed: 'se retira aquí',
		signal: 'La trama completa viaja como una secuencia de bits convertida en señal.'
	},
	steps: [
		'Las tres capas superiores preparan los datos: la aplicación crea la petición HTTP, la presentación la codifica, cifra o comprime, y la sesión mantiene el diálogo abierto.',
		'La capa de transporte añade los puertos de origen y de destino. El puerto de destino indica qué servicio debe recibir los datos. El resultado es un segmento.',
		'La capa de red añade las direcciones IP de origen y de destino. Identifican los dos extremos de la comunicación. El resultado es un paquete.',
		'La capa de enlace añade las direcciones MAC de origen y de destino, y un código para detectar errores. La MAC de destino es la del siguiente salto. El resultado es una trama.',
		'La capa física convierte los bits de la trama en una señal eléctrica, óptica o de radio, y la envía por el medio.',
		'La capa física del servidor recibe la señal y la convierte de nuevo en bits.',
		'La capa de enlace comprueba que la MAC de destino es la suya y que no hay errores. Retira su cabecera y pasa el paquete hacia arriba.',
		'La capa de red comprueba que la IP de destino es la suya. Retira su cabecera y pasa el segmento hacia arriba.',
		'La capa de transporte mira el puerto de destino para saber a qué servicio entregar los datos, y retira su cabecera.',
		'Las capas superiores deshacen el cifrado o la compresión y entregan los datos al servicio (daemon) que escucha en ese puerto: el servidor web recibe la petición.'
	],
	eli10: {
		layers:
			'Mandar un mensaje por una red es un trabajo muy grande, así que se reparte entre varios trabajadores en fila. Cada uno hace una sola cosa y le pasa el resultado al siguiente. A cada trabajador lo llamamos capa.',
		encapsulation:
			'Es como mandar un regalo: primero lo metes en una caja, la caja en un sobre con la dirección y el sobre en la saca del cartero. Cada capa añade su propio envoltorio con la información que necesita.',
		deencapsulation:
			'Al llegar se hace lo mismo al revés: se abre la saca, luego el sobre, luego la caja, hasta que queda solo el regalo. Cada capa quita el envoltorio que puso su compañera del otro lado.',
		segment:
			'En una casa viven varias personas. El puerto dice para cuál de ellas es el mensaje: el 80 es para la que sirve páginas web.',
		packet: 'La dirección IP es la dirección completa de la casa. Con ella, los carteros saben a qué ciudad y a qué calle llevar el mensaje.',
		frame: 'La dirección MAC dice a quién hay que darle el mensaje en mano ahora mismo, en este tramo del camino. Cambia en cada tramo; la dirección IP no.',
		bits: 'Al final todo se convierte en ceros y unos, y los ceros y unos en electricidad, luz u ondas. Es el camión que de verdad viaja por la carretera.',
		models:
			'Son dos dibujos del mismo edificio. OSI lo pinta con 7 pisos, muy detallado, para explicar. TCP/IP lo pinta con 4, juntando algunos, y es el que usa Internet de verdad.'
	}
};

const en: typeof es = {
	client: 'Client',
	server: 'Server',
	sends: 'Sends to the network: encapsulation',
	receives: 'Receives from the network: de-encapsulation',
	osi: 'OSI model',
	tcpip: 'TCP/IP model',
	layer: (n) => `Layer ${n}`,
	layers: {
		7: { name: 'Application', examples: 'HTTP, DNS' },
		6: { name: 'Presentation', examples: 'Encoding, encryption and compression: ASCII, SSL, GZIP' },
		5: { name: 'Session', examples: '' },
		4: { name: 'Transport', examples: 'TCP, UDP' },
		3: { name: 'Network', examples: 'IP' },
		2: { name: 'Data link', examples: 'Ethernet' },
		1: { name: 'Physical', examples: 'Signals on the medium' }
	},
	tcpipLayers: {
		application: 'Application',
		transport: 'Transport',
		internet: 'Internet',
		link: 'Link or network interface'
	},
	pdu: {
		heading: 'What this layer handles',
		names: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'],
		data: 'Data',
		ports: 'Ports',
		ip: 'IP addresses',
		mac: 'MAC addresses',
		source: 'source',
		destination: 'destination',
		added: 'added here',
		removed: 'removed here',
		signal: 'The whole frame travels as a sequence of bits turned into a signal.'
	},
	steps: [
		'The three upper layers prepare the data: the application creates the HTTP request, presentation encodes, encrypts or compresses it, and session keeps the dialogue open.',
		'The transport layer adds the source and destination ports. The destination port says which service should get the data. The result is a segment.',
		'The network layer adds the source and destination IP addresses. They identify the two ends of the communication. The result is a packet.',
		'The data link layer adds the source and destination MAC addresses, and a code to detect errors. The destination MAC is that of the next hop. The result is a frame.',
		"The physical layer turns the frame's bits into an electrical, optical or radio signal and sends it over the medium.",
		"The server's physical layer receives the signal and turns it back into bits.",
		'The data link layer checks that the destination MAC is its own and that there are no errors. It removes its header and passes the packet up.',
		'The network layer checks that the destination IP is its own. It removes its header and passes the segment up.',
		'The transport layer looks at the destination port to know which service to hand the data to, and removes its header.',
		'The upper layers undo the encryption or compression and hand the data to the service (daemon) listening on that port: the web server gets the request.'
	],
	eli10: {
		layers:
			'Sending a message across a network is a very big job, so it is shared out among several workers in a line. Each one does a single thing and passes the result to the next. We call each worker a layer.',
		encapsulation:
			'It is like sending a present: first you put it in a box, the box in an envelope with the address, and the envelope in the postman\'s sack. Each layer adds its own wrapping with the information it needs.',
		deencapsulation:
			'On arrival the same thing happens backwards: the sack is opened, then the envelope, then the box, until only the present is left. Each layer removes the wrapping its partner on the other side put on.',
		segment:
			'Several people live in one house. The port says which of them the message is for: 80 is for the one who serves web pages.',
		packet: 'The IP address is the full address of the house. With it, the postmen know which city and which street to take the message to.',
		frame: 'The MAC address says who to hand the message to right now, on this stretch of the trip. It changes on every stretch; the IP address does not.',
		bits: 'In the end everything becomes zeros and ones, and the zeros and ones become electricity, light or waves. That is the lorry that actually travels down the road.',
		models:
			'They are two drawings of the same building. OSI draws it with 7 floors, in great detail, for explaining. TCP/IP draws it with 4, joining some together, and it is the one the Internet really uses.'
	}
};

export const messages = { es, en };
