const es = {
	scenario: 'Consulta',
	scenarios: { first: 'Primera vez que se pide este nombre', cached: 'El nombre ya se pidió hace poco' },
	nodes: {
		pc: 'Tu ordenador',
		resolver: 'Servidor DNS',
		root: 'Servidores raíz',
		tld: 'Servidores de .es',
		authoritative: 'Servidor de ejemplo.es',
		web: 'Servidor web'
	},
	roles: {
		pc: 'Quiere abrir www.ejemplo.es',
		resolver: 'Busca la respuesta por ti',
		root: 'Saben quién lleva cada terminación',
		tld: 'Saben quién lleva cada dominio .es',
		authoritative: 'Tiene los datos de ejemplo.es',
		web: 'Donde está la página'
	},
	cache: { heading: 'Lo que recuerda el servidor DNS', empty: 'Nada todavía', entry: 'www.ejemplo.es → 203.0.113.80' },
	hierarchyNote:
		'La presentación resume los pasos intermedios como «el servidor DNS busca la respuesta en la jerarquía». Aquí se muestran uno a uno.',
	steps: {
		start: {
			title: 'Escribes un nombre',
			text: 'Escribes www.ejemplo.es en el navegador. Para conectarse, tu ordenador necesita una dirección IP, y solo tiene un nombre.'
		},
		ask: {
			title: 'Tu ordenador pregunta a su servidor DNS',
			text: 'El cliente solicita la dirección IP del dominio al servidor DNS que tiene configurado. Es el que recibió por DHCP.'
		},
		root: {
			title: 'El servidor DNS pregunta en la raíz',
			text: 'El servidor DNS no sabe la respuesta, así que empieza por arriba. Los servidores raíz no conocen la dirección, pero sí quién se ocupa de los nombres terminados en .es.'
		},
		tld: {
			title: 'Pregunta a los servidores de .es',
			text: 'Los servidores de .es tampoco tienen la dirección, pero saben qué servidor se ocupa del dominio ejemplo.es.'
		},
		authoritative: {
			title: 'Pregunta al servidor de ejemplo.es',
			text: 'Este servidor sí tiene los datos del dominio y responde con la dirección: 203.0.113.80.'
		},
		answer: {
			title: 'El servidor DNS devuelve la dirección',
			text: 'El servidor DNS entrega la dirección IP a tu ordenador y la guarda un tiempo, por si alguien vuelve a preguntar.'
		},
		cachedAnswer: {
			title: 'El servidor DNS responde de memoria',
			text: 'Como ya tenía la respuesta guardada, el servidor DNS contesta al instante, sin preguntar a nadie más.'
		},
		connect: {
			title: 'El navegador se conecta',
			text: 'Con la dirección IP ya puede conectarse al servidor web correcto. DNS no transporta la página: solo ha indicado a dónde hay que enviar la petición.'
		}
	},
	eli10: {
		dns: 'Es la agenda de contactos de Internet. Tú recuerdas el nombre de tu amigo, no su número de teléfono. El móvil busca el número por ti. DNS hace eso mismo con los nombres de las páginas.',
		hierarchy:
			'Es como buscar un libro en una biblioteca enorme. Preguntas en la entrada y te dicen «planta de España». Allí te dicen «pasillo de ejemplo». Y en el pasillo, por fin, está el libro.',
		cache: 'Si acabas de preguntar algo y te lo vuelven a preguntar, no vas otra vez a la biblioteca: lo dices de memoria. Por eso la segunda vez es mucho más rápido.',
		connect: 'Saber el número de teléfono no es hablar con tu amigo: todavía tienes que llamar. DNS te da el número; la llamada la hace después el navegador.'
	}
};

const en: typeof es = {
	scenario: 'Query',
	scenarios: { first: 'First time this name is asked for', cached: 'The name was asked for a moment ago' },
	nodes: {
		pc: 'Your computer',
		resolver: 'DNS server',
		root: 'Root servers',
		tld: '.es servers',
		authoritative: 'ejemplo.es server',
		web: 'Web server'
	},
	roles: {
		pc: 'Wants to open www.ejemplo.es',
		resolver: 'Looks up the answer for you',
		root: 'Know who handles each ending',
		tld: 'Know who handles each .es domain',
		authoritative: 'Holds the data for ejemplo.es',
		web: 'Where the page is'
	},
	cache: { heading: 'What the DNS server remembers', empty: 'Nothing yet', entry: 'www.ejemplo.es → 203.0.113.80' },
	hierarchyNote:
		'The presentation sums up the middle steps as "the DNS server looks for the answer in the hierarchy". Here they are shown one by one.',
	steps: {
		start: {
			title: 'You type a name',
			text: 'You type www.ejemplo.es in the browser. To connect, your computer needs an IP address, and it only has a name.'
		},
		ask: {
			title: 'Your computer asks its DNS server',
			text: "The client asks the DNS server it has configured for the domain's IP address. It is the one it got through DHCP."
		},
		root: {
			title: 'The DNS server asks at the root',
			text: 'The DNS server does not know the answer, so it starts at the top. The root servers do not know the address, but they know who looks after names ending in .es.'
		},
		tld: {
			title: 'It asks the .es servers',
			text: 'The .es servers do not have the address either, but they know which server looks after the domain ejemplo.es.'
		},
		authoritative: {
			title: 'It asks the ejemplo.es server',
			text: "This server does hold the domain's data and answers with the address: 203.0.113.80."
		},
		answer: {
			title: 'The DNS server returns the address',
			text: 'The DNS server hands the IP address to your computer and keeps it for a while, in case someone asks again.'
		},
		cachedAnswer: {
			title: 'The DNS server answers from memory',
			text: 'Since it already had the answer stored, the DNS server replies at once, without asking anyone else.'
		},
		connect: {
			title: 'The browser connects',
			text: 'With the IP address it can now connect to the right web server. DNS does not carry the page: it only said where to send the request.'
		}
	},
	eli10: {
		dns: "It is the Internet's contact list. You remember your friend's name, not their phone number. The phone looks the number up for you. DNS does the same with the names of pages.",
		hierarchy:
			'It is like looking for a book in a huge library. You ask at the entrance and they say "Spain floor". There they say "example aisle". And in the aisle, at last, is the book.',
		cache: 'If you have just asked something and you are asked it again, you do not go back to the library: you say it from memory. That is why the second time is much faster.',
		connect: "Knowing the phone number is not talking to your friend: you still have to call. DNS gives you the number; the browser makes the call afterwards."
	}
};

export const messages = { es, en };
