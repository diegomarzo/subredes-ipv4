import type { State } from '$lib/availability';

const es = {
	region: 'Región',
	zone: (name: string) => `Zona de disponibilidad ${name}`,
	instances: (count: number) => (count === 1 ? '1 instancia' : `${count} instancias`),
	add: 'Añadir',
	remove: 'Quitar',
	addLabel: (zone: string) => `Añadir una instancia en la zona ${zone}`,
	removeLabel: (zone: string) => `Quitar una instancia de la zona ${zone}`,
	fail: 'Simular un fallo',
	recover: 'Recuperar la zona',
	failed: 'Zona caída',
	load: 'Carga',
	loadUnit: 'peticiones por segundo',
	autoScaling: 'Escalado automático (entre 2 y 8 instancias)',
	manualHint: 'Con el escalado automático desactivado, repartes tú las instancias.',
	autoHint: 'El grupo ajusta el número de instancias a la carga y las reparte entre las zonas que funcionan.',
	perInstance: (capacity: number) => `Cada instancia atiende ${capacity} peticiones por segundo.`,
	summary: { running: 'Instancias en marcha', capacity: 'Capacidad', load: 'Carga actual' },
	states: {
		ok: 'El servicio funciona: hay capacidad de sobra para la carga.',
		overloaded: 'El servicio está saturado: llegan más peticiones de las que las instancias pueden atender.',
		down: 'El servicio está caído: no queda ninguna instancia en marcha.'
	} satisfies Record<State, string>,
	singleZone:
		'Punto único de fallo: todas las instancias están en una sola zona. Si esa zona falla, el servicio se cae entero.',
	spread: 'Las instancias están repartidas en varias zonas: el fallo de una no deja el sistema inoperativo.',
	eli10: {
		zones:
			'Imagina una pizzería con tres cocinas en tres edificios distintos. Si en una se va la luz, las otras dos siguen haciendo pizzas y los clientes casi ni lo notan.',
		failure:
			'En la nube se da por hecho que algo se va a romper tarde o temprano. Por eso se prepara todo como quien lleva rueda de repuesto: cuando pasa, se cambia y se sigue.',
		elasticity:
			'En el súper, cuando hay mucha cola abren más cajas, y cuando no hay nadie las cierran. Así nadie espera demasiado y no se paga a cajeros que no hacen falta.',
		region:
			'Una región es una ciudad donde el proveedor tiene varios edificios. Tener varias ciudades sirve para estar cerca de la gente y para que un desastre en una no afecte a las demás.'
	}
};

const en: typeof es = {
	region: 'Region',
	zone: (name) => `Availability zone ${name}`,
	instances: (count) => (count === 1 ? '1 instance' : `${count} instances`),
	add: 'Add',
	remove: 'Remove',
	addLabel: (zone) => `Add an instance in zone ${zone}`,
	removeLabel: (zone) => `Remove an instance from zone ${zone}`,
	fail: 'Simulate a failure',
	recover: 'Recover the zone',
	failed: 'Zone down',
	load: 'Load',
	loadUnit: 'requests per second',
	autoScaling: 'Auto scaling (between 2 and 8 instances)',
	manualHint: 'With auto scaling off, you place the instances yourself.',
	autoHint: 'The group adjusts the number of instances to the load and spreads them across the working zones.',
	perInstance: (capacity) => `Each instance handles ${capacity} requests per second.`,
	summary: { running: 'Running instances', capacity: 'Capacity', load: 'Current load' },
	states: {
		ok: 'The service works: there is capacity to spare for the load.',
		overloaded: 'The service is overloaded: more requests arrive than the instances can handle.',
		down: 'The service is down: no instance is left running.'
	},
	singleZone:
		'Single point of failure: every instance is in one zone. If that zone fails, the whole service goes down.',
	spread: 'The instances are spread across several zones: one failing does not leave the system out of action.',
	eli10: {
		zones:
			'Picture a pizzeria with three kitchens in three different buildings. If the power goes out in one, the other two keep making pizzas and customers hardly notice.',
		failure:
			'In the cloud you take it for granted that something will break sooner or later. So everything is set up like carrying a spare tyre: when it happens, you swap it and carry on.',
		elasticity:
			'At the supermarket, when the queue is long they open more tills, and when nobody is there they close them. Nobody waits too long and no cashier is paid for doing nothing.',
		region:
			'A region is a city where the provider has several buildings. Having several cities helps to be near people and means a disaster in one does not affect the others.'
	}
};

export const messages = { es, en };
