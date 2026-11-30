import type { Reason } from '$lib/switchCam';

const es = {
	source: 'Equipo que envía',
	destination: 'Destino',
	everyone: 'Todos (broadcast)',
	send: 'Enviar trama',
	clear: 'Vaciar la tabla CAM',
	tryThis:
		'Prueba esta secuencia: envía de A a B, después de B a A y otra vez de A a B. Fíjate en cómo cambia la respuesta del switch.',
	pc: (name: string) => `PC ${name}`,
	port: (port: number) => `Puerto ${port}`,
	diagramLabel: 'Switch con cuatro equipos conectados',
	frame: { heading: 'La trama', source: 'MAC de origen', destination: 'MAC de destino' },
	table: {
		heading: 'Tabla CAM del switch',
		mac: 'Dirección MAC',
		port: 'Puerto',
		device: 'Equipo',
		empty: 'Vacía. El switch todavía no ha visto ninguna trama.',
		new: 'nueva'
	},
	result: {
		heading: 'Qué ha hecho el switch',
		idle: 'Elige origen y destino y envía una trama.',
		learned: (name: string, port: number) =>
			`Aprende: la MAC de ${name} ha llegado por el puerto ${port}, así que la anota en la tabla.`,
		alreadyKnown: (name: string, port: number) => `Ya sabía que ${name} está en el puerto ${port}.`,
		reasons: {
			unknown: (name: string, ports: string) =>
				`No sabe dónde está ${name}: su MAC no está en la tabla. Inunda la trama por todos los puertos menos el de entrada (${ports}).`,
			broadcast: (_name: string, ports: string) =>
				`El destino es la dirección de broadcast, FF:FF:FF:FF:FF:FF. La trama sale por todos los puertos menos el de entrada (${ports}).`,
			known: (name: string, ports: string) =>
				`Conoce a ${name}: su MAC está en la tabla. La trama sale solo por el puerto ${ports}.`,
			samePort: (name: string) =>
				`${name} está en el mismo puerto por el que ha entrado la trama. No la reenvía.`
		} satisfies Record<Reason, (name: string, ports: string) => string>,
		discards: (names: string) =>
			`${names} ${names.includes(',') || names.includes(' y ') ? 'reciben' : 'recibe'} una trama que no es para ${names.includes(',') || names.includes(' y ') ? 'ellos y la descartan' : 'él y la descarta'}.`,
		and: 'y'
	},
	log: { heading: 'Historial', flooded: 'inundada', direct: 'directa' },
	eli10: {
		mac: 'La dirección MAC es como el nombre bordado en tu mochila: viene de fábrica y dice quién eres. Cada tarjeta de red del mundo tiene la suya.',
		cam: 'El switch tiene una libreta donde apunta quién está detrás de cada puerta. Al principio está en blanco, porque nadie le ha dicho nada.',
		learn: 'Cada vez que alguien manda algo, el switch mira por qué puerta ha entrado y lo apunta: «A vive detrás de la puerta 1». Así aprende sin que nadie se lo explique.',
		flood: 'Si el switch no sabe dónde vive el destinatario, llama a todas las puertas menos a la del que envía. Solo el destinatario abre; los demás ven que no es para ellos y lo tiran.',
		broadcast: 'A veces quieres avisar a todos, como cuando gritas «¿quién tiene mi balón?». Para eso hay una dirección especial, toda con F, que significa «para todo el mundo».'
	}
};

const en: typeof es = {
	source: 'Sending device',
	destination: 'Destination',
	everyone: 'Everyone (broadcast)',
	send: 'Send frame',
	clear: 'Empty the CAM table',
	tryThis:
		"Try this sequence: send from A to B, then from B to A, then from A to B again. Watch how the switch's answer changes.",
	pc: (name) => `PC ${name}`,
	port: (port) => `Port ${port}`,
	diagramLabel: 'Switch with four connected devices',
	frame: { heading: 'The frame', source: 'Source MAC', destination: 'Destination MAC' },
	table: {
		heading: "The switch's CAM table",
		mac: 'MAC address',
		port: 'Port',
		device: 'Device',
		empty: 'Empty. The switch has not seen any frame yet.',
		new: 'new'
	},
	result: {
		heading: 'What the switch did',
		idle: 'Choose a source and a destination and send a frame.',
		learned: (name, port) =>
			`It learns: the MAC of ${name} arrived on port ${port}, so it writes it in the table.`,
		alreadyKnown: (name, port) => `It already knew ${name} is on port ${port}.`,
		reasons: {
			unknown: (name, ports) =>
				`It does not know where ${name} is: its MAC is not in the table. It floods the frame out of every port except the incoming one (${ports}).`,
			broadcast: (_name, ports) =>
				`The destination is the broadcast address, FF:FF:FF:FF:FF:FF. The frame goes out of every port except the incoming one (${ports}).`,
			known: (name, ports) => `It knows ${name}: its MAC is in the table. The frame goes out of port ${ports} only.`,
			samePort: (name) => `${name} is on the same port the frame came in on. It does not forward it.`
		},
		discards: (names) =>
			`${names} ${names.includes(',') || names.includes(' and ') ? 'receive' : 'receives'} a frame that is not for ${names.includes(',') || names.includes(' and ') ? 'them and discard it' : 'it and discards it'}.`,
		and: 'and'
	},
	log: { heading: 'History', flooded: 'flooded', direct: 'direct' },
	eli10: {
		mac: 'A MAC address is like the name stitched on your backpack: it comes from the factory and says who you are. Every network card in the world has its own.',
		cam: 'The switch keeps a notebook where it writes who is behind each door. At first it is blank, because nobody has told it anything.',
		learn: 'Every time someone sends something, the switch looks at which door it came in through and writes it down: "A lives behind door 1". That is how it learns without anyone explaining.',
		flood: 'If the switch does not know where the receiver lives, it knocks on every door except the sender\'s. Only the receiver opens; the others see it is not for them and throw it away.',
		broadcast: 'Sometimes you want to tell everyone, like shouting "who has my ball?". There is a special address for that, all Fs, which means "for everybody".'
	}
};

export const messages = { es, en };
