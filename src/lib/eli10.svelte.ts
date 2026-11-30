import { SvelteSet } from 'svelte/reactivity';
import { es } from './i18n/es';

export type Eli10Topic = keyof typeof es.eli10.topics;

const ALL = Object.keys(es.eli10.topics) as Eli10Topic[];
const open = new SvelteSet<Eli10Topic>();

/** Qué explicaciones «como si tuvieras 10 años» están abiertas. */
export const eli10 = {
	isOpen: (topic: Eli10Topic) => open.has(topic),
	toggle(topic: Eli10Topic) {
		if (!open.delete(topic)) open.add(topic);
	},
	get allOpen() {
		return open.size === ALL.length;
	},
	setAll(show: boolean) {
		open.clear();
		if (show) for (const topic of ALL) open.add(topic);
	}
};
