import type { ExerciseId, Params } from '$lib/exercises';

export interface ExerciseText {
	title: string;
	summary: string;
	statement: (p: Params) => string[];
	labels: Record<string, (arg?: string | number) => string>;
	/** Texto de una opción; si devuelve undefined se muestra el valor tal cual. */
	option?: (value: string, p: Params) => string | undefined;
	explain: (p: Params) => string[];
}

const routerNumber = (value: string) => Number(value.replace('router', ''));

const esLayers: Record<number, string> = {
	7: 'Aplicación',
	6: 'Presentación',
	5: 'Sesión',
	4: 'Transporte',
	3: 'Red',
	2: 'Enlace de datos',
	1: 'Física'
};
const enLayers: Record<number, string> = {
	7: 'Application',
	6: 'Presentation',
	5: 'Session',
	4: 'Transport',
	3: 'Network',
	2: 'Data link',
	1: 'Physical'
};
const dhcpNames: Record<string, string> = { discover: 'Discover', offer: 'Offer', request: 'Request', ack: 'ACK' };
const volts: Record<string, string> = { '1': '+5 V', '0': '0 V', '-1': '−5 V' };
const icmp: Record<string, string> = {
	echoReply: 'Echo Reply',
	timeExceeded: 'Time Exceeded',
	unreachable: 'Destination Unreachable',
	redirect: 'Redirect'
};

