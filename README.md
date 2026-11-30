# Fundamentos de Redes: herramientas visuales

Herramientas interactivas para que el alumnado de Fundamentos de Redes vea cómo funciona una red
cambiando valores y observando el resultado. Todo está disponible en español y en inglés.

**Pruébalo:** https://subredes-ipv4.pages.dev

> **English summary.** Eighteen interactive visual tools and twenty-one types of self-marking
> exercises for the five units of a Computer Networks course, from encapsulation and subnetting to
> TCP, HTTP, firewalls and cloud networking. The interface is available in Spanish and English, and every
> concept has an "explain it like I'm 10" note. Jump to [Development](#desarrollo) for setup.

![Visualizador de subredes IPv4 con dos explicaciones ELI10 abiertas](docs/subredes-ipv4.png)

## Herramientas

Cada herramienta indica a qué unidad pertenece y en qué diapositivas se explica.

| Herramienta | Unidad | Presentación | Ruta |
| --- | --- | --- | --- |
| Encapsulación y modelos OSI y TCP/IP | 1. Fundamentos y modelos de referencia | UD1, parte 2, diap. 5 a 6 | `/encapsulacion` |
| Codificación de línea | 2. Nivel físico y nivel de enlace | UD2, parte 1, diap. 9 a 15 | `/codificacion-de-linea` |
| El switch y su tabla CAM | 2. Nivel físico y nivel de enlace | UD2, parte 2, diap. 6 a 7 | `/switch-cam` |
| El viaje de un paquete | 2 y 3 | UD2, parte 2, diap. 12 a 16; UD3, parte 2, diap. 13 a 15 | `/viaje-de-un-paquete` |
| Subredes IPv4 | 3. Nivel de red y enrutamiento | UD3, parte 1, diap. 6 a 16 | `/subredes-ipv4` |
| DHCP paso a paso | 3. Nivel de red y enrutamiento | UD3, parte 1, diap. 11 | `/dhcp` |
| Tabla de rutas | 3. Nivel de red y enrutamiento | UD3, parte 2, diap. 7 a 9 | `/tabla-de-rutas` |
| TTL, ping y traceroute | 3. Nivel de red y enrutamiento | UD3, parte 2, diap. 9 a 12 | `/ttl-ping-traceroute` |
| NAT | 3. Nivel de red y enrutamiento | UD3, parte 2, diap. 11 | `/nat` |
| Conexión TCP paso a paso | 4. Transporte, aplicación y seguridad | UD4, parte 1, diap. 7 a 11 | `/tcp` |
| TCP o UDP | 4. Transporte, aplicación y seguridad | UD4, parte 1, diap. 9 a 13 | `/tcp-o-udp` |
| Puertos y sockets | 4. Transporte, aplicación y seguridad | UD4, parte 1, diap. 16 | `/puertos` |
| HTTP: petición y respuesta | 4. Transporte, aplicación y seguridad | UD4, parte 2, diap. 6 a 11 | `/http` |
| DNS paso a paso | 4. Transporte, aplicación y seguridad | UD4, parte 2, diap. 12 | `/dns` |
| Firewall y ACL | 4. Transporte, aplicación y seguridad | UD4, parte 2, diap. 14 a 16 | `/firewall` |
| IaaS, PaaS y SaaS | 5. Redes en la nube | UD5, diap. 5 a 8 | `/modelos-nube` |
| Diseña una VPC | 5. Redes en la nube | UD5, diap. 9 a 12 y 14 | `/vpc` |
| Alta disponibilidad y escalado | 5. Redes en la nube | UD5, diap. 13 | `/alta-disponibilidad` |

Todas comparten lo mismo:

- **Dos idiomas.** El selector de la cabecera cambia entre español e inglés.
- **ELI10.** Cada concepto tiene una etiqueta que abre una explicación «como si tuvieras 10 años», y
  un botón las muestra todas a la vez.
- **Paso a paso.** Las que cuentan un proceso avanzan con «Anterior» y «Siguiente».

### Qué hace cada una

- **Encapsulación.** Sigue una petición web capa a capa en el cliente y en el servidor: se ven los
  puertos, las direcciones IP y las direcciones MAC que se añaden y se retiran, junto a la
  correspondencia entre OSI y TCP/IP.
- **Codificación de línea.** Dibuja la señal de cualquier cadena de bits en NRZ, RZ y MLT-3, con
  4B/5B y el delimitador JK opcionales. Viene cargado con el ejemplo completo de clase.
- **Switch y tabla CAM.** Se envían tramas entre cuatro equipos y se ve cómo el switch aprende,
  cuándo inunda y cuándo reenvía por un solo puerto.
- **El viaje de un paquete.** Recorre el envío de PC A a un equipo de otra red o de la suya: decisión
  con la máscara, ARP, direcciones MAC que cambian en cada salto, direcciones IP que no cambian y TTL.
- **Subredes IPv4.** Se detalla en el apartado siguiente.
- **DHCP.** Los cuatro mensajes Discover, Offer, Request y ACK, y la configuración que recibe el
  equipo.
- **Tabla de rutas.** Tabla editable en la que se compara cada ruta bit a bit con el destino para ver
  cuál gana por prefijo más largo, cuándo se usa la ruta por defecto y cuándo no hay ruta.
- **TTL, ping y traceroute.** Se elige el TTL y el número de routers para ver dónde muere el paquete
  y qué mensaje ICMP vuelve; el modo traceroute lanza las sondas una a una.
- **NAT.** Tres equipos de casa salen a Internet por una única dirección pública; se ve cómo el
  router cambia las direcciones y rellena su tabla de traducción.
- **Conexión TCP.** El saludo en tres pasos y un envío de datos, con los números de secuencia y de
  confirmación calculados a partir de los valores iniciales que se elijan.
- **TCP o UDP.** El mismo mensaje por los dos protocolos, eligiendo qué trozos se pierden: TCP los
  reenvía y UDP deja huecos.
- **Puertos y sockets.** Varias aplicaciones abren conexiones a la vez y se ve cómo el puerto lleva
  cada respuesta a su programa.
- **HTTP.** Se elige método y recurso, y un servidor de prueba responde con el código de estado que
  corresponde. Incluye la comparación entre HTTP y HTTPS.
- **DNS.** Cómo un nombre se convierte en una dirección IP, la primera vez y cuando ya está guardado.
- **Firewall y ACL.** Lista de reglas editable y ordenable, con paquetes de prueba para ver cuál
  decide.
- **IaaS, PaaS y SaaS.** Qué gestiona el usuario y qué el proveedor en cada modelo.
- **Diseña una VPC.** Interruptores para el Internet Gateway, el NAT Gateway, las rutas y las reglas
  de seguridad, con el tráfico que pasa en cada caso.
- **Alta disponibilidad.** Instancias repartidas en zonas, fallos simulados y escalado automático.

## Ejercicios

En `/ejercicios` hay veintiún tipos de ejercicio con corrección automática, repartidos por unidad:

| Unidad | Ejercicios |
| --- | --- |
| 1 | Capas y encapsulación |
| 2 | Señal MLT-3, 4B/5B con inicio de trama, Qué hace el switch, Direcciones de una trama |
| 3 | Datos de una red, Dividir en subredes, ¿Entrega directa o puerta de enlace?, Mensajes de DHCP, Elegir la ruta, TTL y mensajes ICMP, Direcciones con NAT |
| 4 | ¿TCP o UDP?, Saludo en tres pasos, Puertos y sockets, Métodos y códigos de HTTP, Reglas de un firewall |
| 5 | IaaS, PaaS o SaaS, Direcciones de una VPC, Subredes públicas y privadas, Zonas de disponibilidad |

- **Números distintos cada vez.** Cada ejercicio se genera al azar y su solución se calcula con la
  misma lógica que usan las herramientas.
- **Corrección campo a campo.** Al comprobar se marca cada respuesta, se muestra la correcta y se
  explica la resolución paso a paso.
- **Enlace a la herramienta.** En los que es posible, un enlace abre ese mismo caso en su
  herramienta.
- **Ejercicios compartibles.** La dirección incluye el tipo y el número de ejercicio
  (`/ejercicios?tipo=split&semilla=1234`), así que toda la clase puede hacer exactamente el mismo.
- **Puntuación.** Se cuentan los aciertos al primer intento de cada tipo. Se guardan solo en el
  navegador del alumno.

Los generadores están en `src/lib/exercises.ts` y sus textos, en `src/lib/i18n/tools/exercises.ts`.

## Subredes IPv4

- **Los 32 bits a la vista.** La dirección, la máscara y la dirección de red aparecen bit a bit, con
  su valor decimal por octeto y un color para cada parte: red, subred y host.
- **Máscara arrastrable.** La frontera azul cambia el prefijo CIDR; la naranja toma bits prestados
  para dividir la red en subredes iguales. También responden a las flechas del teclado.
- **Bits que se pueden pulsar.** Cada bit de la dirección se invierte con un clic.
- **Resultados al instante.** Dirección de red, máscara, puerta de enlace habitual, rango de
  equipos, broadcast, número de equipos con su fórmula, tipo de dirección y clase histórica.
- **Lista de subredes.** Una franja y una tabla con todas las subredes; al pulsar una, la dirección
  se traslada a ella.
- **¿Entrega directa o por la puerta de enlace?** Escribe un destino y la herramienta explica si
  está en la misma red o si el paquete debe ir al router.

### Enlaces para compartir un ejercicio

El estado viaja en la URL, así que cualquier situación se puede enviar tal cual:

```
/subredes-ipv4?ip=192.168.20.77&prefijo=24&prestados=2&lang=es
```

| Parámetro | Significado |
| --- | --- |
| `ip` | Dirección IPv4 |
| `prefijo` | Prefijo CIDR de la red, de 0 a 32 |
| `prestados` | Bits prestados para subredes, de 0 a 8 y sin pasar de /30 |
| `lang` | Idioma: `es` o `en` |

## Desarrollo

Hace falta Node.js 22 o posterior.

```sh
npm install
npm run dev      # servidor de desarrollo
npm run check    # comprobación de tipos
npm test         # pruebas de la aritmética IPv4
npm run build    # sitio estático en build/
```

Está hecho con SvelteKit 2, Svelte 5, TypeScript y CSS sin frameworks. Se genera como sitio
estático, sin servidor.

### Estructura

| Ruta | Contenido |
| --- | --- |
| `src/lib/tools.ts` | Catálogo de herramientas: ruta, unidad y diapositivas de cada una |
| `src/lib/*.ts` | Lógica de cada herramienta, con sus pruebas en `*.test.ts` |
| `src/lib/i18n/es.ts`, `en.ts` | Textos comunes, títulos de las herramientas y textos de Subredes IPv4 |
| `src/lib/i18n/tools/` | Textos del resto de herramientas, con español e inglés en el mismo archivo |
| `src/lib/components/` | Piezas compartidas: cabecera de herramienta, pasos, ELI10, rejilla de bits, señal |
| `src/routes/` | Una carpeta por herramienta |

### Añadir una herramienta

1. Añádela al catálogo de `src/lib/tools.ts`, con su unidad y sus diapositivas.
2. Escribe su título y su resumen en `tools` dentro de `es.ts` y `en.ts`.
3. Crea sus textos en `src/lib/i18n/tools/<id>.ts`, incluidas las explicaciones ELI10.
4. Crea su página en `src/routes/<ruta>/+page.svelte`, empezando por `<ToolHeader id="..." />`.

### Cambiar o traducir textos

Los textos en inglés deben tener exactamente las mismas claves que los españoles; si falta alguna,
`npm run check` lo indica.

## Despliegue

Cloudflare Pages publica la rama `main` en cada push, con estos ajustes:

| Ajuste | Valor |
| --- | --- |
| Comando de compilación | `npm run build` |
| Directorio de salida | `build` |
