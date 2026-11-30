# Fundamentos de Redes: herramientas visuales

Herramientas interactivas para que el alumnado de Fundamentos de Redes vea cómo funciona una red
cambiando valores y observando el resultado. Todo está disponible en español y en inglés.

**Pruébalo:** https://subredes-ipv4.pages.dev

> **English summary.** Interactive visual tools for a Computer Networks course. The first one is an
> IPv4 subnet visualiser: drag the mask bit by bit and watch the network address, broadcast,
> gateway and subnets change. The interface is available in Spanish and English, and every concept
> has an "explain it like I'm 10" note. Jump to [Development](#desarrollo) for setup.

![Visualizador de subredes IPv4 con dos explicaciones ELI10 abiertas](docs/subredes-ipv4.png)

## Herramientas

| Herramienta | Tema | Ruta |
| --- | --- | --- |
| Subredes IPv4 | Unidad 3: nivel de red | `/subredes-ipv4` |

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
- **ELI10.** Cada concepto tiene una etiqueta que abre una explicación «como si tuvieras 10 años»,
  todas con la misma analogía: la red es una calle y cada equipo, una casa.
- **Dos idiomas.** El selector de la cabecera cambia entre español e inglés.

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
| `src/lib/ipv4.ts` | Aritmética IPv4: máscaras, subredes y clasificación de direcciones |
| `src/lib/i18n/` | Textos en español (`es.ts`) y en inglés (`en.ts`), incluidas las explicaciones ELI10 |
| `src/lib/components/` | Rejilla de bits y componentes de ELI10 |
| `src/lib/tools.ts` | Catálogo de herramientas que aparece en la portada |
| `src/routes/` | Una carpeta por herramienta |

### Añadir una herramienta

1. Crea su página en `src/routes/<ruta>/+page.svelte`.
2. Añádela al catálogo de `src/lib/tools.ts`.
3. Escribe su título, resumen y unidad en `tools` dentro de `es.ts` y `en.ts`.

### Cambiar o traducir textos

Todos los textos están en `src/lib/i18n/es.ts`. El archivo `en.ts` debe tener exactamente las mismas
claves; si falta alguna, `npm run check` lo indica.

## Despliegue

Cloudflare Pages publica la rama `main` en cada push, con estos ajustes:

| Ajuste | Valor |
| --- | --- |
| Comando de compilación | `npm run build` |
| Directorio de salida | `build` |
