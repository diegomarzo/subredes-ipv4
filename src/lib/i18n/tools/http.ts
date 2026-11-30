import type { Status } from '$lib/http';

const es = {
	method: 'Método',
	resource: 'Recurso',
	resources: {
		'/index.html': 'página pública',
		'/notas': 'requiere iniciar sesión',
		'/admin': 'solo para administradores',
		'/antigua.html': 'se ha movido a otra dirección',
		'/no-existe': 'no existe en el servidor'
	} as Record<string, string>,
	authorized: 'Enviar la cabecera Authorization (sesión de alumno)',
	malformed: 'Enviar un cuerpo mal formado',
	maintenance: 'El servidor está en mantenimiento',
	secure: 'Usar HTTPS',
	methods: {
		GET: 'Solicita un recurso sin modificarlo.',
		POST: 'Envía datos para crear o procesar un recurso.',
		PUT: 'Envía datos para crear o sustituir por completo un recurso.',
		DELETE: 'Pide eliminar un recurso.',
		HEAD: 'Pide solo las cabeceras de la respuesta, sin el cuerpo.',
		OPTIONS: 'Pregunta qué métodos admite un recurso.'
	},
	request: 'Petición del cliente',
	response: 'Respuesta del servidor',
	sections: {
		startLine: 'Línea de inicio',
		headers: 'Cabeceras',
		blank: 'Línea en blanco',
		blankText: '(línea vacía que separa las cabeceras del cuerpo)',
		body: 'Cuerpo',
		noBody: '(vacío)'
	},
	families: {
		2: 'Éxito',
		3: 'Redirección',
		4: 'Error del cliente',
		5: 'Error del servidor'
	} as Record<number, string>,
	why: {
		200: 'La solicitud se ha procesado correctamente.',
		201: 'El recurso se ha creado correctamente. La cabecera Location indica dónde está.',
		204: 'La solicitud ha tenido éxito, pero no hay contenido que devolver.',
		301: 'El recurso se ha movido de forma permanente. La cabecera Location indica la dirección nueva.',
		400: 'La solicitud es incorrecta: el cuerpo enviado está mal formado.',
		401: 'Este recurso requiere autenticación y la petición no lleva la cabecera Authorization.',
		403: 'El servidor sabe quién eres, pero no tienes permiso para este recurso.',
		404: 'El recurso solicitado no existe.',
		405: 'El recurso existe, pero no admite ese método. La cabecera Allow indica cuáles admite.',
		503: 'El servicio no está disponible temporalmente. La cabecera Retry-After sugiere cuándo reintentar.'
	} satisfies Record<Status, string>,
	wire: {
		heading: 'Lo que vería alguien que espía la red',
		port: (port: number) => `Puerto de destino: ${port}`,
		plain: 'Con HTTP todo viaja en texto claro: se puede leer la petición entera, incluida la cabecera Authorization.',
		encrypted: 'Con HTTPS la comunicación va cifrada: se ve que hay tráfico hacia el servidor, pero no su contenido.'
	},
	eli10: {
		http: 'Es como pedir en un restaurante. Tú haces el pedido (la petición) y el camarero te contesta (la respuesta). Siempre empiezas tú; el camarero no viene a ofrecerte nada por su cuenta.',
		method: 'El método es el verbo de tu pedido: «tráeme» (GET), «apunta esto nuevo» (POST), «cambia esto por esto otro» (PUT) o «retira esto» (DELETE).',
		sections:
			'Un pedido tiene partes: lo que pides, unas notas («sin cebolla», «soy de la mesa 4») y a veces un papel con más detalles. En HTTP son la línea de inicio, las cabeceras y el cuerpo.',
		status: 'El camarero contesta con un número. Si empieza por 2, aquí lo tienes. Por 3, eso ahora está en otro sitio. Por 4, has pedido algo mal. Por 5, la cocina tiene un problema.',
		https: 'Mandar una contraseña con HTTP es como escribirla en una postal: la lee quien la tenga en la mano. Con HTTPS va dentro de un sobre cerrado que solo abre quien debe.'
	}
};

const en: typeof es = {
	method: 'Method',
	resource: 'Resource',
	resources: {
		'/index.html': 'public page',
		'/notas': 'requires signing in',
		'/admin': 'administrators only',
		'/antigua.html': 'has moved to another address',
		'/no-existe': 'does not exist on the server'
	},
	authorized: 'Send the Authorization header (student session)',
	malformed: 'Send a malformed body',
	maintenance: 'The server is under maintenance',
	secure: 'Use HTTPS',
	methods: {
		GET: 'Requests a resource without modifying it.',
		POST: 'Sends data to create or process a resource.',
		PUT: 'Sends data to create or completely replace a resource.',
		DELETE: 'Asks to delete a resource.',
		HEAD: 'Asks only for the response headers, without the body.',
		OPTIONS: 'Asks which methods a resource accepts.'
	},
	request: "Client's request",
	response: "Server's response",
	sections: {
		startLine: 'Start line',
		headers: 'Headers',
		blank: 'Blank line',
		blankText: '(empty line separating the headers from the body)',
		body: 'Body',
		noBody: '(empty)'
	},
	families: {
		2: 'Success',
		3: 'Redirection',
		4: 'Client error',
		5: 'Server error'
	},
	why: {
		200: 'The request was processed correctly.',
		201: 'The resource was created correctly. The Location header says where it is.',
		204: 'The request succeeded, but there is no content to return.',
		301: 'The resource has moved permanently. The Location header gives the new address.',
		400: 'The request is incorrect: the body sent is malformed.',
		401: 'This resource requires authentication and the request has no Authorization header.',
		403: 'The server knows who you are, but you have no permission for this resource.',
		404: 'The requested resource does not exist.',
		405: 'The resource exists, but does not accept that method. The Allow header says which ones it accepts.',
		503: 'The service is temporarily unavailable. The Retry-After header suggests when to retry.'
	},
	wire: {
		heading: 'What someone spying on the network would see',
		port: (port) => `Destination port: ${port}`,
		plain: 'With HTTP everything travels in clear text: the whole request can be read, including the Authorization header.',
		encrypted: 'With HTTPS the communication is encrypted: you can see there is traffic to the server, but not its content.'
	},
	eli10: {
		http: 'It is like ordering in a restaurant. You place the order (the request) and the waiter answers (the response). You always start; the waiter does not come over to offer things on his own.',
		method: 'The method is the verb of your order: "bring me" (GET), "write down this new thing" (POST), "swap this for that" (PUT) or "take this away" (DELETE).',
		sections:
			'An order has parts: what you ask for, some notes ("no onion", "I am at table 4") and sometimes a slip with more details. In HTTP those are the start line, the headers and the body.',
		status: 'The waiter answers with a number. If it starts with 2, here you go. With 3, that is somewhere else now. With 4, you ordered something wrong. With 5, the kitchen has a problem.',
		https: 'Sending a password over HTTP is like writing it on a postcard: whoever holds it can read it. With HTTPS it goes inside a sealed envelope that only the right person opens.'
	}
};

export const messages = { es, en };
