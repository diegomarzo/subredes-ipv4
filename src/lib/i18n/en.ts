import type { Messages } from './es';

export const en: Messages = {
	numberLocale: 'en-GB',

	site: {
		name: 'Network Fundamentals',
		tagline: 'Visual tools',
		language: 'Language'
	},

	home: {
		title: 'Network Fundamentals: visual tools',
		heading: 'Tools for seeing how a network works',
		intro: 'Each tool goes with one part of the class presentations. Change the values and watch what happens.'
	},

	units: {
		label: (unit) => `Unit ${unit}`,
		names: {
			1: 'Fundamentals and reference models',
			2: 'Physical layer and data link layer',
			3: 'Network layer and routing',
			4: 'Transport layer, application layer and security',
			5: 'Cloud networking: introduction to AWS'
		},
		source: (unit, part, slides) =>
			`Presentation UD${unit}${part ? `, part ${part}` : ''}, ${slides.includes('-') ? 'slides' : 'slide'} ${slides.replace('-', ' to ')}`,
		seenIn: 'Covered in:',
		allTools: 'All tools'
	},

	stepper: {
		previous: 'Previous',
		next: 'Next',
		restart: 'Back to the start',
		position: (step, total) => `Step ${step} of ${total}`
	},

	tools: {
		encapsulation: {
			title: 'Encapsulation and the OSI and TCP/IP models',
			summary:
				'Follow a message layer by layer: see ports, IP addresses and MAC addresses added on the way down and removed on the way up.'
		},
		lineCoding: {
			title: 'Line coding',
			summary:
				'Type some bits and see the signal in NRZ, RZ and MLT-3. Switch on 4B/5B and the JK delimiter to see how the string changes.'
		},
		switchCam: {
			title: 'The switch and its CAM table',
			summary:
				'Send frames between devices and watch the switch learn MAC addresses, when it floods and when it forwards through a single port.'
		},
		packetJourney: {
			title: 'Journey of a packet',
			summary:
				'Follow a packet from one PC to another, step by step: ARP, MAC addresses changing at every hop, IP addresses untouched, and TTL.'
		},
		subnets: {
			title: 'IPv4 subnets',
			summary:
				'Move the mask bit by bit and watch the network address, the broadcast, the gateway and the subnets change.'
		},
		dhcp: {
			title: 'DHCP step by step',
			summary:
				'Walk through the four messages Discover, Offer, Request and ACK, and see the device end up with its network settings.'
		},
		routing: {
			title: 'Routing table',
			summary:
				'Edit a router\'s table, type a destination and check bit by bit which route wins by longest prefix match.'
		},
		ttl: {
			title: 'TTL, ping and traceroute',
			summary:
				'Change the TTL and the number of routers to see where a packet dies and which ICMP message comes back. Then run a traceroute.'
		},
		nat: {
			title: 'NAT',
			summary:
				'Send requests from several devices at home and watch the router rewrite the addresses and fill in its translation table.'
		},
		tcp: {
			title: 'TCP connection step by step',
			summary:
				'Follow the three-way handshake and a data exchange, and watch the sequence numbers, acknowledgements and header flags change.'
		},
		tcpUdp: {
			title: 'TCP or UDP',
			summary:
				'Send the same message over both protocols, make segments get lost on the way and compare what arrives and what it costs.'
		},
		ports: {
			title: 'Ports and sockets',
			summary:
				'Open connections from several applications at once and watch how ports take each answer to the right program.'
		},
		http: {
			title: 'HTTP: request and response',
			summary:
				'Choose a method and a resource, look at the sections of the request and find out which status code the server answers and why. Compare HTTP with HTTPS.'
		},
		dns: {
			title: 'DNS step by step',
			summary:
				'Follow how a domain name becomes an IP address, and what changes when the answer is already stored.'
		},
		firewall: {
			title: 'Firewall and ACL',
			summary:
				'Write a list of rules, fire test packets and check which rule decides whether they pass or get blocked.'
		},
		cloudModels: {
			title: 'IaaS, PaaS and SaaS',
			summary:
				'Compare the cloud service models: what you manage and what the provider manages in each one.'
		},
		vpc: {
			title: 'Design a VPC',
			summary:
				'Switch the Internet Gateway, the NAT Gateway and the security rules on and off to see which subnet is public, which is private and what traffic gets through.'
		},
		availability: {
			title: 'High availability and scaling',
			summary:
				'Spread instances across availability zones, simulate a zone failure and let auto scaling respond to the load.'
		}
	},

	eli10: {
		chipLabel: "Explain it like I'm 10",
		showAll: 'Show all ELI10 explanations',
		hideAll: 'Hide all ELI10 explanations',
		hint: "ELI10: each thing explained like you're 10. Press an ELI10 tag to see just that one.",
		topics: {
			ip: 'An IP address is like your home address, but for a computer. It tells messages which device they have to reach. It is written as four numbers from 0 to 255 with dots in between.',
			prefix:
				'The address is made of 32 switches. The number after the slash says how many of them spell the street name; the ones left over are the house number. The bigger this number, the shorter the street and the fewer houses fit.',
			mask: 'The mask says the same thing as the prefix, just written another way. It is like a stencil that covers the house number and lets you see only the street name. Wherever it says 255, that whole part belongs to the street.',
			bits: 'Inside, a computer only understands switches: on (1) or off (0). Each number in the address is 8 switches. Each switch is worth what is written above it (128, 64, 32…), and adding up the ones that are on gives you the number.',
			maskBits:
				'The mask is a row of ones followed by a row of zeros. The ones mark the switches that spell the street name. The zeros mark the ones that make the house number.',
			and: 'AND is a very simple game: you only get a 1 if there is a 1 above and a 1 below. So wherever the mask has zeros, everything switches off: the house number is wiped and only the street name is left.',
			boundaries:
				'The blue line separates the street name from the house number. Move it to the right and the street gets smaller. The orange line cuts the street into equal pieces.',
			split:
				'Picture a very long street. To keep it tidy you cut it into equal blocks, and each block works like a small street of its own. Every switch you borrow doubles the number of blocks, but each block fits half as many houses.',
			subnet:
				'A network is like a street: all its houses start their address the same way. Neighbours on the same street can talk to each other without leaving it.',
			network:
				'It is the name of the street. It is the very first address, the one with house number zero. Nobody lives there: it only says which street we are talking about.',
			gateway:
				'It is the way out of the street. When you want to send something to another street, you hand it to the doorman (the router) and he takes it there. He usually gets the first house number so it is easy to remember.',
			range:
				'These are the house numbers you can hand out to computers, phones and printers. They go from the first free one to the last free one.',
			broadcast:
				'It works like a megaphone: whatever you send to this address is heard by every house on the street at once. It is always the last address, which is why nobody gets it.',
			hosts:
				'It is how many devices fit on the street. You count all the addresses and take away two: the one for the street name and the one for the megaphone.',
			kind: 'Private addresses are like the room numbers in your house: they work inside, and other houses reuse the same ones. Public addresses are unique in the whole world, like your home address.',
			class:
				'Many years ago streets only came in three sizes: giant (A), medium (B) and small (C). That wasted a huge number of addresses, so today the line goes wherever it is needed.',
			subnetList:
				'Here are all the blocks you cut the street into. Each one has its own name, its own way out and its own megaphone. The one in the strongest colour is where your address lives.',
			delivery:
				'If the destination lives on your street, you walk over and hand it to them. If it lives on another street, you give it to your doorman (the gateway) and he takes care of getting it there.'
		}
	},

	subnets: {
		fields: {
			ip: 'IP address',
			prefix: 'CIDR prefix',
			mask: 'Network mask',
			examples: 'Examples',
			exampleLabels: {
				home: 'Home network',
				office: 'Office in 4 subnets',
				campus: 'Campus in 8 subnets',
				p2p: 'Point-to-point link'
			},
			ipError: (valid) =>
				`Type four numbers from 0 to 255 separated by dots, for example 192.168.1.10. Keeping the last valid address: ${valid}.`
		},

		grid: {
			rowIp: 'IP address',
			rowMask: 'Network mask',
			rowSubnetMask: 'Subnet mask',
			rowNetwork: 'Network address',
			rowSubnet: 'Subnet address',
			andBefore: 'IP address',
			andAfter: 'mask, bit by bit',
			bitLabel: (position, value) => `Bit ${position} of the address is ${value}. Press to flip it.`,
			prefixSlider: 'Network prefix (CIDR)',
			subnetSlider: 'Subnet prefix',
			notSplit: 'Not split',
			subnetsHandle: 'subnets',
			legendNetwork: 'Network',
			legendSubnet: 'Subnet',
			legendHost: 'Host',
			bits: (count) => (count === 1 ? 'bit' : 'bits'),
			borrowedBits: (count) => (count === 1 ? 'borrowed bit' : 'borrowed bits'),
			hint: 'Drag the boundaries to change the mask. Press a bit of the address to flip it.'
		},

		split: {
			heading: (network) => `Split the network ${network} into`,
			unavailable: (prefix) => `With a /${prefix} prefix there are not enough host bits left to make subnets.`,
			groupLabel: 'Number of subnets',
			noSplit: 'Not split',
			equalSubnets: 'equal subnets with mask'
		},

		result: {
			headingSubnet: 'The subnet of',
			headingNetwork: 'The network of',
			warnNetwork: (ip) =>
				`${ip} is the network address: it identifies the whole network and cannot be given to a device.`,
			warnBroadcast: (ip) =>
				`${ip} is the broadcast address: it reaches every device on the network and cannot be given to just one.`,
			warn31:
				'A /31 has only 2 addresses. It is used on point-to-point links between routers, with no network or broadcast address (RFC 3021).',
			warn32: 'A /32 identifies a single address: one device, with no network around it.',
			to: 'to',
			and: 'and',
			notApplicable: 'Not applicable',
			strip: {
				network: 'Network',
				gateway: 'Gateway',
				rest: 'Other devices',
				none: 'none',
				broadcast: 'Broadcast',
				hosts: 'Devices'
			},
			network: { term: 'Network address', detail: 'All host bits set to 0' },
			mask: {
				term: 'Network mask',
				detail: (ones, zeros) => `${ones} ones followed by ${zeros} zeros`
			},
			gateway: {
				term: 'Usual gateway',
				detail: 'By convention the router gets the first usable address. It could be any other.'
			},
			range: { term: 'Host range', detail: 'Addresses that can be assigned' },
			broadcast: { term: 'Broadcast address', detail: 'All host bits set to 1' },
			hosts: { term: 'Possible devices' },
			kind: {
				term: 'Address type',
				names: {
					private: 'Private',
					loopback: 'Loopback',
					linkLocal: 'Link-local',
					thisNetwork: 'Reserved',
					multicast: 'Multicast',
					reserved: 'Reserved',
					public: 'Public'
				},
				details: {
					private: (range) => `Private range ${range}`,
					loopback: (range) => `Internal tests on the device itself (${range})`,
					linkLocal: (range) => `Self-configuration without DHCP (${range})`,
					thisNetwork: (range) => `"This network" (${range})`,
					multicast: (range) => `Multicast, formerly class D (${range})`,
					reserved: (range) => `Formerly class E (${range})`,
					public: () => 'Routable on the Internet'
				}
			},
			class: {
				term: 'Historical class',
				value: (letter) => `Class ${letter}`,
				withDefault: (prefix) => `Default mask /${prefix}. CIDR is used today.`,
				withoutDefault: 'No default mask'
			}
		},

		list: {
			heading: (count, network) => `The ${count} subnets of ${network}`,
			hint: 'Press a subnet to move the IP address into it.',
			subnetLabel: (position, network) => `Subnet ${position}: ${network}`,
			columns: {
				number: 'No.',
				network: 'Network address',
				gateway: 'Gateway',
				last: 'Last device',
				broadcast: 'Broadcast'
			}
		},

		delivery: {
			heading: 'Direct delivery or through the gateway?',
			intro:
				'A device compares the destination network with its own. If they match it delivers directly; if not, it sends the packet to its gateway.',
			destination: 'Destination IP address',
			sameLead: 'Same network.',
			same: (destination, network, source) =>
				`${destination} also belongs to ${network}. ${source} uses ARP to ask for the destination's MAC and delivers the frame directly, without going through the router.`,
			otherLead: 'Another network.',
			other: (destination, destinationNetwork, network, source) =>
				`${destination} belongs to ${destinationNetwork}, not to ${network}. ${source} uses ARP to ask for its gateway's MAC and sends it the packet so the router can forward it.`,
			error: (example) => `Type a complete address, for example ${example}.`
		}
	}
};
