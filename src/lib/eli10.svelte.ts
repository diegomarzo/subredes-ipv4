import { SvelteSet } from 'svelte/reactivity';

/** Etiquetas ELI10 presentes en la página actual y cuáles están abiertas. */
const known = new SvelteSet<string>();
const open = new SvelteSet<string>();

export const eli10 = {
	isOpen: (topic: string) => open.has(topic),
	toggle(topic: string) {
		if (!open.delete(topic)) open.add(topic);
	},
	/** Cada etiqueta se da de alta al aparecer, para que «mostrar todas» sepa cuáles hay. */
	register(topic: string) {
		known.add(topic);
	},
	get allOpen() {
		if (known.size === 0) return false;
		for (const topic of known) if (!open.has(topic)) return false;
		return true;
	},
	setAll(show: boolean) {
		open.clear();
		if (show) for (const topic of known) open.add(topic);
	},
	/** Al cambiar de herramienta se empieza con todo cerrado. */
	reset() {
		known.clear();
		open.clear();
	}
};
