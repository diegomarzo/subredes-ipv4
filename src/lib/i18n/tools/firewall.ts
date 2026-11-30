import type { Mismatch } from '$lib/firewall';

const es = {
	packet: {
		heading: 'Paquete de prueba',
		source: 'IP de origen',
		protocol: 'Protocolo',
		port: 'Puerto de destino',
		error: 'Escribe una dirección IP completa y un puerto entre 1 y 65535.',
		examples: 'Prueba con',
		exampleLabels: {
			web: 'Visitante de la web',
			ssh: 'SSH desde la oficina',
			sshOut: 'SSH desde Internet',
			blocked: 'IP bloqueada',
			ftp: 'FTP desde Internet'
		}
	},
	verdict: {
		allowedBy: (rule: number) => `Permitido. Decide la regla ${rule}, que es la primera que encaja con el paquete.`,
		deniedBy: (rule: number) => `Bloqueado. Decide la regla ${rule}, que es la primera que encaja con el paquete.`,
		deniedByDefault:
			'Bloqueado. Ninguna regla encaja con el paquete, así que se aplica la denegación por defecto.'
	},
	rules: {
		heading: 'Lista de control de acceso',
		intro: 'El firewall lee las reglas de arriba abajo y se detiene en la primera que encaja. El orden importa.',
		number: 'N.º',
		action: 'Acción',
		source: 'Origen (CIDR)',
		protocol: 'Protocolo',
		port: 'Puerto',
		permit: 'Permitir',
		deny: 'Denegar',
		any: 'Cualquiera',
		anyPort: 'Cualquiera',
		up: 'Subir',
		down: 'Bajar',
		remove: 'Borrar',
		move: (rule: number, direction: string) => `${direction} la regla ${rule}`,
		add: 'Añadir regla',
		reset: 'Restaurar las reglas',
		default: 'Denegar todo lo demás',
		defaultNote: 'Regla final implícita: lo que no se ha permitido expresamente, se bloquea.',
		matches: 'Encaja: decide',
		notReached: 'No se llega a evaluar',
		mismatch: {
			source: 'No encaja: el origen no pertenece a esa red',
			protocol: 'No encaja: el protocolo es distinto',
			port: 'No encaja: el puerto es distinto',
			invalid: 'Regla no válida: revisa el origen'
		} satisfies Record<Mismatch, string>
	},
	eli10: {
		firewall:
			'Es el portero de una discoteca. Se pone en la puerta, mira a cada persona que quiere entrar y decide si pasa o no. No deja entrar a cualquiera.',
		acl: 'El portero no decide por capricho: tiene una lista escrita. La ACL es esa lista. El firewall es el portero que la aplica.',
		order: 'El portero lee la lista de arriba abajo y se para en la primera línea que te describe. Si arriba pone «Juan no entra» y abajo «todos entran», Juan no entra.',
		defaultDeny:
			'Si no apareces en ninguna línea de la lista, no pasas. Es más seguro apuntar a quién dejas entrar que intentar apuntar a todos los que no.',
		ports: 'Cada puerto es una puerta del edificio. Si una puerta no se usa, lo mejor es dejarla cerrada con llave: así nadie puede colarse por ella.'
	}
};

const en: typeof es = {
	packet: {
		heading: 'Test packet',
		source: 'Source IP',
		protocol: 'Protocol',
		port: 'Destination port',
		error: 'Type a complete IP address and a port from 1 to 65535.',
		examples: 'Try',
		exampleLabels: {
			web: 'Website visitor',
			ssh: 'SSH from the office',
			sshOut: 'SSH from the Internet',
			blocked: 'Blocked IP',
			ftp: 'FTP from the Internet'
		}
	},
	verdict: {
		allowedBy: (rule) => `Allowed. Rule ${rule} decides: it is the first one that matches the packet.`,
		deniedBy: (rule) => `Blocked. Rule ${rule} decides: it is the first one that matches the packet.`,
		deniedByDefault: 'Blocked. No rule matches the packet, so the default deny applies.'
	},
	rules: {
		heading: 'Access control list',
		intro: 'The firewall reads the rules from top to bottom and stops at the first one that matches. Order matters.',
		number: 'No.',
		action: 'Action',
		source: 'Source (CIDR)',
		protocol: 'Protocol',
		port: 'Port',
		permit: 'Permit',
		deny: 'Deny',
		any: 'Any',
		anyPort: 'Any',
		up: 'Move up',
		down: 'Move down',
		remove: 'Delete',
		move: (rule, direction) => `${direction} rule ${rule}`,
		add: 'Add rule',
		reset: 'Restore the rules',
		default: 'Deny everything else',
		defaultNote: 'Implicit final rule: whatever has not been explicitly permitted is blocked.',
		matches: 'Matches: it decides',
		notReached: 'Never evaluated',
		mismatch: {
			source: 'No match: the source is not in that network',
			protocol: 'No match: the protocol is different',
			port: 'No match: the port is different',
			invalid: 'Invalid rule: check the source'
		}
	},
	eli10: {
		firewall:
			'It is the bouncer at a club. He stands at the door, looks at everyone who wants to come in and decides whether they pass. He does not let just anyone in.',
		acl: 'The bouncer does not decide on a whim: he has a written list. The ACL is that list. The firewall is the bouncer who applies it.',
		order: 'The bouncer reads the list from top to bottom and stops at the first line that describes you. If the top says "Juan stays out" and below it says "everyone comes in", Juan stays out.',
		defaultDeny:
			'If you are on no line of the list, you do not get in. It is safer to write down who you let in than to try to write down everyone you do not.',
		ports: 'Each port is a door of the building. If a door is not used, the best thing is to keep it locked: that way nobody can sneak in through it.'
	}
};

export const messages = { es, en };
