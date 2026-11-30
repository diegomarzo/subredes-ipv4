const es = {
	client: 'Equipo nuevo',
	server: 'Servidor DHCP',
	from: 'De',
	to: 'Para',
	everyone: 'todos (broadcast)',
	sentBy: { client: 'lo envía el equipo', server: 'lo envía el servidor' },
	steps: [
		{
			name: 'Antes de empezar',
			text: 'El equipo se acaba de conectar a la red. No tiene dirección IP, ni máscara, ni puerta de enlace. Tampoco sabe quién es el servidor DHCP.'
		},
		{
			name: 'Discover',
			text: 'El equipo pide una dirección IP a la red. Como todavía no conoce a nadie, envía el mensaje a todos (broadcast) y usa 0.0.0.0 como dirección de origen.'
		},
		{
			name: 'Offer',
			text: 'El servidor DHCP ofrece una dirección libre de su rango, junto con el resto de la configuración.'
		},
		{
			name: 'Request',
			text: 'El equipo acepta esa dirección y la solicita formalmente. Lo envía a todos, para que cualquier otro servidor DHCP sepa qué oferta ha elegido.'
		},
		{
			name: 'ACK',
			text: 'El servidor confirma y asigna la dirección. A partir de aquí el equipo ya puede usarla.'
		},
		{
			name: 'Configurado',
			text: 'El equipo ya tiene todo lo necesario para comunicarse: dentro de su red y, a través de la puerta de enlace, con otras redes.'
		}
	],
	config: {
		heading: 'Configuración del equipo',
		ip: 'Dirección IP',
		mask: 'Máscara de red',
		gateway: 'Puerta de enlace',
		dns: 'Servidor DNS',
		none: 'Sin asignar',
		offered: 'ofrecida'
	},
	routerNote:
		'Los routers no reciben su dirección por DHCP: se configuran a mano, y es buena práctica darles la primera dirección disponible de la red. Por eso aquí la puerta de enlace es 192.168.1.1.',
	eli10: {
		dhcp: 'Es como llegar a un hotel. No eliges tú la habitación: vas a recepción y te dan una que esté libre. DHCP es la recepción de la red, y reparte direcciones para que nadie tenga que configurarlas a mano.',
		discover:
			'Acabas de entrar y no conoces a nadie, así que preguntas en voz alta: «¿hay alguien que reparta habitaciones?». Lo oye todo el mundo, pero solo contesta quien las reparte.',
		offer: 'La recepción te contesta: «tengo libre la habitación 50, ¿la quieres?». Todavía no es tuya; solo es una oferta.',
		request:
			'Tú respondes en voz alta: «sí, quiero la 50». Lo dices para todos por si había otra recepción que también te ofrecía algo: así sabe que no la has elegido.',
		ack: 'La recepción te dice «hecho, la 50 es tuya» y lo apunta en su lista. Ahora sí puedes usarla.',
		config:
			'No solo te dan el número de habitación. También te dicen cómo de largo es el pasillo (la máscara), dónde está la salida (la puerta de enlace) y dónde está la guía de teléfonos (el DNS).'
	}
};

const en: typeof es = {
	client: 'New device',
	server: 'DHCP server',
	from: 'From',
	to: 'To',
	everyone: 'everyone (broadcast)',
	sentBy: { client: 'sent by the device', server: 'sent by the server' },
	steps: [
		{
			name: 'Before starting',
			text: 'The device has just joined the network. It has no IP address, no mask and no gateway. It does not know who the DHCP server is either.'
		},
		{
			name: 'Discover',
			text: 'The device asks the network for an IP address. Since it knows nobody yet, it sends the message to everyone (broadcast) and uses 0.0.0.0 as its source address.'
		},
		{
			name: 'Offer',
			text: 'The DHCP server offers a free address from its range, together with the rest of the settings.'
		},
		{
			name: 'Request',
			text: 'The device accepts that address and formally requests it. It sends this to everyone, so any other DHCP server knows which offer it chose.'
		},
		{
			name: 'ACK',
			text: 'The server confirms and assigns the address. From here on the device can use it.'
		},
		{
			name: 'Configured',
			text: 'The device now has everything it needs to communicate: inside its network and, through the gateway, with other networks.'
		}
	],
	config: {
		heading: "The device's settings",
		ip: 'IP address',
		mask: 'Network mask',
		gateway: 'Gateway',
		dns: 'DNS server',
		none: 'Not assigned',
		offered: 'offered'
	},
	routerNote:
		'Routers do not get their address through DHCP: they are configured by hand, and it is good practice to give them the first available address in the network. That is why the gateway here is 192.168.1.1.',
	eli10: {
		dhcp: 'It is like arriving at a hotel. You do not pick your own room: you go to reception and they give you a free one. DHCP is the network\'s reception desk, and it hands out addresses so nobody has to set them up by hand.',
		discover:
			'You have just walked in and know nobody, so you ask out loud: "is anyone handing out rooms?". Everybody hears it, but only whoever hands them out answers.',
		offer: 'Reception answers: "room 50 is free, do you want it?". It is not yours yet; it is only an offer.',
		request:
			'You answer out loud: "yes, I want 50". You say it for everyone in case another reception desk was offering you something too: that way it knows you did not pick it.',
		ack: 'Reception says "done, 50 is yours" and writes it on its list. Now you really can use it.',
		config:
			'They do not only give you the room number. They also tell you how long the corridor is (the mask), where the exit is (the gateway) and where the phone book is (the DNS).'
	}
};

export const messages = { es, en };
