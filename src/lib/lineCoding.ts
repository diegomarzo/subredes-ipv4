/**
 * Codificación de línea tal como se explica en la UD2, parte 1.
 * Las señales se describen con dos muestras por bit (primera y segunda mitad del periodo)
 * y tres niveles posibles: +1 (+5 V), 0 (0 V) y −1 (−5 V).
 */

export type Level = -1 | 0 | 1;

/** Extrae los bits de un texto, ignorando espacios. Devuelve null si hay otro carácter. */
export function parseBits(text: string): number[] | null {
	const clean = text.replace(/\s+/g, '');
	if (!/^[01]*$/.test(clean)) return null;
	return [...clean].map(Number);
}

/** NRZ: el nivel se mantiene durante todo el bit. 1 → +5 V, 0 → 0 V. */
export function nrz(bits: number[]): Level[] {
	return bits.flatMap((bit): Level[] => (bit ? [1, 1] : [0, 0]));
}

/** RZ: a mitad de cada bit la señal vuelve a 0 V. 1 → +5 V y vuelve; 0 → −5 V y vuelve. */
export function rz(bits: number[]): Level[] {
	return bits.flatMap((bit): Level[] => (bit ? [1, 0] : [-1, 0]));
}

const MLT3_CYCLE: Level[] = [0, 1, 0, -1];

/**
 * MLT-3: un 1 cambia de nivel y un 0 lo mantiene. Los cambios recorren 0 → + → 0 → − → 0…
 * Siempre parte de 0 V, así que el primer 1 sube a +5 V.
 */
export function mlt3Levels(bits: number[]): Level[] {
	let position = 0;
	return bits.map((bit) => {
		if (bit) position = (position + 1) % MLT3_CYCLE.length;
		return MLT3_CYCLE[position];
	});
}

export function mlt3(bits: number[]): Level[] {
	return mlt3Levels(bits).flatMap((level) => [level, level]);
}

/** Tabla 4B/5B: cada grupo de 4 bits de datos se envía como 5 bits. */
export const TABLE_4B5B: Record<string, string> = {
	'0000': '11110',
	'0001': '01001',
	'0010': '10100',
	'0011': '10101',
	'0100': '01010',
	'0101': '01011',
	'0110': '01110',
	'0111': '01111',
	'1000': '10010',
	'1001': '10011',
	'1010': '10110',
	'1011': '10111',
	'1100': '11010',
	'1101': '11011',
	'1110': '11100',
	'1111': '11101'
};

/** Delimitador de inicio de trama: los símbolos de control J y K. */
export const SYMBOL_J = '11000';
export const SYMBOL_K = '10001';

export interface Group {
	/** Texto que identifica al grupo: 4 bits de datos, o «J» / «K». */
	source: string;
	code: string;
	control: boolean;
}

export interface Encoded4b5b {
	groups: Group[];
	/** Bits que sobran al final por no completar un grupo de 4. */
	leftover: number;
}

export function encode4b5b(bits: number[], withJk: boolean): Encoded4b5b {
	const groups: Group[] = [];
	if (withJk) {
		groups.push({ source: 'J', code: SYMBOL_J, control: true });
		groups.push({ source: 'K', code: SYMBOL_K, control: true });
	}
	const complete = bits.length - (bits.length % 4);
	for (let i = 0; i < complete; i += 4) {
		const source = bits.slice(i, i + 4).join('');
		groups.push({ source, code: TABLE_4B5B[source], control: false });
	}
	return { groups, leftover: bits.length % 4 };
}

export function groupsToBits(groups: Group[]): number[] {
	return groups.flatMap((group) => [...group.code].map(Number));
}

/** Racha más larga de bits iguales al valor dado. */
export function longestRun(bits: number[], value: number): number {
	let best = 0;
	let current = 0;
	for (const bit of bits) {
		current = bit === value ? current + 1 : 0;
		best = Math.max(best, current);
	}
	return best;
}
