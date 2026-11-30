import type { Blocker, CheckId } from '$lib/vpc';

const es = {
	settings: {
		heading: 'Ajustes de la red',
		groups: { internet: 'Salida a Internet', routes: 'Rutas de las subredes', security: 'Reglas de seguridad' },
		igw: 'La VPC tiene un Internet Gateway',
		nat: 'Hay un NAT Gateway en la subred web',
		webRouteToIgw: 'La subred web tiene una ruta hacia el Internet Gateway',
		dataRouteToNat: 'La subred de datos tiene una ruta hacia el NAT Gateway',
		dataRouteToIgw: 'La subred de datos tiene una ruta hacia el Internet Gateway',
		naclWebHttps: 'La ACL de la subred web permite HTTPS (443) entrante',
		sgWebHttps: 'El Security Group del servidor web permite HTTPS (443) desde Internet',
		sgDataFromWeb: 'El Security Group de la base de datos permite conexiones desde el servidor web',
		reset: 'Volver al diseño recomendado'
	},
	diagram: {
		vpc: 'VPC',
		internet: 'Internet',
		igw: 'Internet Gateway',
		nat: 'NAT Gateway',
		missing: 'no hay',
		web: 'Subred web',
		data: 'Subred de datos',
		webServer: 'Servidor web',
		database: 'Base de datos',
		public: 'Pública',
		private: 'Privada',
		routes: 'Tabla de rutas',
		local: 'local',
		acl: 'ACL de la subred',
		securityGroup: 'Security Group',
		https: 'HTTPS desde Internet',
		fromWeb: 'desde el servidor web',
		allowed: 'permitido',
		blocked: 'bloqueado'
	},
	checks: {
		heading: 'Qué tráfico pasa',
		names: {
			internetToWeb: 'De Internet al servidor web (HTTPS)',
			webToData: 'Del servidor web a la base de datos',
			dataToInternet: 'De la base de datos a Internet, para actualizarse',
			internetToData: 'De Internet a la base de datos'
		} satisfies Record<CheckId, string>,
		passes: 'Pasa',
		blockedLabel: 'No pasa',
		asItShould: 'Como debe ser.',
		problem: 'Debería pasar.',
		risk: 'No debería pasar: la base de datos queda expuesta a Internet.',
		blockers: {
			noIgw: 'La VPC no tiene Internet Gateway, así que nada entra ni sale.',
			noRoute: 'La subred no tiene una ruta que lleve ese tráfico a su destino.',
			nacl: 'La ACL de la subred lo bloquea antes de llegar a ninguna instancia.',
			securityGroup: 'El Security Group de la instancia no lo permite.',
			noNat: 'No hay NAT Gateway por el que una subred privada pueda salir.',
			natNeedsPublic: 'El NAT Gateway está en la subred web, y esa subred no tiene salida a Internet.',
			private: 'La subred de datos es privada: no tiene ruta directa a Internet y no puede recibir conexiones desde fuera.'
		} satisfies Record<Blocker, string>
	},
	summary: {
		good: 'Este es un diseño correcto: el servidor web es accesible, la base de datos queda protegida y aun así puede actualizarse.',
		bad: (count: number) =>
			`${count === 1 ? 'Hay 1 camino que' : `Hay ${count} caminos que`} no se ${count === 1 ? 'comporta' : 'comportan'} como debería. Revisa los ajustes.`
	},
	eli10: {
		vpc: 'Imagina un campo enorme que comparte mucha gente. Una VPC es tu propia parcela, con una valla alrededor. Dentro tú decides dónde va cada cosa, y nadie de fuera entra sin permiso.',
		subnets:
			'Dentro de tu parcela haces dos zonas. Una es la tienda, donde entran los clientes: la subred pública. La otra es el almacén de atrás, donde solo entras tú: la subred privada.',
		igw: 'Es la puerta de la parcela que da a la calle. Sin esa puerta, nadie de fuera puede entrar y nadie de dentro puede salir.',
		nat: 'Es una puerta que solo se abre desde dentro. El del almacén puede salir a comprar lo que necesite, pero nadie de la calle puede entrar por ella.',
		securityGroup:
			'Es el cerrojo de cada habitación. Cada servidor tiene el suyo, y dos servidores que están juntos pueden tener cerrojos distintos.',
		nacl: 'Es el vigilante que está en la entrada del pasillo. Revisa a todo el que entra a esa zona, vaya a la habitación que vaya.'
	}
};

