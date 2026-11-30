/** Un servidor web de juguete que responde con los códigos de estado de la UD4, parte 2. */

export const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS'] as const;
export type Method = (typeof METHODS)[number];

export interface Resource {
	path: string;
	/** Métodos que admite; null si el recurso no existe. */
	allow: Method[] | null;
	needsAuth: boolean;
	/** Solo accesible para administradores, aunque el usuario haya iniciado sesión. */
	adminOnly: boolean;
	movedTo?: string;
}

export const RESOURCES: Resource[] = [
	{ path: '/index.html', allow: ['GET', 'HEAD', 'OPTIONS'], needsAuth: false, adminOnly: false },
	{
		path: '/notas',
		allow: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS'],
		needsAuth: true,
		adminOnly: false
	},
	{ path: '/admin', allow: ['GET', 'HEAD', 'OPTIONS'], needsAuth: true, adminOnly: true },
	{
		path: '/antigua.html',
		allow: ['GET', 'HEAD', 'OPTIONS'],
		needsAuth: false,
		adminOnly: false,
		movedTo: '/index.html'
	},
	{ path: '/no-existe', allow: null, needsAuth: false, adminOnly: false }
];

export interface Request {
	method: Method;
	path: string;
	/** El usuario envía la cabecera Authorization de una sesión de alumno. */
	authorized: boolean;
	/** El cuerpo enviado está mal formado (solo importa en POST y PUT). */
	malformed: boolean;
	/** El servidor está en mantenimiento. */
	maintenance: boolean;
}

export type Status = 200 | 201 | 204 | 301 | 400 | 401 | 403 | 404 | 405 | 503;

export const REASONS: Record<Status, string> = {
	200: 'OK',
	201: 'Created',
	204: 'No Content',
	301: 'Moved Permanently',
	400: 'Bad Request',
	401: 'Unauthorized',
	403: 'Forbidden',
	404: 'Not Found',
	405: 'Method Not Allowed',
	503: 'Service Unavailable'
};

export interface Response {
	status: Status;
	headers: Record<string, string>;
	hasBody: boolean;
}

export const hasRequestBody = (method: Method) => method === 'POST' || method === 'PUT';

export function respond(request: Request): Response {
	const reply = (status: Status, headers: Record<string, string> = {}, hasBody = false): Response => ({
		status,
		headers,
		hasBody
	});
	if (request.maintenance) return reply(503, { 'Retry-After': '120' });
	const resource = RESOURCES.find((item) => item.path === request.path);
	if (!resource || resource.allow === null) return reply(404, {}, true);
	if (!resource.allow.includes(request.method)) return reply(405, { Allow: resource.allow.join(', ') });
	if (request.method === 'OPTIONS') return reply(204, { Allow: resource.allow.join(', ') });
	if (resource.movedTo) return reply(301, { Location: resource.movedTo });
	if (resource.needsAuth && !request.authorized) return reply(401, { 'WWW-Authenticate': 'Bearer' });
	if (resource.adminOnly) return reply(403, {}, true);
	if (hasRequestBody(request.method) && request.malformed) return reply(400, {}, true);
	switch (request.method) {
		case 'POST':
			return reply(201, { Location: `${resource.path}/42`, 'Content-Type': 'application/json' }, true);
		case 'DELETE':
			return reply(204);
		case 'HEAD':
			return reply(200, { 'Content-Type': 'text/html', 'Content-Length': '1024' });
		default:
			return reply(200, { 'Content-Type': resource.path.endsWith('.html') ? 'text/html' : 'application/json' }, true);
	}
}
