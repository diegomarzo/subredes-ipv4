/** Catálogo de herramientas de la suite. Los textos de cada una están en `i18n` bajo `tools[id]`. */
export interface Tool {
	id: 'subnets';
	path: '/subredes-ipv4';
}

export const tools: Tool[] = [{ id: 'subnets', path: '/subredes-ipv4' }];