const en: typeof es = {
	settings: {
		heading: 'Network settings',
		groups: { internet: 'Way out to the Internet', routes: 'Subnet routes', security: 'Security rules' },
		igw: 'The VPC has an Internet Gateway',
		nat: 'There is a NAT Gateway in the web subnet',
		webRouteToIgw: 'The web subnet has a route to the Internet Gateway',
		dataRouteToNat: 'The data subnet has a route to the NAT Gateway',
		dataRouteToIgw: 'The data subnet has a route to the Internet Gateway',
		naclWebHttps: "The web subnet's ACL allows inbound HTTPS (443)",
		sgWebHttps: "The web server's Security Group allows HTTPS (443) from the Internet",
		sgDataFromWeb: "The database's Security Group allows connections from the web server",
		reset: 'Back to the recommended design'
	},
	diagram: {
		vpc: 'VPC',
		internet: 'Internet',
		igw: 'Internet Gateway',
		nat: 'NAT Gateway',
		missing: 'none',
		web: 'Web subnet',
		data: 'Data subnet',
		webServer: 'Web server',
		database: 'Database',
		public: 'Public',
		private: 'Private',
		routes: 'Route table',
		local: 'local',
		acl: 'Subnet ACL',
		securityGroup: 'Security Group',
		https: 'HTTPS from the Internet',
		fromWeb: 'from the web server',
		allowed: 'allowed',
		blocked: 'blocked'
	},
	checks: {
		heading: 'What traffic gets through',
		names: {
			internetToWeb: 'From the Internet to the web server (HTTPS)',
			webToData: 'From the web server to the database',
			dataToInternet: 'From the database to the Internet, to update itself',
			internetToData: 'From the Internet to the database'
		},
		passes: 'Passes',
		blockedLabel: 'Blocked',
		asItShould: 'As it should be.',
		problem: 'It should pass.',
		risk: 'It should not pass: the database is exposed to the Internet.',
		blockers: {
			noIgw: 'The VPC has no Internet Gateway, so nothing gets in or out.',
			noRoute: 'The subnet has no route that takes that traffic to its destination.',
			nacl: "The subnet's ACL blocks it before it reaches any instance.",
			securityGroup: "The instance's Security Group does not allow it.",
			noNat: 'There is no NAT Gateway for a private subnet to go out through.',
			natNeedsPublic: 'The NAT Gateway is in the web subnet, and that subnet has no way out to the Internet.',
			private: 'The data subnet is private: it has no direct route to the Internet and cannot receive connections from outside.'
		}
	},
	summary: {
		good: 'This is a correct design: the web server is reachable, the database is protected and it can still update itself.',
		bad: (count) =>
			`${count === 1 ? '1 path does' : `${count} paths do`} not behave as ${count === 1 ? 'it' : 'they'} should. Check the settings.`
	},
	eli10: {
		vpc: 'Picture a huge field shared by lots of people. A VPC is your own plot, with a fence around it. Inside you decide where everything goes, and nobody from outside gets in without permission.',
		subnets:
			'Inside your plot you make two areas. One is the shop, where customers come in: the public subnet. The other is the storeroom at the back, where only you go: the private subnet.',
		igw: "It is the plot's door onto the street. Without that door, nobody outside can come in and nobody inside can go out.",
		nat: 'It is a door that only opens from the inside. Whoever is in the storeroom can go out to buy what they need, but nobody from the street can come in through it.',
		securityGroup:
			'It is the lock on each room. Every server has its own, and two servers side by side can have different locks.',
		nacl: 'It is the guard at the entrance to the corridor. He checks everyone who enters that area, whichever room they are going to.'
	}
};

export const messages = { es, en };
