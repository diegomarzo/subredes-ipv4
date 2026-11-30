const es = {
	input: 'Bits que quieres enviar',
	inputHelp: 'Solo ceros y unos. Los espacios se ignoran.',
	inputError: 'Solo se admiten ceros y unos.',
	empty: 'Escribe algún bit para ver su señal.',
	examples: 'Ejemplos',
	exampleLabels: {
		slide: 'Ejemplo de clase',
		zeros: 'Muchos ceros seguidos',
		alternate: 'Unos y ceros alternos'
	},
	use4b5b: 'Aplicar 4B/5B antes de enviar',
	useJk: 'Añadir el inicio de trama JK',
	logical: {
		heading: 'Codificación lógica: 4B/5B',
		intro: 'Cada grupo de 4 bits de datos se sustituye por un código de 5 bits que nunca tiene más de tres ceros seguidos.',
		off: 'Sin codificación lógica: los bits se envían tal cual.',
		data: 'Datos',
		code: 'Se envía',
		control: 'control',
		leftover: (count: number) =>
			`${count === 1 ? 'Sobra 1 bit' : `Sobran ${count} bits`} al final: 4B/5B trabaja con grupos de 4, así que no se ${count === 1 ? 'envía' : 'envían'}. Añade ${4 - count} más para completar el grupo.`,
		sent: 'Cadena que se transmite',
		zerosBefore: (run: number) => `Racha de ceros más larga en tus datos: ${run}`,
		zerosAfter: (run: number) => `Racha de ceros más larga tras 4B/5B: ${run}`,
		fullTable: 'Ver la tabla 4B/5B completa'
	},
	physical: {
		heading: 'Codificación física: la señal',
		intro: 'La misma cadena de bits dibujada con tres códigos distintos. Cada columna es un bit.',
		nrz: { name: 'NRZ', rule: 'El nivel se mantiene durante todo el bit: +5 V para un 1 y 0 V para un 0.' },
		rz: {
			name: 'RZ',
			rule: 'A mitad de cada bit la señal vuelve a 0 V: sube a +5 V para un 1 y baja a −5 V para un 0.'
		},
		mlt3: {
			name: 'MLT-3',
			rule: 'Un 1 cambia de nivel y un 0 lo mantiene. Los cambios recorren 0 V, +5 V, 0 V, −5 V y vuelta a empezar. Parte siempre de 0 V.'
		},
		mlt3Levels: 'Niveles MLT-3, bit a bit',
		transitions: (count: number) => `${count} ${count === 1 ? 'cambio' : 'cambios'} de nivel`
	},
	eli10: {
		signal:
			'Un cable no sabe qué es un 1 o un 0. Solo puede llevar más o menos electricidad. Codificar es ponerse de acuerdo: «cuando suba la electricidad es un 1, cuando baje es un 0».',
		nrz: 'Es como una linterna: encendida para decir 1 y apagada para decir 0. Es muy fácil, pero si hay muchos ceros seguidos la linterna se queda apagada mucho rato y ya no sabes cuántos ceros han pasado.',
		rz: 'Aquí la linterna parpadea en cada bit y siempre vuelve al centro antes del siguiente. Así es fácil contar los bits, pero hay que parpadear el doble de rápido.',
		mlt3: 'Imagina un ascensor con tres pisos. Cada vez que llega un 1, el ascensor se mueve un piso; si llega un 0, se queda quieto. Sube, vuelve al medio, baja, vuelve al medio… siempre en ese orden.',
		fourb5b:
			'Si mandas muchos ceros seguidos, la señal se queda quieta y el otro lado se pierde. El truco es cambiar cada grupo de 4 bits por uno de 5 que siempre tiene algún 1, para que la señal se mueva a menudo.',
		jk: 'Antes de empezar a hablar dices «¡atención, empiezo!». J y K son esa señal: dos códigos especiales que no se parecen a ningún dato y avisan de que empieza una trama.'
	}
};

const en: typeof es = {
	input: 'Bits you want to send',
	inputHelp: 'Only zeros and ones. Spaces are ignored.',
	inputError: 'Only zeros and ones are allowed.',
	empty: 'Type some bits to see their signal.',
	examples: 'Examples',
	exampleLabels: {
		slide: 'Class example',
		zeros: 'Many zeros in a row',
		alternate: 'Alternating ones and zeros'
	},
	use4b5b: 'Apply 4B/5B before sending',
	useJk: 'Add the JK start of frame',
	logical: {
		heading: 'Logical coding: 4B/5B',
		intro: 'Each group of 4 data bits is replaced by a 5-bit code that never has more than three zeros in a row.',
		off: 'No logical coding: the bits are sent as they are.',
		data: 'Data',
		code: 'Sent as',
		control: 'control',
		leftover: (count) =>
			`${count === 1 ? '1 bit is' : `${count} bits are`} left over at the end: 4B/5B works in groups of 4, so ${count === 1 ? 'it is' : 'they are'} not sent. Add ${4 - count} more to complete the group.`,
		sent: 'String that is transmitted',
		zerosBefore: (run) => `Longest run of zeros in your data: ${run}`,
		zerosAfter: (run) => `Longest run of zeros after 4B/5B: ${run}`,
		fullTable: 'See the full 4B/5B table'
	},
	physical: {
		heading: 'Physical coding: the signal',
		intro: 'The same string of bits drawn with three different codes. Each column is one bit.',
		nrz: { name: 'NRZ', rule: 'The level stays the same for the whole bit: +5 V for a 1 and 0 V for a 0.' },
		rz: {
			name: 'RZ',
			rule: 'Halfway through each bit the signal returns to 0 V: it goes up to +5 V for a 1 and down to −5 V for a 0.'
		},
		mlt3: {
			name: 'MLT-3',
			rule: 'A 1 changes level and a 0 keeps it. The changes cycle through 0 V, +5 V, 0 V, −5 V and round again. It always starts at 0 V.'
		},
		mlt3Levels: 'MLT-3 levels, bit by bit',
		transitions: (count) => `${count} level ${count === 1 ? 'change' : 'changes'}`
	},
	eli10: {
		signal:
			'A cable has no idea what a 1 or a 0 is. It can only carry more or less electricity. Coding means agreeing on a rule: "when the electricity goes up it is a 1, when it goes down it is a 0".',
		nrz: 'It is like a torch: on to say 1 and off to say 0. Very easy, but with many zeros in a row the torch stays off for a long time and you lose count of how many zeros went by.',
		rz: 'Here the torch blinks on every bit and always goes back to the middle before the next one. That makes the bits easy to count, but you have to blink twice as fast.',
		mlt3: 'Picture a lift with three floors. Every time a 1 arrives, the lift moves one floor; when a 0 arrives it stays put. Up, back to the middle, down, back to the middle… always in that order.',
		fourb5b:
			'If you send many zeros in a row, the signal stays still and the other side gets lost. The trick is to swap each group of 4 bits for a group of 5 that always has some 1 in it, so the signal moves often.',
		jk: 'Before you start talking you say "attention, here I go!". J and K are that signal: two special codes that look like no data and announce that a frame is starting.'
	}
};

export const messages = { es, en };
