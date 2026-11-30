import type { Segment } from '$lib/tcp';

const es = {
	client: 'Cliente',
	server: 'Servidor',
	clientIsn: 'Número de secuencia inicial del cliente',
	serverIsn: 'Número de secuencia inicial del servidor',
	dataLength: 'Bytes de datos que envía el cliente',
	exchange: 'Intercambio de segmentos',
	header: {
		heading: 'Cabecera del segmento de este paso',
		none: 'Todavía no se ha enviado ningún segmento.',
		sourcePort: 'Puerto de origen',
		destinationPort: 'Puerto de destino',
		seq: 'Número de secuencia',
		ack: 'Número de confirmación',
		noAck: 'sin usar',
		flags: 'Indicadores',
		window: 'Ventana',
		data: (bytes: number) => (bytes === 0 ? 'Sin datos' : `${bytes} bytes de datos`)
	},
	steps: {
		start: {
			title: 'Antes de empezar',
			text: 'TCP está orientado a conexión: antes de enviar datos, cliente y servidor deben establecer una conexión lógica. Lo hacen con tres segmentos, el saludo en tres pasos.'
		},
		syn: {
			title: 'SYN: el cliente pide conectar',
			text: 'El cliente envía un segmento con el indicador SYN y su número de secuencia inicial. Todavía no confirma nada, porque no ha recibido nada.'
		},
		synAck: {
			title: 'SYN + ACK: el servidor acepta',
			text: 'El servidor responde con su propio número de secuencia inicial y confirma el del cliente. La confirmación es el número recibido más 1: indica el siguiente que espera.'
		},
		ack: {
			title: 'ACK: el cliente confirma',
			text: 'El cliente confirma el número de secuencia del servidor, también sumando 1. La conexión queda establecida en los dos sentidos.'
		},
		data: {
			title: 'El cliente envía datos',
			text: 'Ahora sí viajan datos. El número de secuencia indica la posición del primer byte que lleva el segmento, para que el receptor pueda ordenarlos y detectar si falta alguno.'
		},
		dataAck: {
			title: 'El servidor confirma los datos',
			text: 'El servidor confirma con el número del siguiente byte que espera: el número de secuencia recibido más los bytes de datos. Si esta confirmación no llegara, el cliente reenviaría el segmento.'
		}
	} satisfies Record<'start' | Segment['id'], { title: string; text: string }>,
	eli10: {
		connection:
			'Es como llamar por teléfono. Antes de contar nada, compruebas que te oyen: «¿me oyes?», «sí, ¿y tú a mí?», «sí». Solo entonces empiezas a hablar. Esos tres mensajes son el saludo de TCP.',
		seq: 'Imagina que mandas un libro página a página. Numeras las páginas para que quien las recibe pueda ponerlas en orden y darse cuenta si falta alguna. Ese número de página es el número de secuencia.',
		ack: 'Cada vez que recibes páginas, respondes: «tengo hasta la 20, mándame la 21». Así quien envía sabe que han llegado. Si no oye respuesta, las manda otra vez.',
		flags: 'Son como banderitas en el sobre. SYN significa «quiero empezar». ACK significa «te confirmo lo que me mandaste». Un mismo sobre puede llevar varias banderitas.',
		ports: 'En una casa viven varias personas. El puerto dice para quién es el mensaje: el 80 es para quien sirve páginas web.',
		window: 'Es la forma de decir «ve despacio, solo me caben tantas páginas ahora mismo». Así el que envía no agobia al que recibe.'
	}
};

const en: typeof es = {
	client: 'Client',
	server: 'Server',
	clientIsn: "Client's initial sequence number",
	serverIsn: "Server's initial sequence number",
	dataLength: 'Bytes of data the client sends',
	exchange: 'Segment exchange',
	header: {
		heading: "Header of this step's segment",
		none: 'No segment has been sent yet.',
		sourcePort: 'Source port',
		destinationPort: 'Destination port',
		seq: 'Sequence number',
		ack: 'Acknowledgment number',
		noAck: 'not used',
		flags: 'Flags',
		window: 'Window',
		data: (bytes) => (bytes === 0 ? 'No data' : `${bytes} bytes of data`)
	},
	steps: {
		start: {
			title: 'Before starting',
			text: 'TCP is connection-oriented: before sending data, client and server must set up a logical connection. They do it with three segments, the three-way handshake.'
		},
		syn: {
			title: 'SYN: the client asks to connect',
			text: 'The client sends a segment with the SYN flag and its initial sequence number. It acknowledges nothing yet, because it has received nothing.'
		},
		synAck: {
			title: 'SYN + ACK: the server accepts',
			text: "The server answers with its own initial sequence number and acknowledges the client's. The acknowledgment is the number received plus 1: it says which one it expects next."
		},
		ack: {
			title: 'ACK: the client confirms',
			text: "The client acknowledges the server's sequence number, also adding 1. The connection is now established in both directions."
		},
		data: {
			title: 'The client sends data',
			text: 'Now data really travels. The sequence number gives the position of the first byte the segment carries, so the receiver can put them in order and notice if any is missing.'
		},
		dataAck: {
			title: 'The server acknowledges the data',
			text: 'The server acknowledges with the number of the next byte it expects: the sequence number received plus the bytes of data. If this acknowledgment did not arrive, the client would send the segment again.'
		}
	},
	eli10: {
		connection:
			'It is like making a phone call. Before saying anything, you check they can hear you: "can you hear me?", "yes, can you hear me?", "yes". Only then do you start talking. Those three messages are TCP\'s handshake.',
		seq: 'Imagine sending a book page by page. You number the pages so whoever gets them can put them in order and notice if one is missing. That page number is the sequence number.',
		ack: 'Each time you receive pages, you answer: "I have up to 20, send me 21". That way the sender knows they arrived. If it hears no answer, it sends them again.',
		flags: 'They are like little flags on the envelope. SYN means "I want to start". ACK means "I confirm what you sent me". One envelope can carry several flags.',
		ports: 'Several people live in one house. The port says who the message is for: 80 is for whoever serves web pages.',
		window: 'It is the way of saying "slow down, I only have room for this many pages right now". That way the sender does not overwhelm the receiver.'
	}
};

export const messages = { es, en };
