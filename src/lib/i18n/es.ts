import type { AddressKindId } from '$lib/ipv4';

export const es = {
	numberLocale: 'es-ES',

	site: {
		name: 'Fundamentos de Redes',
		tagline: 'Herramientas visuales',
		language: 'Idioma'
	},

	home: {
		title: 'Fundamentos de Redes: herramientas visuales',
		heading: 'Herramientas para ver cómo funciona una red',
		intro:
			'Cada herramienta acompaña a una parte de las presentaciones de clase. Cambia los valores y observa qué ocurre.'
	},

	units: {
		label: (unit: number) => `Unidad ${unit}`,
		names: {
			1: 'Fundamentos y modelos de referencia',
			2: 'Nivel físico y nivel de enlace',
			3: 'Nivel de red y enrutamiento',
			4: 'Nivel de transporte, nivel de aplicación y seguridad',
			5: 'Redes en la nube: introducción a AWS'
		} as Record<number, string>,
		source: (unit: number, part: number | undefined, slides: string) =>
			`Presentación UD${unit}${part ? `, parte ${part}` : ''}, ${slides.includes('-') ? 'diapositivas' : 'diapositiva'} ${slides.replace('-', ' a ')}`,
		seenIn: 'Se explica en:',
		allTools: 'Todas las herramientas'
	},

	stepper: {
		previous: 'Anterior',
		next: 'Siguiente',
		restart: 'Volver al principio',
		position: (step: number, total: number) => `Paso ${step} de ${total}`
	},

	tools: {
		encapsulation: {
			title: 'Encapsulación y modelos OSI y TCP/IP',
			summary:
				'Sigue un mensaje capa a capa: mira cómo se le añaden puertos, direcciones IP y direcciones MAC al bajar, y cómo se retiran al subir.'
		},
		lineCoding: {
			title: 'Codificación de línea',
			summary:
				'Escribe unos bits y observa la señal en NRZ, RZ y MLT-3. Activa 4B/5B y el delimitador JK para ver cómo cambia la cadena.'
		},
		switchCam: {
			title: 'El switch y su tabla CAM',
			summary:
				'Envía tramas entre equipos y observa cómo el switch aprende direcciones MAC, cuándo inunda y cuándo reenvía por un solo puerto.'
		},
		packetJourney: {
			title: 'El viaje de un paquete',
			summary:
				'Acompaña a un paquete de un PC a otro, paso a paso: ARP, cambio de direcciones MAC en cada salto, direcciones IP intactas y TTL.'
		},
		subnets: {
			title: 'Subredes IPv4',
			summary:
				'Mueve la máscara bit a bit y observa cómo cambian la dirección de red, el broadcast, la puerta de enlace y las subredes.'
		},
		dhcp: {
			title: 'DHCP paso a paso',
			summary:
				'Recorre los cuatro mensajes Discover, Offer, Request y ACK, y mira cómo el equipo acaba con su configuración de red.'
		},
		routing: {
			title: 'Tabla de rutas',
			summary:
				'Edita la tabla de un router, escribe un destino y comprueba bit a bit qué ruta gana por coincidencia de prefijo más largo.'
		},
		ttl: {
			title: 'TTL, ping y traceroute',
			summary:
				'Cambia el TTL y el número de routers para ver dónde muere un paquete y qué mensaje ICMP vuelve. Después, ejecuta un traceroute.'
		},
		nat: {
			title: 'NAT',
			summary:
				'Envía peticiones desde varios equipos de casa y observa cómo el router cambia las direcciones y rellena su tabla de traducción.'
		},
		tcp: {
			title: 'Conexión TCP paso a paso',
			summary:
				'Sigue el saludo en tres pasos y el envío de datos, y mira cómo cambian los números de secuencia, las confirmaciones y los indicadores de la cabecera.'
		},
		tcpUdp: {
			title: 'TCP o UDP',
			summary:
				'Envía el mismo mensaje por los dos protocolos, haz que se pierdan segmentos por el camino y compara qué llega y cuánto cuesta.'
		},
		ports: {
			title: 'Puertos y sockets',
			summary:
				'Abre conexiones desde varias aplicaciones a la vez y observa cómo los puertos llevan cada respuesta al programa correcto.'
		},
		http: {
			title: 'HTTP: petición y respuesta',
			summary:
				'Elige método y recurso, mira las secciones de la petición y descubre qué código de estado responde el servidor y por qué. Compara HTTP con HTTPS.'
		},
		dns: {
			title: 'DNS paso a paso',
			summary:
				'Sigue cómo un nombre de dominio se convierte en una dirección IP, y qué cambia cuando la respuesta ya está guardada.'
		},
		firewall: {
			title: 'Firewall y ACL',
			summary:
				'Escribe una lista de reglas, lanza paquetes de prueba y comprueba qué regla decide si pasan o se bloquean.'
		},
		cloudModels: {
			title: 'IaaS, PaaS y SaaS',
			summary:
				'Compara los modelos de servicio en la nube: qué gestionas tú y qué gestiona el proveedor en cada uno.'
		},
		vpc: {
			title: 'Diseña una VPC',
			summary:
				'Activa y desactiva el Internet Gateway, el NAT Gateway y las reglas de seguridad para ver qué subred es pública, cuál es privada y qué tráfico pasa.'
		},
		availability: {
			title: 'Alta disponibilidad y escalado',
			summary:
				'Reparte instancias entre zonas de disponibilidad, simula el fallo de una zona y deja que el escalado automático responda a la carga.'
		}
	},

	eli10: {
		chipLabel: 'Explícamelo como si tuviera 10 años',
		showAll: 'Mostrar todas las explicaciones ELI10',
		hideAll: 'Ocultar todas las explicaciones ELI10',
		hint: 'ELI10: cada cosa explicada como si tuvieras 10 años. Pulsa una etiqueta ELI10 para ver solo esa.',
		topics: {
			ip: 'Una dirección IP es como la dirección de tu casa, pero para un ordenador. Gracias a ella, los mensajes saben a qué aparato tienen que llegar. Se escribe con cuatro números del 0 al 255 separados por puntos.',
			prefix:
				'La dirección está hecha con 32 interruptores. El número detrás de la barra dice cuántos de ellos forman el nombre de la calle; los que sobran son el número de la casa. Cuanto más grande es este número, más corta es la calle y menos casas caben.',
			mask: 'La máscara dice lo mismo que el prefijo, pero escrito de otra forma. Es como una plantilla que tapa el número de la casa y deja ver solo el nombre de la calle. Donde pone 255, esa parte entera es de la calle.',
			bits: 'Por dentro, un ordenador solo entiende interruptores: encendido (1) o apagado (0). Cada número de la dirección son 8 interruptores. Cada uno vale lo que pone encima (128, 64, 32…) y, si sumas los que están encendidos, sale el número.',
			maskBits:
				'La máscara es una fila de unos seguida de una fila de ceros. Los unos marcan los interruptores que forman el nombre de la calle. Los ceros marcan los que forman el número de la casa.',
			and: 'AND es un juego muy sencillo: solo sale un 1 si arriba y abajo hay un 1. Por eso, donde la máscara tiene ceros todo se apaga: se borra el número de la casa y queda solo el nombre de la calle.',
			boundaries:
				'La raya azul separa el nombre de la calle del número de la casa. Si la mueves a la derecha, la calle se hace más pequeña. La raya naranja corta la calle en trozos iguales.',
			split:
				'Imagina una calle muy larga. Para ordenarla mejor, la cortas en tramos iguales, y cada tramo funciona como una calle pequeña. Cada interruptor que tomas prestado dobla el número de tramos, pero en cada tramo cabe la mitad de casas.',
			subnet:
				'Una red es como una calle: todas sus casas empiezan su dirección igual. Los vecinos de una misma calle pueden hablar entre ellos sin salir de ella.',
			network:
				'Es el nombre de la calle. Es la primera dirección de todas, la que tiene el número de casa a cero. Ahí no vive nadie: solo sirve para decir de qué calle hablamos.',
			gateway:
				'Es la puerta de salida de la calle. Cuando quieres mandar algo a otra calle, se lo das al portero (el router) y él lo lleva. Se le suele dar el primer número de casa para que sea fácil de recordar.',
			range:
				'Son los números de casa que se pueden repartir entre ordenadores, móviles e impresoras. Van desde el primero libre hasta el último libre.',
			broadcast:
				'Es como un megáfono: lo que envías a esta dirección lo oyen todas las casas de la calle a la vez. Siempre es la última dirección, y por eso no se le da a nadie.',
			hosts:
				'Es el número de aparatos que caben en la calle. Se cuentan todas las direcciones y se restan dos: la del nombre de la calle y la del megáfono.',
			kind: 'Las direcciones privadas son como los números de las habitaciones de tu casa: sirven dentro, y en otras casas se repiten los mismos. Las públicas son únicas en todo el mundo, como la dirección de tu casa.',
			class:
				'Hace muchos años las calles solo se hacían en tres tamaños: gigante (A), mediana (B) y pequeña (C). Se desperdiciaban muchísimas direcciones, así que hoy la raya se pone donde haga falta.',
			subnetList:
				'Aquí ves todos los tramos en los que has cortado la calle. Cada uno tiene su propio nombre, su propia puerta de salida y su propio megáfono. El de color más fuerte es donde vive tu dirección.',
			delivery:
				'Si el destino vive en tu misma calle, vas andando y se lo das en mano. Si vive en otra calle, se lo das al portero de la tuya (la puerta de enlace) y él se encarga de llevarlo.'
		}
	},

	subnets: {
		fields: {
			ip: 'Dirección IP',
			prefix: 'Prefijo CIDR',
			mask: 'Máscara de red',
			examples: 'Ejemplos',
			exampleLabels: {
				home: 'Red doméstica',
				office: 'Oficina en 4 subredes',
				campus: 'Campus en 8 subredes',
				p2p: 'Enlace punto a punto'
			},
			ipError: (valid: string) =>
				`Escribe cuatro números entre 0 y 255 separados por puntos, por ejemplo 192.168.1.10. Se mantiene la última dirección válida: ${valid}.`
		},

		grid: {
			rowIp: 'Dirección IP',
			rowMask: 'Máscara de red',
			rowSubnetMask: 'Máscara de subred',
			rowNetwork: 'Dirección de red',
			rowSubnet: 'Dirección de la subred',
			andBefore: 'Dirección IP',
			andAfter: 'máscara, bit a bit',
			bitLabel: (position: number, value: number) =>
				`Bit ${position} de la dirección, vale ${value}. Pulsa para invertirlo.`,
			prefixSlider: 'Prefijo de la red (CIDR)',
			subnetSlider: 'Prefijo de las subredes',
			notSplit: 'Sin dividir',
			subnetsHandle: 'subredes',
			legendNetwork: 'Red',
			legendSubnet: 'Subred',
			legendHost: 'Host',
			bits: (count: number): string => (count === 1 ? 'bit' : 'bits'),
			borrowedBits: (count: number): string => (count === 1 ? 'bit prestado' : 'bits prestados'),
			hint: 'Arrastra las fronteras para cambiar la máscara. Pulsa un bit de la dirección para invertirlo.'
		},

		split: {
			heading: (network: string) => `Dividir la red ${network} en`,
			unavailable: (prefix: number) =>
				`Con un prefijo /${prefix} no quedan bits de host suficientes para crear subredes.`,
			groupLabel: 'Número de subredes',
			noSplit: 'Sin dividir',
			equalSubnets: 'subredes iguales con máscara'
		},

		result: {
			headingSubnet: 'La subred de',
			headingNetwork: 'La red de',
			warnNetwork: (ip: string) =>
				`${ip} es la dirección de red: identifica a la red completa y no se puede asignar a un equipo.`,
			warnBroadcast: (ip: string) =>
				`${ip} es la dirección de broadcast: llega a todos los equipos de la red y no se puede asignar a uno solo.`,
			warn31:
				'Un /31 solo tiene 2 direcciones. Se usa en enlaces punto a punto entre routers, sin dirección de red ni de broadcast (RFC 3021).',
			warn32: 'Un /32 identifica una única dirección: un solo equipo, sin red alrededor.',
			to: 'a',
			and: 'y',
			notApplicable: 'No aplica',
			strip: {
				network: 'Red',
				gateway: 'Puerta de enlace',
				rest: 'Resto de equipos',
				none: 'ninguno',
				broadcast: 'Broadcast',
				hosts: 'Equipos'
			},
			network: { term: 'Dirección de red', detail: 'Todos los bits de host a 0' },
			mask: {
				term: 'Máscara de red',
				detail: (ones: number, zeros: number) => `${ones} unos seguidos de ${zeros} ceros`
			},
			gateway: {
				term: 'Puerta de enlace habitual',
				detail: 'Por convenio, el router recibe la primera dirección utilizable. Podría ser cualquier otra.'
			},
			range: { term: 'Rango de equipos', detail: 'Direcciones que se pueden asignar' },
			broadcast: { term: 'Dirección de broadcast', detail: 'Todos los bits de host a 1' },
			hosts: { term: 'Equipos posibles' },
			kind: {
				term: 'Tipo de dirección',
				names: {
					private: 'Privada',
					loopback: 'Loopback',
					linkLocal: 'Enlace local',
					thisNetwork: 'Reservada',
					multicast: 'Multidifusión',
					reserved: 'Reservada',
					public: 'Pública'
				} satisfies Record<AddressKindId, string>,
				details: {
					private: (range: string) => `Rango privado ${range}`,
					loopback: (range: string) => `Pruebas internas en el propio equipo (${range})`,
					linkLocal: (range: string) => `Autoconfiguración sin DHCP (${range})`,
					thisNetwork: (range: string) => `«Esta red» (${range})`,
					multicast: (range: string) => `Multicast, antigua clase D (${range})`,
					reserved: (range: string) => `Antigua clase E (${range})`,
					public: (_range: string) => 'Encaminable en Internet'
				} satisfies Record<AddressKindId, (range: string) => string>
			},
			class: {
				term: 'Clase histórica',
				value: (letter: string) => `Clase ${letter}`,
				withDefault: (prefix: number) => `Máscara por defecto /${prefix}. Hoy se usa CIDR.`,
				withoutDefault: 'Sin máscara por defecto'
			}
		},

		list: {
			heading: (count: number, network: string) => `Las ${count} subredes de ${network}`,
			hint: 'Pulsa una subred para llevar la dirección IP a ella.',
			subnetLabel: (position: number, network: string) => `Subred ${position}: ${network}`,
			columns: {
				number: 'N.º',
				network: 'Dirección de red',
				gateway: 'Puerta de enlace',
				last: 'Último equipo',
				broadcast: 'Broadcast'
			}
		},

		delivery: {
			heading: '¿Entrega directa o por la puerta de enlace?',
			intro:
				'Un equipo compara la red del destino con la suya. Si coinciden, entrega directamente; si no, envía el paquete a su puerta de enlace.',
			destination: 'Dirección IP de destino',
			sameLead: 'Misma red.',
			same: (destination: string, network: string, source: string) =>
				`${destination} también pertenece a ${network}. ${source} pregunta por ARP la MAC del destino y le entrega la trama directamente, sin pasar por el router.`,
			otherLead: 'Otra red.',
			other: (destination: string, destinationNetwork: string, network: string, source: string) =>
				`${destination} pertenece a ${destinationNetwork}, no a ${network}. ${source} pregunta por ARP la MAC de su puerta de enlace y le envía el paquete para que el router lo encamine.`,
			error: (example: string) => `Escribe una dirección completa, por ejemplo ${example}.`
		}
	}
};

export type Messages = typeof es;
