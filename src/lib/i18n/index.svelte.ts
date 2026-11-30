import { en } from './en';
import { es } from './es';

export type Locale = 'es' | 'en';
export type { Messages } from './es';

const dictionaries = { es, en };
const STORAGE_KEY = 'idioma';

function isLocale(value: string | null): value is Locale {
	return value === 'es' || value === 'en';
}

let locale = $state<Locale>('es');

export const i18n = {
	get locale() {
		return locale;
	},
	/** Textos del idioma activo. */
	get t() {
		return dictionaries[locale];
	},
	set(next: Locale) {
		locale = next;
		document.documentElement.lang = next;
		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Sin almacenamiento (modo privado): el idioma vale solo para esta visita.
		}
	},
	/** Orden de preferencia: `?lang=` en la URL, idioma guardado y, si no hay ninguno, español. */
	init() {
		const fromUrl = new URLSearchParams(location.search).get('lang');
		if (isLocale(fromUrl)) return this.set(fromUrl);
		let stored: string | null = null;
		try {
			stored = localStorage.getItem(STORAGE_KEY);
		} catch {
			// Se ignora: se queda en español.
		}
		if (isLocale(stored)) locale = stored;
		document.documentElement.lang = locale;
	}
};
