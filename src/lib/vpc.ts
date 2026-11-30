/** Qué tráfico pasa en una VPC sencilla con una subred web y una subred de datos (UD5). */

export interface VpcConfig {
	/** La VPC tiene un Internet Gateway. */
	igw: boolean;
	/** La subred web tiene una ruta 0.0.0.0/0 hacia el Internet Gateway. */
	webRouteToIgw: boolean;
	/** Hay un NAT Gateway en la subred web. */
	nat: boolean;
	/** La subred de datos tiene una ruta 0.0.0.0/0 hacia el NAT Gateway. */
	dataRouteToNat: boolean;
	/** La subred de datos tiene una ruta 0.0.0.0/0 hacia el Internet Gateway (mala práctica). */
	dataRouteToIgw: boolean;
	/** La ACL de la subred web permite HTTPS (443) entrante. */
	naclWebHttps: boolean;
	/** El Security Group del servidor web permite HTTPS (443) desde Internet. */
	sgWebHttps: boolean;
	/** El Security Group de la base de datos permite conexiones desde el servidor web. */
	sgDataFromWeb: boolean;
}

export const RECOMMENDED: VpcConfig = {
	igw: true,
	webRouteToIgw: true,
	nat: true,
	dataRouteToNat: true,
	dataRouteToIgw: false,
	naclWebHttps: true,
	sgWebHttps: true,
	sgDataFromWeb: true
};

/** Una subred es pública cuando tiene una ruta hacia un Internet Gateway que existe. */
export const webIsPublic = (config: VpcConfig) => config.igw && config.webRouteToIgw;
export const dataIsPublic = (config: VpcConfig) => config.igw && config.dataRouteToIgw;

export type CheckId = 'internetToWeb' | 'webToData' | 'dataToInternet' | 'internetToData';
export type Blocker = 'noIgw' | 'noRoute' | 'nacl' | 'securityGroup' | 'noNat' | 'natNeedsPublic' | 'private';

export interface Check {
	id: CheckId;
	/** Si el tráfico pasa. */
	passes: boolean;
	/** Si lo deseable en un buen diseño es que pase. */
	shouldPass: boolean;
	/** Primer obstáculo que lo detiene; null si pasa. */
	blocker: Blocker | null;
}

export function evaluateVpc(config: VpcConfig): Check[] {
	const result = (id: CheckId, shouldPass: boolean, blocker: Blocker | null): Check => ({
		id,
		passes: blocker === null,
		shouldPass,
		blocker
	});
	const internetToWeb: Blocker | null = !config.igw
		? 'noIgw'
		: !config.webRouteToIgw
			? 'noRoute'
			: !config.naclWebHttps
				? 'nacl'
				: !config.sgWebHttps
					? 'securityGroup'
					: null;
	// Dentro de la VPC siempre hay ruta local; solo decide el Security Group.
	const webToData: Blocker | null = config.sgDataFromWeb ? null : 'securityGroup';
	const dataToInternet: Blocker | null = dataIsPublic(config)
		? null
		: !config.nat
			? 'noNat'
			: !config.dataRouteToNat
				? 'noRoute'
				: !webIsPublic(config)
					? 'natNeedsPublic'
					: null;
	const internetToData: Blocker | null = dataIsPublic(config) ? null : 'private';
	return [
		result('internetToWeb', true, internetToWeb),
		result('webToData', true, webToData),
		result('dataToInternet', true, dataToInternet),
		result('internetToData', false, internetToData)
	];
}
