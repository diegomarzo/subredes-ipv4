const es = {
	message: 'Mensaje que quieres enviar',
	messageHelp: 'Se divide en trozos de 4 caracteres. Cada trozo viaja por separado.',
	lose: 'Elige qué trozos se pierden por el camino',
	chunk: (n: number) => `Trozo ${n}`,
	lost: 'se pierde',
	arrives: 'llega',
	noneLost: 'Ahora mismo no se pierde ninguno. Marca alguno para ver la diferencia.',
	tcp: {
		heading: 'Con TCP',
		tagline: 'Orientado a conexión: prioriza la fiabilidad',
		handshake: 'Antes de enviar, establece la conexión con el saludo en tres pasos.',
		sent: 'enviado y confirmado',
		resent: 'perdido: no llega la confirmación, así que se reenvía',
		received: 'Lo que recibe la aplicación',
		complete: 'El mensaje llega completo, en orden y sin duplicados.'
	},
	udp: {
		heading: 'Con UDP',
		tagline: 'Sin conexión: prioriza la velocidad',
		handshake: 'No establece conexión: empieza a enviar directamente.',
		sent: 'enviado, sin confirmación',
		gone: 'perdido: nadie lo reenvía',
		received: 'Lo que recibe la aplicación',
		complete: 'Esta vez ha llegado todo, pero UDP no lo ha comprobado ni lo garantiza.',
		gaps: (count: number) =>
			`${count === 1 ? 'Falta 1 trozo' : `Faltan ${count} trozos`}. UDP no avisa: es la aplicación la que decide qué hacer.`
	},
	messagesOnWire: 'Mensajes que circulan por la red',
	retransmissions: 'Reenvíos',
	verdict: {
		heading: '¿Cuál conviene?',
		tcp: 'TCP, cuando todo tiene que llegar bien aunque tarde más: páginas web, correo, descargar un archivo.',
		udp: 'UDP, cuando importa más no esperar que recibirlo todo: una videollamada o un juego en línea. Es mejor perder una palabra que quedarse varios segundos esperando.'
	},
	eli10: {
		split:
			'Un mensaje largo no cabe en un solo viaje, así que se corta en trozos. Cada trozo viaja por su cuenta y al llegar se vuelven a juntar.',
		tcp: 'TCP es como una carta certificada. Te firman al recibirla, y si no vuelve la firma, se manda otra vez. Tarda más, pero llega todo y en orden.',
		udp: 'UDP es como hablar a gritos de un lado a otro del patio. Es rapidísimo y no esperas respuesta, pero si pasa un camión y no se oye una palabra, esa palabra se pierde.',
		loss: 'Por el camino hay atascos y averías, y a veces un trozo no llega. No es culpa de nadie: pasa en todas las redes.',
		choose:
			'Si mandas tus deberes, quieres que lleguen todos y bien: TCP. Si hablas por videollamada, prefieres que no se pare aunque se pierda un trocito: UDP.'
	}
};

const en: typeof es = {
	message: 'Message you want to send',
	messageHelp: 'It is split into chunks of 4 characters. Each chunk travels on its own.',
	lose: 'Choose which chunks get lost on the way',
	chunk: (n) => `Chunk ${n}`,
	lost: 'is lost',
	arrives: 'arrives',
	noneLost: 'Right now none is lost. Tick some to see the difference.',
	tcp: {
		heading: 'With TCP',
		tagline: 'Connection-oriented: puts reliability first',
		handshake: 'Before sending, it sets up the connection with the three-way handshake.',
		sent: 'sent and acknowledged',
		resent: 'lost: no acknowledgment arrives, so it is sent again',
		received: 'What the application receives',
		complete: 'The message arrives complete, in order and with no duplicates.'
	},
	udp: {
		heading: 'With UDP',
		tagline: 'Connectionless: puts speed first',
		handshake: 'It sets up no connection: it starts sending straight away.',
		sent: 'sent, no acknowledgment',
		gone: 'lost: nobody sends it again',
		received: 'What the application receives',
		complete: 'This time everything arrived, but UDP did not check it and does not guarantee it.',
		gaps: (count) =>
			`${count === 1 ? '1 chunk is' : `${count} chunks are`} missing. UDP gives no warning: the application decides what to do.`
	},
	messagesOnWire: 'Messages travelling on the network',
	retransmissions: 'Retransmissions',
	verdict: {
		heading: 'Which one suits?',
		tcp: 'TCP, when everything must arrive right even if it takes longer: web pages, email, downloading a file.',
		udp: 'UDP, when not waiting matters more than getting everything: a video call or an online game. Losing a word is better than waiting several seconds.'
	},
	eli10: {
		split:
			'A long message does not fit in one trip, so it is cut into chunks. Each chunk travels on its own and they are put back together on arrival.',
		tcp: 'TCP is like a registered letter. They sign when they get it, and if the signature does not come back, it is sent again. It takes longer, but everything arrives and in order.',
		udp: 'UDP is like shouting from one side of the playground to the other. It is super fast and you do not wait for an answer, but if a lorry goes by and a word is not heard, that word is lost.',
		loss: "On the way there are traffic jams and breakdowns, and sometimes a chunk does not arrive. It is nobody's fault: it happens on every network.",
		choose:
			'If you are sending your homework, you want all of it to arrive and be right: TCP. If you are on a video call, you would rather it did not stop even if a little bit is lost: UDP.'
	}
};

export const messages = { es, en };