const es = {
	ui: {
		title: 'Ejercicios',
		intro:
			'Practica con ejercicios que se corrigen solos. Los números cambian cada vez, así que puedes repetir cada tipo todas las veces que quieras.',
		choose: 'Tipo de ejercicio',
		check: 'Comprobar',
		another: 'Otro ejercicio de este tipo',
		right: 'Correcto',
		wrong: 'No es correcto',
		expected: 'Respuesta correcta:',
		allRight: 'Todo correcto. Buen trabajo.',
		someWrong: (wrong: number, total: number) =>
			`${wrong === 1 ? 'Hay 1 respuesta que' : `Hay ${wrong} respuestas que`} no ${wrong === 1 ? 'es correcta' : 'son correctas'}, de ${total}. Puedes corregirlas y comprobar de nuevo.`,
		explanation: 'Cómo se resuelve',
		openTool: 'Verlo en la herramienta',
		tool: 'Herramienta relacionada',
		score: (right: number, total: number) => `Aciertos al primer intento: ${right} de ${total}`,
		noScore: 'Todavía no has comprobado ningún ejercicio de este tipo.',
		resetScore: 'Poner a cero',
		share: 'Cada ejercicio tiene su propia dirección: copia la de esta página para compartir exactamente este.',
		number: (seed: number) => `Ejercicio n.º ${seed}`,
		table4b5b: 'Tabla 4B/5B',
		routeTable: { network: 'Red destino', out: 'Salida', default: 'ruta por defecto' },
		ruleTable: { number: 'N.º', action: 'Acción', source: 'Origen', protocol: 'Protocolo', port: 'Puerto de destino', permit: 'Permitir', deny: 'Denegar', any: 'Cualquiera' },
		practise: 'Practicar con ejercicios de este tema',
		nav: { tools: 'Herramientas', exercises: 'Ejercicios' },
		homeHeading: 'Ejercicios con corrección automática',
		homeText: (count: number) =>
			`${count} tipos de ejercicio sobre las tres unidades, con números distintos cada vez y la solución explicada paso a paso.`,
		homeLink: 'Ir a los ejercicios'
	},
	items: {
		layers: {
			title: 'Capas y encapsulación',
			summary: 'Qué añade cada capa y cómo se corresponden OSI y TCP/IP.',
			statement: (p) => [
				`Un cliente envía una petición HTTP a un servidor. Fíjate en la capa ${p.layer} del modelo OSI: ${esLayers[p.layer]}.`
			],
			labels: {
				added: () => '¿Qué añade esta capa a los datos que recibe de la capa superior?',
				pdu: () => '¿Cómo se llama la unidad de datos resultante?',
				tcpip: (n) => `Otra pregunta: ¿a qué capa del modelo TCP/IP corresponde la capa ${n} de OSI (${esLayers[n as number]})?`
			},
			option: (value) =>
				({
					ports: 'Los puertos de origen y destino',
					ip: 'Las direcciones IP de origen y destino',
					mac: 'Las direcciones MAC de origen y destino',
					segment: 'Segmento',
					packet: 'Paquete',
					frame: 'Trama',
					application: 'Aplicación',
					transport: 'Transporte',
					internet: 'Internet',
					link: 'Enlace o interfaz de red'
				})[value],
			explain: (p) => [
				'Al bajar por las capas se añaden, en este orden: los puertos (segmento), las direcciones IP (paquete) y las direcciones MAC (trama).',
				`La capa ${p.layer}, ${esLayers[p.layer]}, es la que ${p.layer === 4 ? 'añade los puertos y forma el segmento' : p.layer === 3 ? 'añade las direcciones IP y forma el paquete' : 'añade las direcciones MAC y forma la trama'}.`,
				'En TCP/IP, la capa de aplicación reúne las capas 5, 6 y 7 de OSI; transporte es la 4; Internet es la 3; y la de enlace reúne la 1 y la 2.'
			]
		},
		mlt3: {
			title: 'Señal MLT-3',
			summary: 'Dada una secuencia de bits, indica el nivel de voltaje de cada uno.',
			statement: (p) => [
				`Se transmite la secuencia ${p.bits} con codificación MLT-3, usando los niveles +5 V, 0 V y −5 V. La señal parte de 0 V y el primer cambio sube a +5 V.`,
				'Indica el nivel que se transmite para cada bit, en orden.'
			],
			labels: { bit: (bit) => `Bit ${bit}` },
			option: (value) => volts[value],
			explain: () => [
				'Un 1 cambia de nivel; un 0 mantiene el nivel anterior.',
				'Los cambios siguen siempre el mismo ciclo: 0 V, +5 V, 0 V, −5 V, y vuelta a empezar.',
				'Como la señal parte de 0 V, los ceros iniciales se quedan en 0 V y el primer 1 sube a +5 V.'
			]
		},
		fourb5b: {
			title: '4B/5B con inicio de trama',
			summary: 'Codifica una cadena en 4B/5B precedida del delimitador JK.',
			statement: (p) => [
				`Se quiere enviar la cadena ${p.data} codificada en 4B/5B y precedida del delimitador de inicio de trama JK.`,
				'Escribe la secuencia completa que se transmite. Tienes la tabla debajo.'
			],
			labels: { sent: () => 'Secuencia transmitida' },
			explain: () => [
				'Primero va el delimitador de inicio de trama: J = 11000 y K = 10001.',
				'Después, cada grupo de 4 bits de datos se sustituye por su código de 5 bits de la tabla.'
			]
		},
		switch: {
			title: 'Qué hace el switch',
			summary: 'Con una tabla CAM dada, decide por qué puertos sale una trama.',
			statement: (p) => [
				'Un switch tiene cuatro equipos conectados: PC A en el puerto 1, PC B en el 2, PC C en el 3 y PC D en el 4.',
				p.known.length === 0
					? 'Su tabla CAM está vacía.'
					: `Su tabla CAM ya contiene ${p.known.length === 1 ? 'la MAC de' : 'las MAC de'} ${p.known.map((name: string) => `PC ${name}`).join(', ')}.`,
				p.destination
					? `PC ${p.source} envía una trama a PC ${p.destination}.`
					: `PC ${p.source} envía una trama a la dirección de broadcast, FF:FF:FF:FF:FF:FF.`
			],
			labels: {
				ports: () => '¿Por qué puertos sale la trama? Marca todos los que correspondan.',
				learns: () => '¿Anota el switch una MAC nueva en su tabla al recibir esta trama?'
			},
			option: (value) => ({ yes: 'Sí', no: 'No' })[value] ?? `Puerto ${value}`,
			explain: (p) => [
				p.learned
					? `La MAC de origen, la de PC ${p.source}, no estaba en la tabla: el switch la anota junto al puerto ${p.sourcePort}.`
					: `La MAC de origen, la de PC ${p.source}, ya estaba en la tabla: no anota nada nuevo.`,
				p.reason === 'known'
					? `La MAC de PC ${p.destination} está en la tabla, así que la trama sale solo por su puerto: el ${p.outPorts[0]}.`
					: p.reason === 'broadcast'
						? `El destino es la dirección de broadcast: la trama sale por todos los puertos menos el de entrada (${p.outPorts.join(', ')}).`
						: `La MAC de PC ${p.destination} no está en la tabla, así que el switch inunda: la trama sale por todos los puertos menos el de entrada (${p.outPorts.join(', ')}).`
			]
		},
		frame: {
			title: 'Direcciones de una trama',
			summary: 'Qué direcciones MAC e IP lleva una trama en cada punto del camino.',
			statement: (p) => [
				'PC A y PC C están en la red 192.168.1.0/24. PC B está en la red 192.168.2.0/24. Un router une las dos redes: su interfaz Fa0/0 está en la primera y su interfaz Fa0/1, en la segunda.',
				`PC A envía un paquete a ${p.destination === 'pcB' ? 'PC B' : 'PC C'}. Las tablas ARP ya están completas.`,
				p.point === 'leaving'
					? 'Fíjate en la trama en el momento en que sale de PC A.'
					: `Fíjate en la trama en el momento en que llega a ${p.destination === 'pcB' ? 'PC B' : 'PC C'}.`
			],
			labels: {
				destinationMac: () => 'MAC de destino',
				sourceMac: () => 'MAC de origen',
				destinationIp: () => 'IP de destino'
			},
			option: (value) =>
				({
					pcA: 'La de PC A',
					pcB: 'La de PC B',
					pcC: 'La de PC C',
					fa00: 'La de la interfaz Fa0/0 del router',
					fa01: 'La de la interfaz Fa0/1 del router',
					broadcast: 'La de broadcast'
				})[value],
			explain: (p) =>
				p.viaRouter
					? [
							'PC B está en otra red, así que PC A envía la trama a su puerta de enlace: la interfaz Fa0/0 del router.',
							'El router crea una trama nueva para la segunda red: la MAC de origen es la de su interfaz Fa0/1 y la de destino, la de PC B.',
							'Las direcciones MAC cambian en cada salto, pero las direcciones IP no: la IP de destino es la de PC B durante todo el recorrido.'
						]
					: [
							'PC C está en la misma red que PC A, así que la entrega es directa y no interviene el router.',
							'La trama va de la MAC de PC A a la MAC de PC C, y la IP de destino es la de PC C, tanto al salir como al llegar.'
						]
		},
		subnet: {
			title: 'Datos de una red',
			summary: 'Dirección de red, broadcast, primera dirección y número de equipos.',
			statement: (p) => [`Un equipo tiene la dirección ${p.ip}/${p.prefix}.`, 'Calcula los datos de su red.'],
			labels: {
				network: () => 'Dirección de red',
				broadcast: () => 'Dirección de broadcast',
				first: () => 'Primera dirección utilizable (la puerta de enlace habitual)',
				hosts: () => 'Número de equipos posibles'
			},
			explain: (p) => [
				`El prefijo /${p.prefix} equivale a la máscara ${p.mask}: ${p.prefix} bits de red y ${p.hostBits} de host.`,
				`Con todos los bits de host a 0 se obtiene la dirección de red: ${p.network}.`,
				`Con todos los bits de host a 1, la de broadcast: ${p.broadcast}.`,
				`La primera dirección utilizable es la siguiente a la de red: ${p.first}.`,
				`Equipos posibles: 2 elevado a ${p.hostBits}, menos 2, es decir, ${p.hosts}.`
			]
		},
		split: {
			title: 'Dividir en subredes',
			summary: 'Divide una red en partes iguales y localiza la subred de un equipo.',
			statement: (p) => [
				`La red ${p.parent} se divide en ${p.count} subredes iguales.`,
				`Responde para la subred a la que pertenece el equipo ${p.host}.`
			],
			labels: {
				prefix: () => 'Prefijo de las subredes (el número que va tras la barra)',
				network: () => 'Dirección de la subred',
				broadcast: () => 'Dirección de broadcast de la subred',
				hosts: () => 'Equipos posibles en cada subred'
			},
			explain: (p) => [
				`Para ${p.count} subredes hacen falta ${p.borrowed} ${p.borrowed === 1 ? 'bit prestado' : 'bits prestados'}, porque 2 elevado a ${p.borrowed} es ${p.count}. El prefijo pasa de /24 a /${p.prefix}.`,
				`Cada subred tiene ${p.size} direcciones, así que empiezan en los múltiplos de ${p.size}: 0, ${p.size}${p.size * 2 < 256 ? `, ${p.size * 2}` : ''}…`,
				`${p.host} cae en el bloque que empieza en ${p.network} y termina en ${p.broadcast}.`,
				`Equipos por subred: ${p.size} menos 2, es decir, ${p.hosts}.`
			]
		},
		sameNetwork: {
			title: '¿Entrega directa o puerta de enlace?',
			summary: 'Decide si un destino está en la misma subred que el origen.',
			statement: (p) => [
				`PC A tiene la dirección ${p.a}/${p.prefix}.`,
				'Indica cómo envía un paquete a cada uno de estos destinos.'
			],
			labels: { to: (address) => `Destino ${address}` },
			option: (value) =>
				({
					direct: 'Directamente: pregunta por ARP la MAC del destino',
					gateway: 'A través de su puerta de enlace: pregunta por ARP la MAC del router'
				})[value],
			explain: (p) => [
				`La subred de PC A va de ${p.network} (red) a ${p.broadcast} (broadcast).`,
				`${p.b} ${p.bInside ? 'está dentro de ese rango: entrega directa.' : 'está fuera de ese rango: va por la puerta de enlace.'}`,
				`${p.c} ${p.cInside ? 'está dentro de ese rango: entrega directa.' : 'está fuera de ese rango: va por la puerta de enlace.'}`
			]
		},
		dhcp: {
			title: 'Mensajes de DHCP',
			summary: 'Quién envía cada mensaje del proceso DORA y cuál viene después.',
			statement: (p) => [`En el proceso DHCP, fíjate en el mensaje ${dhcpNames[p.message]}.`],
			labels: {
				sender: () => '¿Quién lo envía?',
				next: () => '¿Qué mensaje viene justo después?'
			},
			option: (value) =>
				({
					client: 'El equipo que pide la dirección',
					server: 'El servidor DHCP',
					none: 'Ninguno: es el último',
					...dhcpNames
				})[value],
			explain: () => [
				'El orden es Discover, Offer, Request y ACK. Sus iniciales forman DORA.',
				'Discover y Request los envía el equipo que pide la dirección; Offer y ACK, el servidor DHCP.'
			]
		},
		route: {
			title: 'Elegir la ruta',
			summary: 'Aplica la coincidencia de prefijo más largo en una tabla de rutas.',
			statement: (p) => [
				`Un router recibe un paquete con destino ${p.destination}. Su tabla de rutas es la que ves debajo.`
			],
			labels: { out: () => '¿Por dónde reenvía el paquete?' },
			option: (value) =>
				value === 'drop'
					? 'Por ninguna: lo descarta y responde con ICMP Destination Unreachable'
					: `Por ${value}`,
			explain: (p) =>
				p.best === null
					? [
							'Ninguna red de la tabla contiene al destino, y no hay ruta por defecto (0.0.0.0/0).',
							'El router no puede entregarlo: lo descarta y responde al origen con ICMP Destination Unreachable.'
						]
					: [
							`Rutas cuya red contiene al destino: ${p.matching.join(', ')}.`,
							p.bestPrefix === 0
								? `Solo coincide la ruta por defecto, así que se usa esa: sale por ${p.out}.`
								: `Gana la de prefijo más largo, ${p.best}, porque es la más concreta: sale por ${p.out}.`
						]
		},
		ttl: {
			title: 'TTL y mensajes ICMP',
			summary: 'Averigua si un paquete llega y qué mensaje ICMP vuelve.',
			statement: (p) => [
				`PC A hace ping a un servidor situado detrás de ${p.routers} routers. El paquete sale con TTL = ${p.ttl}. Ningún router tiene problemas de encaminamiento.`
			],
			labels: {
				fate: () => '¿Qué ocurre con el paquete?',
				icmp: () => '¿Qué mensaje ICMP recibe PC A?'
			},
			option: (value) =>
				value === 'arrives'
					? 'Llega al servidor'
					: value.startsWith('router')
						? `Lo descarta el router ${routerNumber(value)}`
						: icmp[value],
			explain: (p) => [
				'Cada router resta 1 al TTL antes de reenviar el paquete. Si el resultado es 0, lo descarta.',
				p.diedAt === null
					? `Tras los ${p.routers} routers el TTL vale ${p.finalTtl}, mayor que 0: el paquete llega y el servidor responde con Echo Reply.`
					: `En el router ${p.diedAt} el TTL llega a 0: ese router descarta el paquete y envía a PC A un Time Exceeded.`
			]
		},
		nat: {
			title: 'Direcciones con NAT',
			summary: 'Qué direcciones IP lleva un paquete antes y después de pasar por el router.',
			statement: (p) => [
				`Un portátil con la dirección ${p.inside} pide una página al servidor ${p.server}. Sale a Internet por un router con NAT cuya dirección privada es ${p.gateway} y cuya dirección pública es ${p.outside}.`,
				[
					'Fíjate en el paquete de la petición cuando sale del portátil, todavía dentro de la red de casa.',
					'Fíjate en el paquete de la petición cuando ya ha pasado por el router y viaja por Internet.',
					'Fíjate en el paquete de la respuesta del servidor mientras viaja por Internet.',
					'Fíjate en el paquete de la respuesta cuando el router ya lo ha pasado a la red de casa.'
				][p.point]
			],
			labels: { source: () => 'IP de origen', destination: () => 'IP de destino' },
			explain: () => [
				'Al salir a Internet, el router sustituye la IP de origen privada por su IP pública.',
				'El servidor solo ve la IP pública del router, así que responde a ella.',
				'Al volver, el router sustituye la IP de destino pública por la IP privada del portátil.',
				'La dirección privada del router (su lado de casa) no aparece en estos paquetes: solo sirve de puerta de enlace.'
			]
		},
		transport: {
			title: '¿TCP o UDP?',
			summary: 'Elige el protocolo de transporte adecuado para cada servicio.',
			statement: () => ['Indica qué protocolo de transporte conviene más en cada caso.'],
			labels: {
				case: (name) =>
					({
						web: 'Cargar una página web',
						email: 'Enviar un correo electrónico',
						download: 'Descargar un archivo PDF',
						videoCall: 'Una videollamada',
						game: 'Un videojuego en línea de acción',
						voice: 'Una llamada de voz por Internet'
					})[name as string]!
			},
			option: (value) => ({ tcp: 'TCP', udp: 'UDP' })[value],
			explain: () => [
				'TCP prioriza la fiabilidad: confirma la recepción, reenvía lo que se pierde y mantiene el orden. Conviene cuando todo tiene que llegar bien, como una página web, un correo o un archivo.',
				'UDP prioriza la velocidad: no establece conexión ni comprueba la entrega. Conviene en tiempo real, donde es mejor perder un instante que quedarse esperando, como una videollamada, una llamada de voz o un juego.'
			]
		},
		handshake: {
			title: 'Saludo en tres pasos',
			summary: 'Calcula los números de confirmación de una conexión TCP.',
			statement: (p) => [
				`Un cliente abre una conexión TCP con un servidor. El número de secuencia inicial del cliente es ${p.clientIsn} y el del servidor es ${p.serverIsn}.`
			],
			labels: {
				flags: () => '¿Qué indicadores lleva el segundo segmento del saludo, el que envía el servidor?',
				synAck: () => '¿Qué número de confirmación lleva ese segundo segmento?',
				ack: () => '¿Qué número de confirmación lleva el tercer segmento, el que envía el cliente?',
				dataAck: (length) =>
					`Después, el cliente envía ${length} bytes de datos. ¿Con qué número los confirma el servidor?`
			},
			option: (value) => ({ syn: 'SYN', synAck: 'SYN y ACK', ack: 'Solo ACK', fin: 'FIN' })[value],
			explain: (p) => [
				'El saludo son tres segmentos: SYN (cliente), SYN + ACK (servidor) y ACK (cliente).',
				`Cada lado confirma el número de secuencia inicial del otro más 1: el servidor confirma ${p.clientIsn} + 1 = ${p.clientIsn + 1}, y el cliente confirma ${p.serverIsn} + 1 = ${p.serverIsn + 1}.`,
				`Los datos empiezan en el número de secuencia ${p.firstData}. Al recibir ${p.length} bytes, el servidor confirma el siguiente que espera: ${p.firstData} + ${p.length} = ${p.firstData + p.length}.`
			]
		},
		socket: {
			title: 'Puertos y sockets',
			summary: 'Identifica qué servicio recibe un segmento y a dónde vuelve la respuesta.',
			statement: (p) => [
				`El servidor ${p.server} ofrece tres servicios: HTTP en el puerto 80, HTTPS en el 443 y SSH en el 22.`,
				`Le llega un segmento desde el socket ${p.client}:${p.clientPort} con puerto de destino ${p.servicePort}.`
			],
			labels: {
				service: () => '¿Qué servicio recibe el segmento?',
				replyPort: () => '¿A qué puerto de destino se envía la respuesta?',
				replySource: () => '¿Cuál es el socket de origen de la respuesta?'
			},
			option: (value) => ({ http: 'HTTP', https: 'HTTPS', ssh: 'SSH' })[value],
			explain: (p) => [
				`El puerto de destino, ${p.servicePort}, identifica el servicio dentro del servidor.`,
				`La respuesta vuelve por donde vino: su destino es el socket del cliente, ${p.client}:${p.clientPort}.`,
				`Su origen es el socket del servicio que responde: ${p.server}:${p.servicePort}.`
			]
		},
		http: {
			title: 'Métodos y códigos de HTTP',
			summary: 'Relaciona cada situación con su código de estado y cada acción con su método.',
			statement: () => ['Responde a estas dos preguntas sobre HTTP.'],
			labels: {
				status: (code) =>
					`¿Qué código de estado responde el servidor si ${
						{
							'200': 'la solicitud se ha procesado correctamente',
							'201': 'se ha creado correctamente un recurso nuevo',
							'204': 'la solicitud ha tenido éxito pero no hay contenido que devolver',
							'301': 'el recurso se ha movido de forma permanente a otra dirección',
							'400': 'la solicitud está mal formada',
							'401': 'el recurso requiere autenticación y el cliente no la ha enviado',
							'403': 'el cliente está autenticado pero no tiene permiso para ese recurso',
							'404': 'el recurso solicitado no existe',
							'405': 'el recurso existe pero no admite el método utilizado',
							'500': 'se produce un error interno inesperado en el servidor',
							'503': 'el servicio no está disponible temporalmente'
						}[code as string]
					}?`,
				method: (method) =>
					`¿Qué método se usa para ${
						{
							GET: 'solicitar un recurso sin modificarlo',
							POST: 'enviar datos que crean un recurso nuevo',
							PUT: 'sustituir por completo un recurso existente',
							DELETE: 'eliminar un recurso',
							HEAD: 'pedir solo las cabeceras de la respuesta, sin el cuerpo',
							OPTIONS: 'consultar qué métodos admite un recurso'
						}[method as string]
					}?`
			},
			explain: () => [
				'La primera cifra del código indica la familia: 2xx éxito, 3xx redirección, 4xx error del cliente y 5xx error del servidor.',
				'Para los métodos: GET lee, POST crea, PUT sustituye y DELETE borra. HEAD pide solo las cabeceras y OPTIONS pregunta qué se admite.'
			]
		},
		firewall: {
			title: 'Reglas de un firewall',
			summary: 'Decide si un paquete pasa y qué regla de la lista lo determina.',
			statement: (p) => [
				'Un firewall aplica la lista de reglas que ves debajo, de arriba abajo. Lo que ninguna regla permite se deniega.',
				`Llega un paquete ${p.packet.protocol.toUpperCase()} desde ${p.packet.source} con puerto de destino ${p.packet.port}.`
			],
			labels: {
				result: () => '¿Qué hace el firewall con el paquete?',
				rule: () => '¿Qué regla lo decide?'
			},
			option: (value) =>
				({ permit: 'Lo permite', deny: 'Lo bloquea', default: 'Ninguna: se aplica la denegación por defecto' })[value] ??
				`La regla ${value}`,
			explain: (p) => [
				'El firewall lee las reglas en orden y se detiene en la primera que encaja en origen, protocolo y puerto.',
				p.decidedBy === null
					? 'Ninguna regla encaja con este paquete, así que se aplica la denegación por defecto: se bloquea.'
					: `La primera que encaja es la regla ${p.decidedBy + 1}, que ${p.allowed ? 'permite' : 'deniega'}: el paquete ${p.allowed ? 'pasa' : 'se bloquea'}.`
			]
		},
		cloudModel: {
			title: 'IaaS, PaaS o SaaS',
			summary: 'Clasifica servicios y necesidades según el modelo de servicio.',
			statement: () => ['Indica a qué modelo de servicio en la nube corresponde cada caso.'],
			labels: {
				case: (name) =>
					({
						ec2: 'Amazon EC2: máquinas virtuales en las que gestionas el sistema operativo',
						vpc: 'Amazon VPC: diseñas la red, las subredes y las tablas de rutas',
						servers: 'Quieres configurar tú los servidores',
						beanstalk: 'Elastic Beanstalk: despliegas tu aplicación sin gestionar servidores',
						rds: 'Amazon RDS: una base de datos gestionada por el proveedor',
						deploy: 'Solo quieres desplegar tu código',
						gmail: 'Gmail',
						zoom: 'Zoom',
						useApp: 'Solo quieres usar una aplicación ya hecha'
					})[name as string]!
			},
			option: (value) => ({ iaas: 'IaaS', paas: 'PaaS', saas: 'SaaS' })[value],
			explain: () => [
				'IaaS: el proveedor da la infraestructura (red, servidores, almacenamiento) y tú la configuras. Más control y más responsabilidad.',
				'PaaS: el proveedor gestiona la infraestructura y el entorno de ejecución; tú despliegas tu código.',
				'SaaS: el proveedor ofrece la aplicación completa y tú solo la usas.'
			]
		},
		vpcCidr: {
			title: 'Direcciones de una VPC',
			summary: 'Calcula el tamaño de una VPC y qué subredes caben en ella.',
			statement: (p) => [`Se crea una VPC con el bloque de direcciones ${p.vpc}.`],
			labels: {
				size: () => '¿Cuántas direcciones IP tiene la VPC?',
				fits: () => '¿Cuáles de estos bloques pueden ser subredes de la VPC? Marca todos los que correspondan.'
			},
			explain: (p) => [
				`Un prefijo /${p.prefix} deja ${p.hostBits} bits libres: 2 elevado a ${p.hostBits} son ${p.size} direcciones.`,
				'Una subred tiene que estar entera dentro del bloque de la VPC: sus direcciones deben empezar igual que las de la VPC y su prefijo no puede ser más corto.',
				`Caben: ${p.fits.join(', ')}.`
			]
		},
		vpcAccess: {
			title: 'Subredes públicas y privadas',
			summary: 'Deduce qué tráfico pasa en una VPC a partir de su configuración.',
			statement: (p) => [
				'Una VPC tiene una subred web, con un servidor web, y una subred de datos, con una base de datos. Su configuración es esta:',
				`La VPC ${p.config.igw ? 'tiene' : 'no tiene'} un Internet Gateway.`,
				`La subred web ${p.config.webRouteToIgw ? 'tiene' : 'no tiene'} una ruta hacia el Internet Gateway.`,
				`La ACL de la subred web ${p.config.naclWebHttps ? 'permite' : 'bloquea'} HTTPS entrante, y el Security Group del servidor web lo ${p.config.sgWebHttps ? 'permite' : 'bloquea'}.`,
				`${p.config.nat ? 'Hay' : 'No hay'} un NAT Gateway en la subred web, y la subred de datos ${p.config.dataRouteToNat ? 'tiene' : 'no tiene'} una ruta hacia el NAT Gateway.`
			],
			labels: {
				webType: () => '¿Cómo es la subred web?',
				web: () => '¿Puede un usuario de Internet abrir la página del servidor web por HTTPS?',
				data: () => '¿Puede la base de datos salir a Internet para descargar actualizaciones?'
			},
			option: (value) => ({ public: 'Pública', private: 'Privada', yes: 'Sí', no: 'No' })[value],
			explain: (p) => {
				const reasons: Record<string, string> = {
					noIgw: 'la VPC no tiene Internet Gateway',
					noRoute: 'falta la ruta necesaria en la subred',
					nacl: 'la ACL de la subred lo bloquea',
					securityGroup: 'el Security Group del servidor lo bloquea',
					noNat: 'no hay NAT Gateway',
					natNeedsPublic: 'el NAT Gateway está en una subred que no tiene salida a Internet'
				};
				return [
					`Una subred es pública cuando tiene una ruta hacia un Internet Gateway que existe. Aquí la subred web es ${p.webPublic ? 'pública' : 'privada'}.`,
					p.webBlocker === null
						? 'El tráfico HTTPS supera todos los pasos: Internet Gateway, ruta, ACL de la subred y Security Group.'
						: `El tráfico HTTPS no llega al servidor web porque ${reasons[p.webBlocker]}.`,
					p.dataBlocker === null
						? 'La base de datos puede salir: su subred tiene ruta al NAT Gateway, y este tiene salida por el Internet Gateway.'
						: `La base de datos no puede salir porque ${reasons[p.dataBlocker]}.`
				];
			}
		},
		availability: {
			title: 'Zonas de disponibilidad',
			summary: 'Calcula qué ocurre con un servicio cuando falla una zona.',
			statement: (p) => [
				`Un servicio tiene ${p.perZone[0]} ${p.perZone[0] === 1 ? 'instancia' : 'instancias'} en la zona a, ${p.perZone[1]} en la zona b y ${p.perZone[2]} en la zona c. Cada instancia atiende 200 peticiones por segundo.`,
				`Falla la zona ${p.failed} mientras llegan ${p.load} peticiones por segundo. No hay escalado automático.`
			],
			labels: {
				running: () => '¿Cuántas instancias quedan en marcha?',
				state: () => '¿En qué estado queda el servicio?'
			},
			option: (value) =>
				({
					ok: 'Funciona con normalidad',
					overloaded: 'Funciona, pero saturado: no puede atender toda la carga',
					down: 'Caído: no queda ninguna instancia'
				})[value],
			explain: (p) => [
				`Se pierden las instancias de la zona ${p.failed}. Quedan ${p.running} en marcha.`,
				p.running === 0
					? 'Sin ninguna instancia, el servicio se cae. Todas estaban en la zona que ha fallado: era un punto único de fallo.'
					: `Su capacidad es ${p.running} × 200 = ${p.capacity} peticiones por segundo, ${p.capacity >= p.load ? `suficiente para las ${p.load} que llegan` : `menos que las ${p.load} que llegan`}.`
			]
		}
	} satisfies Record<ExerciseId, ExerciseText>
};

