const es = {
	pc: 'Tu ordenador',
	server: 'Servidor',
	open: 'Abre una conexión desde una aplicación',
	apps: { browser: 'Navegador', mail: 'Correo', terminal: 'Terminal' },
	actions: {
		https: 'Abrir una página web segura',
		http: 'Abrir una página web sin cifrar',
		smtp: 'Enviar un correo',
		imap: 'Leer el correo',
		ssh: 'Conectarse por SSH'
	},
	services: {
		heading: 'Servicios que escuchan en el servidor',
		port: 'Puerto',
		service: 'Servicio',
		connections: 'Conexiones',
		names: { 80: 'HTTP (web)', 443: 'HTTPS (web segura)', 22: 'SSH (acceso remoto)', 25: 'SMTP (envío de correo)', 143: 'IMAP (lectura de correo)' } as Record<number, string>
	},
	connections: {
		heading: 'Conexiones abiertas',
		empty: 'Todavía no hay ninguna. Abre varias, incluso dos desde la misma aplicación.',
		app: 'Aplicación',
		clientSocket: 'Socket de tu ordenador',
		serverSocket: 'Socket del servidor',
		reply: 'Llega una respuesta',
		close: 'Cerrar todas'
	},
	reply: {
		heading: 'Qué ocurre con la respuesta',
		idle: 'Pulsa «Llega una respuesta» en una conexión para ver a qué aplicación se entrega.',
		text: (source: string, destination: string, port: number, app: string) =>
			`Llega un segmento de ${source} para ${destination}. La dirección IP lo trae hasta tu ordenador; el puerto de destino, ${port}, dice que es para ${app}. Las demás aplicaciones ni se enteran.`
	},
	sameApp:
		'Fíjate: hay más de una conexión de la misma aplicación, por ejemplo dos pestañas del navegador. Cada una usa un puerto de origen distinto, y por eso las respuestas no se mezclan.',
	portsNote:
		'En la presentación aparecen los puertos 80 (HTTP) y 443 (HTTPS). Los demás son los estándar de cada servicio.',
	eli10: {
		port: 'La dirección IP es la dirección de un edificio. El puerto es el número del piso. Con las dos cosas el cartero sabe exactamente a qué puerta llevar la carta.',
		socket: 'Un socket es la dirección completa: edificio y piso juntos, por ejemplo 192.168.1.10:49152. Una conversación tiene dos: el de quien llama y el de quien contesta.',
		ephemeral:
			'Cuando tu ordenador empieza una conversación, se inventa un número de piso temporal para que le puedan contestar ahí. Al terminar, ese número queda libre para otra conversación.',
		multiplexing:
			'Un solo cartero trae cartas para todos los pisos del edificio. Gracias al número de piso, cada carta llega a su vecino y no a otro. Eso es la multiplexación.'
	}
};

const en: typeof es = {
	pc: 'Your computer',
	server: 'Server',
	open: 'Open a connection from an application',
	apps: { browser: 'Browser', mail: 'Mail', terminal: 'Terminal' },
	actions: {
		https: 'Open a secure web page',
		http: 'Open an unencrypted web page',
		smtp: 'Send an email',
		imap: 'Read email',
		ssh: 'Connect over SSH'
	},
	services: {
		heading: 'Services listening on the server',
		port: 'Port',
		service: 'Service',
		connections: 'Connections',
		names: { 80: 'HTTP (web)', 443: 'HTTPS (secure web)', 22: 'SSH (remote access)', 25: 'SMTP (sending mail)', 143: 'IMAP (reading mail)' }
	},
	connections: {
		heading: 'Open connections',
		empty: 'There are none yet. Open several, even two from the same application.',
		app: 'Application',
		clientSocket: "Your computer's socket",
		serverSocket: "Server's socket",
		reply: 'A reply arrives',
		close: 'Close all'
	},
	reply: {
		heading: 'What happens to the reply',
		idle: 'Press "A reply arrives" on a connection to see which application gets it.',
		text: (source, destination, port, app) =>
			`A segment arrives from ${source} for ${destination}. The IP address brings it to your computer; the destination port, ${port}, says it is for ${app}. The other applications never notice.`
	},
	sameApp:
		'Notice: there is more than one connection from the same application, for example two browser tabs. Each uses a different source port, which is why the replies do not get mixed up.',
	portsNote:
		'The presentation shows ports 80 (HTTP) and 443 (HTTPS). The others are the standard ones for each service.',
	eli10: {
		port: 'The IP address is the address of a building. The port is the flat number. With both, the postman knows exactly which door to take the letter to.',
		socket: 'A socket is the full address: building and flat together, for example 192.168.1.10:49152. A conversation has two: the caller\'s and the answerer\'s.',
		ephemeral:
			'When your computer starts a conversation, it makes up a temporary flat number so the answer can come back there. When it finishes, that number is free for another conversation.',
		multiplexing:
			'A single postman brings letters for every flat in the building. Thanks to the flat number, each letter reaches its neighbour and not another. That is multiplexing.'
	}
};

export const messages = { es, en };
