const es = {
	choose: 'Elige qué equipo de casa pide una página web',
	devices: { laptop: 'Portátil', phone: 'Móvil', console: 'Consola' },
	clear: 'Vaciar la tabla',
	zones: {
		lan: 'Red privada de casa',
		router: 'Router con NAT',
		internet: 'Internet',
		privateSide: 'Lado privado',
		publicSide: 'Lado público',
		server: 'Servidor web'
	},
	packet: {
		heading: 'El paquete en este paso',
		source: 'Origen',
		destination: 'Destino',
		changed: 'cambiado por el router',
		where: {
			lan: 'Está en la red privada',
			internet: 'Está en Internet'
		}
	},
	steps: [
		{
			name: 'El equipo envía la petición',
			text: (device: string) =>
				`${device} envía un paquete al servidor web. Como origen lleva su dirección privada, que no es válida en Internet: nadie fuera de casa sabría cómo responderle.`
		},
		{
			name: 'El router traduce el origen',
			text: () =>
				'El router sustituye la dirección privada de origen por su propia dirección pública y anota la conversación en su tabla, con un puerto público que la identifica.'
		},
		{
			name: 'El servidor responde',
			text: () =>
				'El servidor solo ha visto la dirección pública del router, así que responde a ella. No sabe que detrás hay varios equipos.'
		},
		{
			name: 'El router deshace la traducción',
			text: (device: string) =>
				`El router busca en su tabla el puerto público de la respuesta, encuentra a quién pertenece, vuelve a poner la dirección privada como destino y entrega el paquete a ${device}.`
		}
	],
	table: {
		heading: 'Tabla de traducción del router',
		inside: 'Dirección y puerto privados',
		outside: 'Dirección y puerto públicos',
		device: 'Equipo',
		empty: 'Vacía. Todavía no ha salido ninguna petición a Internet.',
		samePort:
			'Fíjate en que el portátil y el móvil usan el mismo puerto privado. El router les da puertos públicos distintos; por eso sabe a cuál entregar cada respuesta.'
	},
	portsNote:
		'En la presentación se habla solo de traducir direcciones. Aquí se muestran también los puertos porque son lo que permite que varios equipos compartan una única dirección pública.',
	eli10: {
		privatePublic:
			'En casa cada aparato tiene un número que solo vale dentro, como «la habitación de Ana». Fuera de casa nadie sabe cuál es esa habitación. Para que te respondan necesitas la dirección de la casa entera.',
		nat: 'El router hace de portero del edificio. Cuando sale una carta, tacha «habitación de Ana» y escribe la dirección del edificio. Así, desde fuera, parece que todas las cartas las manda la misma casa.',
		table:
			'El portero apunta en una libreta: «la carta número 40001 era de Ana». Sin esa libreta no sabría a quién subirle la respuesta cuando llegue.',
		back: 'Cuando llega la respuesta para «el edificio, carta 40001», el portero mira la libreta, ve que era de Ana y se la sube a su habitación. Ana nunca se entera de que hubo un cambio.'
	}
};

const en: typeof es = {
	choose: 'Choose which device at home asks for a web page',
	devices: { laptop: 'Laptop', phone: 'Phone', console: 'Console' },
	clear: 'Empty the table',
	zones: {
		lan: 'Private home network',
		router: 'Router with NAT',
		internet: 'Internet',
		privateSide: 'Private side',
		publicSide: 'Public side',
		server: 'Web server'
	},
	packet: {
		heading: 'The packet at this step',
		source: 'Source',
		destination: 'Destination',
		changed: 'changed by the router',
		where: {
			lan: 'It is in the private network',
			internet: 'It is on the Internet'
		}
	},
	steps: [
		{
			name: 'The device sends the request',
			text: (device) =>
				`${device} sends a packet to the web server. Its source is its private address, which is not valid on the Internet: nobody outside the house would know how to answer it.`
		},
		{
			name: 'The router translates the source',
			text: () =>
				'The router replaces the private source address with its own public address and writes the conversation in its table, with a public port that identifies it.'
		},
		{
			name: 'The server answers',
			text: () =>
				"The server has only seen the router's public address, so it answers that. It does not know there are several devices behind it."
		},
		{
			name: 'The router undoes the translation',
			text: (device) =>
				`The router looks up the answer's public port in its table, finds who it belongs to, puts the private address back as the destination and delivers the packet to ${device}.`
		}
	],
	table: {
		heading: "The router's translation table",
		inside: 'Private address and port',
		outside: 'Public address and port',
		device: 'Device',
		empty: 'Empty. No request has gone out to the Internet yet.',
		samePort:
			'Notice that the laptop and the phone use the same private port. The router gives them different public ports; that is how it knows which one each answer belongs to.'
	},
	portsNote:
		'The presentation only talks about translating addresses. Ports are shown here too because they are what lets several devices share a single public address.',
	eli10: {
		privatePublic:
			'At home every device has a number that only works inside, like "Ana\'s room". Outside the house nobody knows which room that is. To get an answer you need the address of the whole house.',
		nat: 'The router acts as the building\'s doorman. When a letter goes out, he crosses out "Ana\'s room" and writes the building\'s address. So from outside it looks as if every letter comes from the same house.',
		table:
			'The doorman writes in a notebook: "letter number 40001 was from Ana". Without that notebook he would not know who to take the answer up to when it arrives.',
		back: 'When the answer arrives for "the building, letter 40001", the doorman checks the notebook, sees it was Ana\'s and takes it up to her room. Ana never notices anything was changed.'
	}
};

export const messages = { es, en };
