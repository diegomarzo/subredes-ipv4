import { describe, expect, it } from 'vitest';
import {
	encode4b5b,
	groupsToBits,
	longestRun,
	mlt3Levels,
	nrz,
	parseBits,
	rz,
	TABLE_4B5B
} from './lineCoding';

const bits = (text: string) => parseBits(text)!;

describe('parseBits', () => {
	it('ignora espacios y rechaza otros caracteres', () => {
		expect(bits('10 01')).toEqual([1, 0, 0, 1]);
		expect(parseBits('1021')).toBeNull();
		expect(bits('')).toEqual([]);
	});
});

describe('NRZ y RZ', () => {
	it('NRZ mantiene el nivel todo el bit', () => {
		expect(nrz(bits('101'))).toEqual([1, 1, 0, 0, 1, 1]);
	});
	it('RZ vuelve a 0 V a mitad de cada bit', () => {
		expect(rz(bits('10'))).toEqual([1, 0, -1, 0]);
	});
});

describe('MLT-3', () => {
	it('reproduce el ejemplo de la diapositiva 13 de la UD2, parte 1', () => {
		expect(mlt3Levels(bits('10100111001'))).toEqual([1, 1, 0, 0, 0, -1, 0, 1, 1, 1, 0]);
	});
	it('un 0 inicial mantiene los 0 V de partida', () => {
		expect(mlt3Levels(bits('0011'))).toEqual([0, 0, 1, 0]);
	});
});

describe('4B/5B', () => {
	it('tiene 16 códigos distintos y ninguno con más de tres ceros seguidos', () => {
		const codes = Object.values(TABLE_4B5B);
		expect(new Set(codes).size).toBe(16);
		for (const code of codes) expect(longestRun([...code].map(Number), 0)).toBeLessThanOrEqual(3);
	});
	it('reproduce el ejemplo completo de la diapositiva 15', () => {
		const { groups, leftover } = encode4b5b(bits('1101 1000 1000'), true);
		expect(groups.map((g) => g.code).join(' ')).toBe('11000 10001 11011 10010 10010');
		expect(leftover).toBe(0);
		// La señal MLT-3 dibujada en la diapositiva.
		expect(mlt3Levels(groupsToBits(groups))).toEqual([
			1, 0, 0, 0, 0, -1, -1, -1, -1, 0, 1, 0, 0, -1, 0, 1, 1, 1, 0, 0, -1, -1, -1, 0, 0
		]);
	});
	it('avisa de los bits que no completan un grupo', () => {
		const { groups, leftover } = encode4b5b(bits('000011'), false);
		expect(groups.map((g) => g.code)).toEqual(['11110']);
		expect(leftover).toBe(2);
	});
});
