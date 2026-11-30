import { describe, expect, it } from 'vitest';
import { FIRST_PUBLIC_PORT, translateIn, translateOut } from './nat';

describe('NAT', () => {
	it('da un puerto público distinto a dos equipos que usan el mismo puerto privado', () => {
		const first = translateOut([], { ip: '192.168.1.20', port: 51000 });
		const second = translateOut(first.table, { ip: '192.168.1.21', port: 51000 });
		expect(first.entry.publicPort).toBe(FIRST_PUBLIC_PORT);
		expect(second.entry.publicPort).toBe(FIRST_PUBLIC_PORT + 1);
		expect(second.table).toHaveLength(2);
	});
	it('reutiliza la entrada de una conversación ya anotada', () => {
		const first = translateOut([], { ip: '192.168.1.20', port: 51000 });
		const again = translateOut(first.table, { ip: '192.168.1.20', port: 51000 });
		expect(again.isNew).toBe(false);
		expect(again.table).toHaveLength(1);
	});
	it('deshace la traducción en las respuestas y rechaza puertos desconocidos', () => {
		const { table, entry } = translateOut([], { ip: '192.168.1.22', port: 49500 });
		expect(translateIn(table, entry.publicPort)?.inside).toEqual({ ip: '192.168.1.22', port: 49500 });
		expect(translateIn(table, 12345)).toBeNull();
	});
});