const en: { ui: typeof es.ui; items: Record<ExerciseId, ExerciseText> } = {
	ui: {
		title: 'Exercises',
		intro:
			'Practise with exercises that mark themselves. The numbers change every time, so you can repeat each type as often as you like.',
		choose: 'Exercise type',
		check: 'Check',
		another: 'Another exercise of this type',
		right: 'Correct',
		wrong: 'Not correct',
		expected: 'Correct answer:',
		allRight: 'All correct. Well done.',
		someWrong: (wrong, total) =>
			`${wrong === 1 ? '1 answer is' : `${wrong} answers are`} not correct, out of ${total}. You can fix ${wrong === 1 ? 'it' : 'them'} and check again.`,
		explanation: 'How to solve it',
		openTool: 'See it in the tool',
		tool: 'Related tool',
		score: (right, total) => `Right at the first attempt: ${right} of ${total}`,
		noScore: 'You have not checked any exercise of this type yet.',
		resetScore: 'Reset',
		share: "Each exercise has its own address: copy this page's address to share exactly this one.",
		number: (seed) => `Exercise no. ${seed}`,
		table4b5b: '4B/5B table',
		routeTable: { network: 'Destination network', out: 'Output', default: 'default route' },
		ruleTable: { number: 'No.', action: 'Action', source: 'Source', protocol: 'Protocol', port: 'Destination port', permit: 'Permit', deny: 'Deny', any: 'Any' },
		practise: 'Practise with exercises on this topic',
		nav: { tools: 'Tools', exercises: 'Exercises' },
		homeHeading: 'Self-marking exercises',
		homeText: (count) =>
			`${count} exercise types across the three units, with different numbers every time and the solution explained step by step.`,
		homeLink: 'Go to the exercises'
	},
	items: {
		layers: {
			title: 'Layers and encapsulation',
			summary: 'What each layer adds and how OSI and TCP/IP map to each other.',
			statement: (p) => [
				`A client sends an HTTP request to a server. Look at layer ${p.layer} of the OSI model: ${enLayers[p.layer]}.`
			],
			labels: {
				added: () => 'What does this layer add to the data it gets from the layer above?',
				pdu: () => 'What is the resulting data unit called?',
				tcpip: (n) => `Another question: which TCP/IP layer does OSI layer ${n} (${enLayers[n as number]}) correspond to?`
			},
			option: (value) =>
				({
					ports: 'The source and destination ports',
					ip: 'The source and destination IP addresses',
					mac: 'The source and destination MAC addresses',
					segment: 'Segment',
					packet: 'Packet',
					frame: 'Frame',
					application: 'Application',
					transport: 'Transport',
					internet: 'Internet',
					link: 'Link or network interface'
				})[value],
			explain: (p) => [
				'Going down the layers, these are added in this order: ports (segment), IP addresses (packet) and MAC addresses (frame).',
				`Layer ${p.layer}, ${enLayers[p.layer]}, is the one that ${p.layer === 4 ? 'adds the ports and forms the segment' : p.layer === 3 ? 'adds the IP addresses and forms the packet' : 'adds the MAC addresses and forms the frame'}.`,
				'In TCP/IP, the application layer groups OSI layers 5, 6 and 7; transport is layer 4; Internet is layer 3; and the link layer groups layers 1 and 2.'
			]
		},
		mlt3: {
			title: 'MLT-3 signal',
			summary: 'Given a bit sequence, give the voltage level for each bit.',
			statement: (p) => [
				`The sequence ${p.bits} is transmitted with MLT-3 coding, using the levels +5 V, 0 V and −5 V. The signal starts at 0 V and the first change goes up to +5 V.`,
				'Give the level transmitted for each bit, in order.'
			],
			labels: { bit: (bit) => `Bit ${bit}` },
			option: (value) => volts[value],
			explain: () => [
				'A 1 changes level; a 0 keeps the previous level.',
				'The changes always follow the same cycle: 0 V, +5 V, 0 V, −5 V, and round again.',
				'Since the signal starts at 0 V, any leading zeros stay at 0 V and the first 1 goes up to +5 V.'
			]
		},
		fourb5b: {
			title: '4B/5B with start of frame',
			summary: 'Encode a string in 4B/5B preceded by the JK delimiter.',
			statement: (p) => [
				`The string ${p.data} is to be sent encoded in 4B/5B and preceded by the JK start-of-frame delimiter.`,
				'Type the complete sequence that is transmitted. The table is below.'
			],
			labels: { sent: () => 'Transmitted sequence' },
			explain: () => [
				'The start-of-frame delimiter goes first: J = 11000 and K = 10001.',
				'Then each group of 4 data bits is replaced by its 5-bit code from the table.'
			]
		},
		switch: {
			title: 'What the switch does',
			summary: 'Given a CAM table, decide which ports a frame leaves through.',
			statement: (p) => [
				'A switch has four devices connected: PC A on port 1, PC B on port 2, PC C on port 3 and PC D on port 4.',
				p.known.length === 0
					? 'Its CAM table is empty.'
					: `Its CAM table already holds the ${p.known.length === 1 ? 'MAC of' : 'MACs of'} ${p.known.map((name: string) => `PC ${name}`).join(', ')}.`,
				p.destination
					? `PC ${p.source} sends a frame to PC ${p.destination}.`
					: `PC ${p.source} sends a frame to the broadcast address, FF:FF:FF:FF:FF:FF.`
			],
			labels: {
				ports: () => 'Which ports does the frame leave through? Tick all that apply.',
				learns: () => 'Does the switch write a new MAC in its table when it receives this frame?'
			},
			option: (value) => ({ yes: 'Yes', no: 'No' })[value] ?? `Port ${value}`,
			explain: (p) => [
				p.learned
					? `The source MAC, PC ${p.source}'s, was not in the table: the switch writes it down next to port ${p.sourcePort}.`
					: `The source MAC, PC ${p.source}'s, was already in the table: nothing new is written.`,
				p.reason === 'known'
					? `PC ${p.destination}'s MAC is in the table, so the frame leaves through its port only: port ${p.outPorts[0]}.`
					: p.reason === 'broadcast'
						? `The destination is the broadcast address: the frame leaves through every port except the incoming one (${p.outPorts.join(', ')}).`
						: `PC ${p.destination}'s MAC is not in the table, so the switch floods: the frame leaves through every port except the incoming one (${p.outPorts.join(', ')}).`
			]
		},
		frame: {
			title: 'Addresses in a frame',
			summary: 'Which MAC and IP addresses a frame carries at each point of the path.',
			statement: (p) => [
				'PC A and PC C are in network 192.168.1.0/24. PC B is in network 192.168.2.0/24. A router joins the two networks: its Fa0/0 interface is in the first and its Fa0/1 interface in the second.',
				`PC A sends a packet to ${p.destination === 'pcB' ? 'PC B' : 'PC C'}. The ARP tables are already complete.`,
				p.point === 'leaving'
					? 'Look at the frame at the moment it leaves PC A.'
					: `Look at the frame at the moment it reaches ${p.destination === 'pcB' ? 'PC B' : 'PC C'}.`
			],
			labels: {
				destinationMac: () => 'Destination MAC',
				sourceMac: () => 'Source MAC',
				destinationIp: () => 'Destination IP'
			},
			option: (value) =>
				({
					pcA: "PC A's",
					pcB: "PC B's",
					pcC: "PC C's",
					fa00: "The router's Fa0/0 interface",
					fa01: "The router's Fa0/1 interface",
					broadcast: 'The broadcast address'
				})[value],
			explain: (p) =>
				p.viaRouter
					? [
							"PC B is in another network, so PC A sends the frame to its gateway: the router's Fa0/0 interface.",
							"The router builds a new frame for the second network: the source MAC is that of its Fa0/1 interface and the destination MAC is PC B's.",
							"MAC addresses change at every hop, but IP addresses do not: the destination IP is PC B's for the whole trip."
						]
					: [
							'PC C is in the same network as PC A, so delivery is direct and the router is not involved.',
							"The frame goes from PC A's MAC to PC C's MAC, and the destination IP is PC C's, both when leaving and when arriving."
						]
		},
		subnet: {
			title: 'Facts about a network',
			summary: 'Network address, broadcast, first address and number of devices.',
			statement: (p) => [`A device has the address ${p.ip}/${p.prefix}.`, 'Work out the facts about its network.'],
			labels: {
				network: () => 'Network address',
				broadcast: () => 'Broadcast address',
				first: () => 'First usable address (the usual gateway)',
				hosts: () => 'Number of possible devices'
			},
			explain: (p) => [
				`The prefix /${p.prefix} is the same as the mask ${p.mask}: ${p.prefix} network bits and ${p.hostBits} host bits.`,
				`With all host bits set to 0 you get the network address: ${p.network}.`,
				`With all host bits set to 1, the broadcast address: ${p.broadcast}.`,
				`The first usable address is the one after the network address: ${p.first}.`,
				`Possible devices: 2 to the power of ${p.hostBits}, minus 2, which is ${p.hosts}.`
			]
		},
		split: {
			title: 'Splitting into subnets',
			summary: "Split a network into equal parts and find a device's subnet.",
			statement: (p) => [
				`The network ${p.parent} is split into ${p.count} equal subnets.`,
				`Answer for the subnet that the device ${p.host} belongs to.`
			],
			labels: {
				prefix: () => 'Prefix of the subnets (the number after the slash)',
				network: () => 'Subnet address',
				broadcast: () => "Subnet's broadcast address",
				hosts: () => 'Possible devices in each subnet'
			},
			explain: (p) => [
				`${p.count} subnets need ${p.borrowed} borrowed ${p.borrowed === 1 ? 'bit' : 'bits'}, because 2 to the power of ${p.borrowed} is ${p.count}. The prefix goes from /24 to /${p.prefix}.`,
				`Each subnet has ${p.size} addresses, so they start at the multiples of ${p.size}: 0, ${p.size}${p.size * 2 < 256 ? `, ${p.size * 2}` : ''}…`,
				`${p.host} falls in the block that starts at ${p.network} and ends at ${p.broadcast}.`,
				`Devices per subnet: ${p.size} minus 2, which is ${p.hosts}.`
			]
		},
		sameNetwork: {
			title: 'Direct delivery or gateway?',
			summary: 'Decide whether a destination is in the same subnet as the source.',
			statement: (p) => [
				`PC A has the address ${p.a}/${p.prefix}.`,
				'Say how it sends a packet to each of these destinations.'
			],
			labels: { to: (address) => `Destination ${address}` },
			option: (value) =>
				({
					direct: "Directly: it uses ARP to ask for the destination's MAC",
					gateway: "Through its gateway: it uses ARP to ask for the router's MAC"
				})[value],
			explain: (p) => [
				`PC A's subnet goes from ${p.network} (network) to ${p.broadcast} (broadcast).`,
				`${p.b} ${p.bInside ? 'is inside that range: direct delivery.' : 'is outside that range: it goes through the gateway.'}`,
				`${p.c} ${p.cInside ? 'is inside that range: direct delivery.' : 'is outside that range: it goes through the gateway.'}`
			]
		},
		dhcp: {
			title: 'DHCP messages',
			summary: 'Who sends each message of the DORA process and which comes next.',
			statement: (p) => [`In the DHCP process, look at the ${dhcpNames[p.message]} message.`],
			labels: {
				sender: () => 'Who sends it?',
				next: () => 'Which message comes right after it?'
			},
			option: (value) =>
				({
					client: 'The device asking for an address',
					server: 'The DHCP server',
					none: 'None: it is the last one',
					...dhcpNames
				})[value],
			explain: () => [
				'The order is Discover, Offer, Request and ACK. Their initials spell DORA.',
				'Discover and Request are sent by the device asking for an address; Offer and ACK, by the DHCP server.'
			]
		},
		route: {
			title: 'Choosing the route',
			summary: 'Apply longest prefix match on a routing table.',
			statement: (p) => [
				`A router receives a packet with destination ${p.destination}. Its routing table is shown below.`
			],
			labels: { out: () => 'Where does it forward the packet?' },
			option: (value) =>
				value === 'drop'
					? 'Nowhere: it discards it and answers with ICMP Destination Unreachable'
					: `Through ${value}`,
			explain: (p) =>
				p.best === null
					? [
							'No network in the table contains the destination, and there is no default route (0.0.0.0/0).',
							'The router cannot deliver it: it discards it and answers the source with ICMP Destination Unreachable.'
						]
					: [
							`Routes whose network contains the destination: ${p.matching.join(', ')}.`,
							p.bestPrefix === 0
								? `Only the default route matches, so that one is used: it leaves through ${p.out}.`
								: `The one with the longest prefix wins, ${p.best}, because it is the most specific: it leaves through ${p.out}.`
						]
		},
		ttl: {
			title: 'TTL and ICMP messages',
			summary: 'Work out whether a packet arrives and which ICMP message comes back.',
			statement: (p) => [
				`PC A pings a server that is behind ${p.routers} routers. The packet leaves with TTL = ${p.ttl}. No router has routing problems.`
			],
			labels: {
				fate: () => 'What happens to the packet?',
				icmp: () => 'Which ICMP message does PC A receive?'
			},
			option: (value) =>
				value === 'arrives'
					? 'It reaches the server'
					: value.startsWith('router')
						? `Router ${routerNumber(value)} discards it`
						: icmp[value],
			explain: (p) => [
				'Every router subtracts 1 from the TTL before forwarding the packet. If the result is 0, it discards it.',
				p.diedAt === null
					? `After all ${p.routers} routers the TTL is ${p.finalTtl}, greater than 0: the packet arrives and the server answers with Echo Reply.`
					: `At router ${p.diedAt} the TTL reaches 0: that router discards the packet and sends PC A a Time Exceeded.`
			]
		},
		nat: {
			title: 'Addresses with NAT',
			summary: 'Which IP addresses a packet carries before and after passing the router.',
			statement: (p) => [
				`A laptop with the address ${p.inside} asks the server ${p.server} for a page. It reaches the Internet through a NAT router whose private address is ${p.gateway} and whose public address is ${p.outside}.`,
				[
					'Look at the request packet when it leaves the laptop, still inside the home network.',
					'Look at the request packet once it has passed the router and is travelling across the Internet.',
					"Look at the server's reply packet while it travels across the Internet.",
					'Look at the reply packet once the router has passed it into the home network.'
				][p.point]
			],
			labels: { source: () => 'Source IP', destination: () => 'Destination IP' },
			explain: () => [
				'On the way out to the Internet, the router replaces the private source IP with its public IP.',
				"The server only sees the router's public IP, so it answers that.",
				"On the way back, the router replaces the public destination IP with the laptop's private IP.",
				"The router's private address (its home side) does not appear in these packets: it only serves as the gateway."
			]
		},
		transport: {
			title: 'TCP or UDP?',
			summary: 'Choose the right transport protocol for each service.',
			statement: () => ['Say which transport protocol suits each case best.'],
			labels: {
				case: (name) =>
					({
						web: 'Loading a web page',
						email: 'Sending an email',
						download: 'Downloading a PDF file',
						videoCall: 'A video call',
						game: 'A fast online action game',
						voice: 'A voice call over the Internet'
					})[name as string]!
			},
			option: (value) => ({ tcp: 'TCP', udp: 'UDP' })[value],
			explain: () => [
				'TCP puts reliability first: it acknowledges receipt, resends what is lost and keeps the order. It suits cases where everything must arrive right, like a web page, an email or a file.',
				'UDP puts speed first: it sets up no connection and does not check delivery. It suits real time, where losing an instant is better than waiting, like a video call, a voice call or a game.'
			]
		},
		handshake: {
			title: 'Three-way handshake',
			summary: 'Work out the acknowledgment numbers of a TCP connection.',
			statement: (p) => [
				`A client opens a TCP connection to a server. The client's initial sequence number is ${p.clientIsn} and the server's is ${p.serverIsn}.`
			],
			labels: {
				flags: () => 'Which flags does the second segment of the handshake carry, the one the server sends?',
				synAck: () => 'Which acknowledgment number does that second segment carry?',
				ack: () => 'Which acknowledgment number does the third segment carry, the one the client sends?',
				dataAck: (length) =>
					`Then the client sends ${length} bytes of data. Which number does the server acknowledge them with?`
			},
			option: (value) => ({ syn: 'SYN', synAck: 'SYN and ACK', ack: 'ACK only', fin: 'FIN' })[value],
			explain: (p) => [
				'The handshake is three segments: SYN (client), SYN + ACK (server) and ACK (client).',
				`Each side acknowledges the other's initial sequence number plus 1: the server acknowledges ${p.clientIsn} + 1 = ${p.clientIsn + 1}, and the client acknowledges ${p.serverIsn} + 1 = ${p.serverIsn + 1}.`,
				`The data starts at sequence number ${p.firstData}. On receiving ${p.length} bytes, the server acknowledges the next one it expects: ${p.firstData} + ${p.length} = ${p.firstData + p.length}.`
			]
		},
		socket: {
			title: 'Ports and sockets',
			summary: 'Identify which service gets a segment and where the reply goes.',
			statement: (p) => [
				`The server ${p.server} offers three services: HTTP on port 80, HTTPS on 443 and SSH on 22.`,
				`A segment arrives from the socket ${p.client}:${p.clientPort} with destination port ${p.servicePort}.`
			],
			labels: {
				service: () => 'Which service receives the segment?',
				replyPort: () => 'Which destination port is the reply sent to?',
				replySource: () => "What is the reply's source socket?"
			},
			option: (value) => ({ http: 'HTTP', https: 'HTTPS', ssh: 'SSH' })[value],
			explain: (p) => [
				`The destination port, ${p.servicePort}, identifies the service inside the server.`,
				`The reply goes back the way it came: its destination is the client's socket, ${p.client}:${p.clientPort}.`,
				`Its source is the socket of the service that answers: ${p.server}:${p.servicePort}.`
			]
		},
		http: {
			title: 'HTTP methods and status codes',
			summary: 'Match each situation with its status code and each action with its method.',
			statement: () => ['Answer these two questions about HTTP.'],
			labels: {
				status: (code) =>
					`Which status code does the server answer if ${
						{
							'200': 'the request was processed correctly',
							'201': 'a new resource was created correctly',
							'204': 'the request succeeded but there is no content to return',
							'301': 'the resource has moved permanently to another address',
							'400': 'the request is malformed',
							'401': 'the resource requires authentication and the client did not send it',
							'403': 'the client is authenticated but has no permission for that resource',
							'404': 'the requested resource does not exist',
							'405': 'the resource exists but does not accept the method used',
							'500': 'an unexpected internal error happens on the server',
							'503': 'the service is temporarily unavailable'
						}[code as string]
					}?`,
				method: (method) =>
					`Which method is used to ${
						{
							GET: 'request a resource without modifying it',
							POST: 'send data that creates a new resource',
							PUT: 'completely replace an existing resource',
							DELETE: 'delete a resource',
							HEAD: 'ask only for the response headers, without the body',
							OPTIONS: 'ask which methods a resource accepts'
						}[method as string]
					}?`
			},
			explain: () => [
				'The first digit of the code gives the family: 2xx success, 3xx redirection, 4xx client error and 5xx server error.',
				'For methods: GET reads, POST creates, PUT replaces and DELETE deletes. HEAD asks only for the headers and OPTIONS asks what is accepted.'
			]
		},
		firewall: {
			title: 'Firewall rules',
			summary: 'Decide whether a packet passes and which rule in the list determines it.',
			statement: (p) => [
				'A firewall applies the list of rules shown below, from top to bottom. Whatever no rule permits is denied.',
				`A ${p.packet.protocol.toUpperCase()} packet arrives from ${p.packet.source} with destination port ${p.packet.port}.`
			],
			labels: {
				result: () => 'What does the firewall do with the packet?',
				rule: () => 'Which rule decides it?'
			},
			option: (value) =>
				({ permit: 'It permits it', deny: 'It blocks it', default: 'None: the default deny applies' })[value] ??
				`Rule ${value}`,
			explain: (p) => [
				'The firewall reads the rules in order and stops at the first one that matches on source, protocol and port.',
				p.decidedBy === null
					? 'No rule matches this packet, so the default deny applies: it is blocked.'
					: `The first one that matches is rule ${p.decidedBy + 1}, which ${p.allowed ? 'permits' : 'denies'}: the packet ${p.allowed ? 'passes' : 'is blocked'}.`
			]
		},
		cloudModel: {
			title: 'IaaS, PaaS or SaaS',
			summary: 'Classify services and needs by service model.',
			statement: () => ['Say which cloud service model each case corresponds to.'],
			labels: {
				case: (name) =>
					({
						ec2: 'Amazon EC2: virtual machines where you manage the operating system',
						vpc: 'Amazon VPC: you design the network, the subnets and the route tables',
						servers: 'You want to configure the servers yourself',
						beanstalk: 'Elastic Beanstalk: you deploy your application without managing servers',
						rds: 'Amazon RDS: a database managed by the provider',
						deploy: 'You only want to deploy your code',
						gmail: 'Gmail',
						zoom: 'Zoom',
						useApp: 'You only want to use a ready-made application'
					})[name as string]!
			},
			option: (value) => ({ iaas: 'IaaS', paas: 'PaaS', saas: 'SaaS' })[value],
			explain: () => [
				'IaaS: the provider gives the infrastructure (network, servers, storage) and you configure it. More control and more responsibility.',
				'PaaS: the provider manages the infrastructure and the runtime environment; you deploy your code.',
				'SaaS: the provider offers the complete application and you just use it.'
			]
		},
		vpcCidr: {
			title: 'Addresses in a VPC',
			summary: 'Work out the size of a VPC and which subnets fit inside it.',
			statement: (p) => [`A VPC is created with the address block ${p.vpc}.`],
			labels: {
				size: () => 'How many IP addresses does the VPC have?',
				fits: () => 'Which of these blocks can be subnets of the VPC? Tick all that apply.'
			},
			explain: (p) => [
				`A /${p.prefix} prefix leaves ${p.hostBits} bits free: 2 to the power of ${p.hostBits} is ${p.size} addresses.`,
				"A subnet has to sit entirely inside the VPC's block: its addresses must start the same way as the VPC's and its prefix cannot be shorter.",
				`These fit: ${p.fits.join(', ')}.`
			]
		},
		vpcAccess: {
			title: 'Public and private subnets',
			summary: 'Deduce what traffic gets through a VPC from its configuration.',
			statement: (p) => [
				'A VPC has a web subnet, with a web server, and a data subnet, with a database. It is configured like this:',
				`The VPC ${p.config.igw ? 'has' : 'does not have'} an Internet Gateway.`,
				`The web subnet ${p.config.webRouteToIgw ? 'has' : 'does not have'} a route to the Internet Gateway.`,
				`The web subnet's ACL ${p.config.naclWebHttps ? 'allows' : 'blocks'} inbound HTTPS, and the web server's Security Group ${p.config.sgWebHttps ? 'allows' : 'blocks'} it.`,
				`There is ${p.config.nat ? 'a' : 'no'} NAT Gateway in the web subnet, and the data subnet ${p.config.dataRouteToNat ? 'has' : 'does not have'} a route to the NAT Gateway.`
			],
			labels: {
				webType: () => 'What kind of subnet is the web subnet?',
				web: () => "Can an Internet user open the web server's page over HTTPS?",
				data: () => 'Can the database go out to the Internet to download updates?'
			},
			option: (value) => ({ public: 'Public', private: 'Private', yes: 'Yes', no: 'No' })[value],
			explain: (p) => {
				const reasons: Record<string, string> = {
					noIgw: 'the VPC has no Internet Gateway',
					noRoute: 'the subnet lacks the route it needs',
					nacl: "the subnet's ACL blocks it",
					securityGroup: "the server's Security Group blocks it",
					noNat: 'there is no NAT Gateway',
					natNeedsPublic: 'the NAT Gateway is in a subnet with no way out to the Internet'
				};
				return [
					`A subnet is public when it has a route to an Internet Gateway that exists. Here the web subnet is ${p.webPublic ? 'public' : 'private'}.`,
					p.webBlocker === null
						? 'HTTPS traffic gets past every step: Internet Gateway, route, subnet ACL and Security Group.'
						: `HTTPS traffic does not reach the web server because ${reasons[p.webBlocker]}.`,
					p.dataBlocker === null
						? 'The database can go out: its subnet has a route to the NAT Gateway, which goes out through the Internet Gateway.'
						: `The database cannot go out because ${reasons[p.dataBlocker]}.`
				];
			}
		},
		availability: {
			title: 'Availability zones',
			summary: 'Work out what happens to a service when a zone fails.',
			statement: (p) => [
				`A service has ${p.perZone[0]} ${p.perZone[0] === 1 ? 'instance' : 'instances'} in zone a, ${p.perZone[1]} in zone b and ${p.perZone[2]} in zone c. Each instance handles 200 requests per second.`,
				`Zone ${p.failed} fails while ${p.load} requests per second are arriving. There is no auto scaling.`
			],
			labels: {
				running: () => 'How many instances are left running?',
				state: () => 'What state is the service left in?'
			},
			option: (value) =>
				({
					ok: 'It works normally',
					overloaded: 'It works, but overloaded: it cannot handle the whole load',
					down: 'Down: no instance is left'
				})[value],
			explain: (p) => [
				`The instances in zone ${p.failed} are lost. ${p.running} ${p.running === 1 ? 'is' : 'are'} left running.`,
				p.running === 0
					? 'With no instance at all, the service goes down. They were all in the zone that failed: it was a single point of failure.'
					: `Their capacity is ${p.running} × 200 = ${p.capacity} requests per second, ${p.capacity >= p.load ? `enough for the ${p.load} arriving` : `less than the ${p.load} arriving`}.`
			]
		}
	}
};

export const messages = { es, en };
