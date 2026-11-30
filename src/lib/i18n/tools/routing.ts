const es = {
	destination: 'Dirección IP de destino del paquete',
	destinationError: 'Escribe una dirección completa, por ejemplo 10.20.30.77.',
	examples: 'Prueba con',
	verdict: {
		chosen: (out: string, route: string, prefix: number) =>
			`El paquete sale por ${out}. La ruta ${route} es la coincidencia más larga: sus ${prefix} bits de prefijo son iguales a los del destino.`,
		default: (out: string) =>
			`Ninguna red concreta coincide, así que el router usa la ruta por defecto (0.0.0.0/0) y el paquete sale por ${out}.`,
		none: 'Ninguna ruta coincide y no hay ruta por defecto. El router descarta el paquete y responde al origen con un mensaje ICMP Destination Unreachable.'
	},
	table: {
		heading: 'Tabla de rutas del router',
		intro: 'Puedes cambiar cualquier ruta, añadir otras o borrarlas. En cada una se comparan los bits del prefijo con los del destino.',
		network: 'Red destino',
		prefix: 'Prefijo',
		out: 'Salida',
		add: 'Añadir ruta',
		remove: 'Borrar',
		removeLabel: (route: string) => `Borrar la ruta ${route}`,
		reset: 'Restaurar la tabla',
		destinationBits: 'Destino',
		invalid: 'Red no válida: esta ruta no se tiene en cuenta.',
		normalised: (network: string) => `Con ese prefijo la dirección de red es ${network}; se usa esa.`,
		matches: (bits: number) => (bits === 0 ? 'Coincide siempre: no compara ningún bit' : `Coincide: ${bits} bits iguales`),
		fails: (position: number) => `No coincide: el bit ${position} es distinto`,
		winner: 'Ruta elegida',
		empty: 'La tabla está vacía.'
	},
	eli10: {
		table:
			'Un router es como un cruce de carreteras lleno de carteles. Cada cartel dice «para llegar a este sitio, sal por aquí». La tabla de rutas es la lista de todos esos carteles.',
		match: 'Para saber si un cartel te sirve, miras si el comienzo de tu dirección es igual que lo que pone el cartel. El prefijo dice cuántos interruptores hay que comparar; el resto da igual.',
		longest:
			'A veces te sirven varios carteles a la vez: «España», «Madrid» y «Calle Mayor de Madrid». Siempre haces caso al más concreto, porque es el que más sabe de tu destino.',
		default:
			'Es el cartel que dice «todas las demás direcciones». Solo lo sigues cuando ningún otro cartel te sirve. En casa suele apuntar hacia Internet.',
		unreachable:
			'Si no hay ningún cartel que te sirva, ni siquiera el de «todas las demás», el router no sabe por dónde mandarte. Tira el paquete y avisa a quien lo envió de que no puede entregarlo.'
	}
};

const en: typeof es = {
	destination: "Packet's destination IP address",
	destinationError: 'Type a complete address, for example 10.20.30.77.',
	examples: 'Try',
	verdict: {
		chosen: (out, route, prefix) =>
			`The packet leaves through ${out}. The route ${route} is the longest match: its ${prefix} prefix bits are the same as the destination's.`,
		default: (out) =>
			`No specific network matches, so the router uses the default route (0.0.0.0/0) and the packet leaves through ${out}.`,
		none: 'No route matches and there is no default route. The router discards the packet and answers the source with an ICMP Destination Unreachable message.'
	},
	table: {
		heading: "The router's routing table",
		intro: 'You can change any route, add others or delete them. For each one the prefix bits are compared with the destination bits.',
		network: 'Destination network',
		prefix: 'Prefix',
		out: 'Output',
		add: 'Add route',
		remove: 'Delete',
		removeLabel: (route) => `Delete the route ${route}`,
		reset: 'Restore the table',
		destinationBits: 'Destination',
		invalid: 'Invalid network: this route is ignored.',
		normalised: (network) => `With that prefix the network address is ${network}; that one is used.`,
		matches: (bits) => (bits === 0 ? 'Always matches: it compares no bits' : `Matches: ${bits} equal bits`),
		fails: (position) => `No match: bit ${position} is different`,
		winner: 'Chosen route',
		empty: 'The table is empty.'
	},
	eli10: {
		table:
			'A router is like a crossroads full of signs. Each sign says "to get to this place, leave this way". The routing table is the list of all those signs.',
		match: 'To know whether a sign is useful to you, you check that the start of your address is the same as what the sign says. The prefix tells you how many switches to compare; the rest does not matter.',
		longest:
			'Sometimes several signs fit at once: "Spain", "Madrid" and "Main Street, Madrid". You always follow the most specific one, because it knows the most about where you are going.',
		default:
			'It is the sign that says "every other address". You only follow it when no other sign fits. At home it usually points towards the Internet.',
		unreachable:
			'If no sign fits, not even the "everything else" one, the router has no idea which way to send you. It throws the packet away and tells the sender it cannot deliver it.'
	}
};

export const messages = { es, en };
