/**
 * Catálogo de herramientas de la suite.
 * Los títulos y resúmenes están en `i18n` bajo `tools[id]`; los textos propios de cada
 * herramienta, en `i18n/tools/<id>.ts`.
 */
export type ToolId =
	| 'encapsulation'
	| 'lineCoding'
	| 'switchCam'
	| 'packetJourney'
	| 'subnets'
	| 'dhcp'
	| 'routing'
	| 'ttl'
	| 'nat';

/** Dónde se explica en clase: unidad, parte de la presentación y diapositivas. */
export interface Source {
	unit: 1 | 2 | 3;
	part: 1 | 2;
	slides: string;
}

export interface Tool {
	id: ToolId;
	path:
		| '/encapsulacion'
		| '/codificacion-de-linea'
		| '/switch-cam'
		| '/viaje-de-un-paquete'
		| '/subredes-ipv4'
		| '/dhcp'
		| '/tabla-de-rutas'
		| '/ttl-ping-traceroute'
		| '/nat';
	/** La primera fuente decide en qué unidad aparece en la portada. */
	sources: [Source, ...Source[]];
}

export const tools: Tool[] = [
	{ id: 'encapsulation', path: '/encapsulacion', sources: [{ unit: 1, part: 2, slides: '5-6' }] },
	{
		id: 'lineCoding',
		path: '/codificacion-de-linea',
		sources: [{ unit: 2, part: 1, slides: '9-15' }]
	},
	{ id: 'switchCam', path: '/switch-cam', sources: [{ unit: 2, part: 2, slides: '6-7' }] },
	{
		id: 'packetJourney',
		path: '/viaje-de-un-paquete',
		sources: [
			{ unit: 2, part: 2, slides: '12-16' },
			{ unit: 3, part: 2, slides: '13-15' }
		]
	},
	{ id: 'subnets', path: '/subredes-ipv4', sources: [{ unit: 3, part: 1, slides: '6-16' }] },
	{ id: 'dhcp', path: '/dhcp', sources: [{ unit: 3, part: 1, slides: '11' }] },
	{ id: 'routing', path: '/tabla-de-rutas', sources: [{ unit: 3, part: 2, slides: '7-9' }] },
	{ id: 'ttl', path: '/ttl-ping-traceroute', sources: [{ unit: 3, part: 2, slides: '9-12' }] },
	{ id: 'nat', path: '/nat', sources: [{ unit: 3, part: 2, slides: '11' }] }
];

export function toolById(id: ToolId): Tool {
	return tools.find((tool) => tool.id === id)!;
}
