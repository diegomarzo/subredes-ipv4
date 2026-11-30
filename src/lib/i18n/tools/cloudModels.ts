const es = {
	model: 'Modelo',
	models: {
		onPremise: { name: 'Infraestructura propia', short: 'On-premise' },
		iaas: { name: 'Infraestructura como servicio', short: 'IaaS' },
		paas: { name: 'Plataforma como servicio', short: 'PaaS' },
		saas: { name: 'Software como servicio', short: 'SaaS' }
	},
	descriptions: {
		onPremise:
			'Todo es tuyo: compras los servidores, los instalas y los mantienes. Es el punto de partida con el que se comparan los modelos en la nube.',
		iaas: 'El proveedor ofrece la infraestructura básica: red, servidores y almacenamiento. Tú decides cómo construir sobre ella. Es el modelo con más flexibilidad y más responsabilidad.',
		paas: 'El proveedor ofrece una plataforma gestionada sobre la que despliegas tus aplicaciones. Tú te centras en el desarrollo y la lógica de negocio.',
		saas: 'El proveedor ofrece la aplicación completa, lista para usar. Accedes con el navegador o con una aplicación cliente. Es el modelo con menos control y más sencillez.'
	},
	question: {
		onPremise: '¿Quieres comprar y mantener tus propias máquinas? Infraestructura propia.',
		iaas: '¿Configurar servidores? IaaS.',
		paas: '¿Desplegar código? PaaS.',
		saas: '¿Usar una aplicación? SaaS.'
	},
	examples: {
		heading: 'Ejemplos',
		onPremise: ['Un centro de datos en la propia empresa'],
		iaas: ['Amazon EC2: máquinas virtuales', 'Amazon VPC: diseño de la red', 'Compute Engine de Google Cloud'],
		paas: ['AWS Elastic Beanstalk', 'Amazon RDS: bases de datos gestionadas', 'AWS Lambda', 'Heroku, Firebase'],
		saas: ['Gmail', 'Zoom', 'Jira', 'Amazon WorkMail']
	},
	stack: {
		heading: 'Quién gestiona cada cosa',
		you: 'Lo gestionas tú',
		provider: 'Lo gestiona el proveedor',
		layers: [
			'Aplicación',
			'Datos',
			'Entorno de ejecución',
			'Sistema operativo',
			'Virtualización',
			'Servidores',
			'Almacenamiento',
			'Red física'
		],
		count: (you: number, total: number) => `Gestionas ${you} de ${total} capas.`,
		note: 'La presentación describe los tres modelos por su nivel de control. Este reparto por capas es la forma habitual de representarlo.'
	},
	scale: { control: 'Más control', simplicity: 'Más sencillez' },
	eli10: {
		cloud: 'En vez de comprar un ordenador enorme para tu casa, alquilas un trocito de uno gigante que está en otro sitio. Lo usas por Internet y pagas solo por lo que gastas.',
		iaas: 'Es como alquilar una cocina vacía. Te dan el local, los fogones y el agua, pero tú traes los ingredientes y cocinas todo.',
		paas: 'Es como una cocina donde ya te dan la masa hecha y el horno encendido. Tú solo pones los ingredientes que quieras encima.',
		saas: 'Es ir a un restaurante. Te sientas, pides y comes. No sabes cómo es la cocina ni te hace falta.',
		responsibility:
			'Cuanto más haces tú, más puedes decidir, pero también tienes más cosas que cuidar. Cuanto más hace el proveedor, más fácil es, pero menos puedes cambiar.'
	}
};

const en: typeof es = {
	model: 'Model',
	models: {
		onPremise: { name: 'Your own infrastructure', short: 'On-premise' },
		iaas: { name: 'Infrastructure as a service', short: 'IaaS' },
		paas: { name: 'Platform as a service', short: 'PaaS' },
		saas: { name: 'Software as a service', short: 'SaaS' }
	},
	descriptions: {
		onPremise:
			'Everything is yours: you buy the servers, install them and maintain them. It is the starting point the cloud models are compared with.',
		iaas: 'The provider offers the basic infrastructure: network, servers and storage. You decide how to build on it. It is the model with the most flexibility and the most responsibility.',
		paas: 'The provider offers a managed platform on which you deploy your applications. You focus on development and business logic.',
		saas: 'The provider offers the complete application, ready to use. You reach it with a browser or a client app. It is the model with the least control and the most simplicity.'
	},
	question: {
		onPremise: 'Want to buy and maintain your own machines? Your own infrastructure.',
		iaas: 'Configure servers? IaaS.',
		paas: 'Deploy code? PaaS.',
		saas: 'Use an application? SaaS.'
	},
	examples: {
		heading: 'Examples',
		onPremise: ["A data centre in the company's own building"],
		iaas: ['Amazon EC2: virtual machines', 'Amazon VPC: network design', 'Google Cloud Compute Engine'],
		paas: ['AWS Elastic Beanstalk', 'Amazon RDS: managed databases', 'AWS Lambda', 'Heroku, Firebase'],
		saas: ['Gmail', 'Zoom', 'Jira', 'Amazon WorkMail']
	},
	stack: {
		heading: 'Who manages what',
		you: 'You manage it',
		provider: 'The provider manages it',
		layers: [
			'Application',
			'Data',
			'Runtime environment',
			'Operating system',
			'Virtualisation',
			'Servers',
			'Storage',
			'Physical network'
		],
		count: (you, total) => `You manage ${you} of ${total} layers.`,
		note: 'The presentation describes the three models by their level of control. This layer-by-layer split is the usual way to picture it.'
	},
	scale: { control: 'More control', simplicity: 'More simplicity' },
	eli10: {
		cloud: 'Instead of buying a huge computer for your house, you rent a little piece of a giant one that is somewhere else. You use it over the Internet and pay only for what you use.',
		iaas: 'It is like renting an empty kitchen. They give you the room, the stove and the water, but you bring the ingredients and cook everything.',
		paas: 'It is like a kitchen where the dough is already made and the oven is on. You just put whatever toppings you want on it.',
		saas: 'It is going to a restaurant. You sit down, order and eat. You have no idea what the kitchen is like and you do not need to.',
		responsibility:
			'The more you do yourself, the more you can decide, but the more things you have to look after. The more the provider does, the easier it is, but the less you can change.'
	}
};

export const messages = { es, en };
