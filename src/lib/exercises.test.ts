import { describe, expect, it } from 'vitest';
import { exercises, isCorrect, type Field } from './exercises';
import { contains, parseIp, subnetOf } from './ipv4';
import { createRandom } from './random';

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);

describe('todos los ejercicios', () => {
	for (const exercise of exercises) {
		it(`${exercise.id}: la solución está entre las opciones y se acepta como correcta`, () => {
			for (const seed of SEEDS) {
				const problem = exercise.generate(createRandom(seed));
				expect(problem.fields.length).toBeGreaterThan(0);
				for (const field of problem.fields) {
					if (field.options) {
						expect(new Set(field.options).size).toBe(field.options.length);
						for (const answer of [field.answer].flat()) expect(field.options).toContain(answer);
					}
					expect(isCorrect(field, field.answer)).toBe(true);
				}
			}
		});
		it(`${exercise.id}: la misma semilla da el mismo ejercicio`, () => {
			expect(exercise.generate(createRandom(42))).toEqual(exercise.generate(createRandom(42)));
		});
	}
});

describe('isCorrect', () => {
	const field = (kind: Field['kind'], answer: string | string[]): Field => ({ id: 'x', kind, label: 'x', answer });
	it('compara direcciones, números y bits con tolerancia de formato', () => {
		expect(isCorrect(field('ip', '10.0.0.1'), ' 10.0.0.1 ')).toBe(true);
		expect(isCorrect(field('ip', '10.0.0.1'), '10.0.0.2')).toBe(false);
		expect(isCorrect(field('ip', '10.0.0.1'), '10.0.0')).toBe(false);
		expect(isCorrect(field('number', '65534'), '65.534')).toBe(true);
		expect(isCorrect(field('number', '62'), '')).toBe(false);
		expect(isCorrect(field('bits', '11000 10001'), '1100010001')).toBe(true);
	});
	it('en selección múltiple exige exactamente el mismo conjunto', () => {
		expect(isCorrect(field('multi', ['2', '3']), ['3', '2'])).toBe(true);
		expect(isCorrect(field('multi', ['2', '3']), ['2'])).toBe(false);
		expect(isCorrect(field('multi', ['2']), undefined)).toBe(false);
	});
});

describe('subredes', () => {
	it('las direcciones pedidas son de equipo y las respuestas pertenecen a su red', () => {
		const subnet = exercises.find((e) => e.id === 'subnet')!;
		for (const seed of SEEDS) {
			const { params } = subnet.generate(createRandom(seed));
			const network = subnetOf(parseIp(params.ip)!, params.prefix);
			expect(parseIp(params.ip)).not.toBe(network.network);
			expect(parseIp(params.ip)).not.toBe(network.broadcast);
			expect(contains(network, parseIp(params.first)!)).toBe(true);
		}
	});
	it('en «misma red» B y C son distintos de A y coherentes con la respuesta', () => {
		const same = exercises.find((e) => e.id === 'sameNetwork')!;
		for (const seed of SEEDS) {
			const { params, fields } = same.generate(createRandom(seed));
			const network = subnetOf(parseIp(params.a)!, params.prefix);
			expect(new Set([params.a, params.b, params.c]).size).toBe(3);
			expect(contains(network, parseIp(params.b)!)).toBe(fields[0].answer === 'direct');
			expect(contains(network, parseIp(params.c)!)).toBe(fields[1].answer === 'direct');
		}
	});
});

describe('semillas', () => {
	it('semillas consecutivas no repiten siempre el mismo caso', () => {
		const dhcp = exercises.find((e) => e.id === 'dhcp')!;
		const seen = new Set(
			Array.from({ length: 12 }, (_, i) => dhcp.generate(createRandom(i + 1)).params.message)
		);
		expect(seen.size).toBe(4);
	});
});
