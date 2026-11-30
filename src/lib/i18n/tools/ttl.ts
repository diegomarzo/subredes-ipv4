const es = {
	routers: 'Routers entre el origen y el servidor',
	ttl: 'TTL inicial del paquete',
	modes: { label: 'Modo', ping: 'Un paquete (ping)', traceroute: 'Traceroute' },
	pc: 'PC A',
	server: 'Servidor',
	router: (n: number) => `Router ${n}`,
	chain: {
		sends: (ttl: number) => `Envía con TTL = ${ttl}`,
		forwards: (before: number, after: number) => `TTL ${before} → ${after}: reenvía`,
		drops: (before: number) => `TTL ${before} → 0: descarta`,
		notReached: 'No le llega',
		receives: (ttl: number) => `Lo recibe con TTL = ${ttl}`
	},
	outcome: {
		reached: (routers: number, ttl: number) =>
			`El paquete atraviesa ${routers === 1 ? 'el router' : `los ${routers} routers`} y llega al servidor con TTL = ${ttl}. El servidor responde con un mensaje ICMP Echo Reply: hay conectividad.`,
		died: (router: number, address: string) =>
			`El router ${router} recibe el paquete, resta 1 y el TTL llega a 0. Lo descarta y envía al origen un mensaje ICMP Time Exceeded desde ${address}. El paquete no llega al servidor.`
	},
	trace: {
		heading: 'Salida de traceroute',
		intro: 'Cada sonda sale con un TTL una unidad mayor que la anterior. Así muere un router más lejos, y ese router se delata al responder.',
		probe: (ttl: number) => `Sonda con TTL = ${ttl}`,
		hop: 'Salto',
		address: 'Responde',
		who: 'Quién es',
		message: 'Mensaje ICMP',
		done: 'El destino ha respondido: traceroute termina y ya se conoce el camino completo.'
	},
	eli10: {
		ttl: 'El TTL son las vidas del paquete, como en un videojuego. Cada router por el que pasa le quita una. Si se queda sin vidas, desaparece. Así un paquete perdido no da vueltas para siempre.',
		timeExceeded:
			'El router que le quita la última vida no se queda callado: manda una nota de vuelta que dice «tu paquete se ha muerto aquí». Esa nota se llama Time Exceeded.',
		ping: 'Hacer ping es como gritar «¿hola?» en una cueva y esperar el eco. Si vuelve el eco, sabes que el otro lado está ahí y te oye.',
		traceroute:
			'Es un truco muy listo: mandas un paquete con 1 vida, luego otro con 2, luego otro con 3… Cada uno muere un paso más lejos, y las notas que vuelven te van diciendo por dónde pasa el camino.'
	}
};

const en: typeof es = {
	routers: 'Routers between the source and the server',
	ttl: "Packet's starting TTL",
	modes: { label: 'Mode', ping: 'One packet (ping)', traceroute: 'Traceroute' },
	pc: 'PC A',
	server: 'Server',
	router: (n) => `Router ${n}`,
	chain: {
		sends: (ttl) => `Sends with TTL = ${ttl}`,
		forwards: (before, after) => `TTL ${before} → ${after}: forwards`,
		drops: (before) => `TTL ${before} → 0: discards`,
		notReached: 'Never gets it',
		receives: (ttl) => `Receives it with TTL = ${ttl}`
	},
	outcome: {
		reached: (routers, ttl) =>
			`The packet crosses ${routers === 1 ? 'the router' : `all ${routers} routers`} and reaches the server with TTL = ${ttl}. The server answers with an ICMP Echo Reply message: there is connectivity.`,
		died: (router, address) =>
			`Router ${router} receives the packet, subtracts 1 and the TTL reaches 0. It discards it and sends the source an ICMP Time Exceeded message from ${address}. The packet never reaches the server.`
	},
	trace: {
		heading: 'Traceroute output',
		intro: 'Each probe leaves with a TTL one higher than the last. So it dies one router further away, and that router gives itself away by answering.',
		probe: (ttl) => `Probe with TTL = ${ttl}`,
		hop: 'Hop',
		address: 'Answers',
		who: 'Who it is',
		message: 'ICMP message',
		done: 'The destination has answered: traceroute stops and the whole path is known.'
	},
	eli10: {
		ttl: "The TTL is the packet's lives, like in a video game. Every router it passes takes one away. With no lives left, it disappears. That way a lost packet does not go round in circles forever.",
		timeExceeded:
			'The router that takes the last life does not keep quiet: it sends a note back saying "your packet died here". That note is called Time Exceeded.',
		ping: 'Pinging is like shouting "hello?" into a cave and waiting for the echo. If the echo comes back, you know the other side is there and can hear you.',
		traceroute:
			'It is a clever trick: you send one packet with 1 life, then one with 2, then one with 3… Each one dies a step further away, and the notes that come back tell you where the path goes.'
	}
};

export const messages = { es, en };
