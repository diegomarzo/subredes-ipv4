/** Catálogo de herramientas de la suite. Añade aquí cada herramienta nueva. */
export interface Tool {
	path: '/subredes-ipv4';
	title: string;
	summary: string;
	unit: string;
}

export const tools: Tool[] = [
	{
		path: '/subredes-ipv4',
		title: 'Subredes IPv4',
		summary:
			'Mueve la máscara bit a bit y observa cómo cambian la dirección de red, el broadcast, la puerta de enlace y las subredes.',
		unit: 'Unidad 3: nivel de red'
	}
];
