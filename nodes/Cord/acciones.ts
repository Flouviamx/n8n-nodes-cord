import type {
	IDataObject,
	IHttpRequestMethods,
	INodeProperties,
	INodePropertyOptions,
	INodePropertyRouting,
} from 'n8n-workflow';
import { ACCIONES } from './acciones.generated';
import type { AccionGenerada, CampoGenerado } from './acciones-tipos';

export type { AccionGenerada, CampoGenerado, SalidaGenerada } from './acciones-tipos';

// The operations generated from the Cord API v1 (CORD-1189). Each one is built from its description in
// acciones.generated.ts, which `npm run conectores` writes in the Cord repository. They only exist in version 2.

type DeN8n = AccionGenerada & { n8n: { recurso: string; operacion: string } };

const deN8n = ACCIONES.filter((a): a is DeN8n => a.n8n !== null);
const A_MANO = ['client', 'quote', 'task'];
const MENORES = new Set(['a', 'an', 'and', 'or', 'of', 'the', 'with', 'by', 'for', 'to', 'in', 'on']);

/** n8n shows labels in title case. */
const titulo = (texto: string) =>
	texto
		.split(' ')
		.map((p, i) => (i > 0 && MENORES.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
		.join(' ');

/** n8n ends a description with a period only when it has more than one sentence. */
const descripcion = (texto: string) => (/[.!?]\s/.test(texto.trim()) ? texto.trim() : texto.trim().replace(/\.$/, ''));

const etiquetaDeOpcion = (v: string) => {
	const texto = v.replace(/_/g, ' ');
	return texto.charAt(0).toUpperCase() + texto.slice(1);
};

const nombreDeOperacion = (operacion: string) => titulo(operacion.replace(/([A-Z])/g, ' $1').trim());
const idDe = (a: DeN8n) => `${a.n8n.recurso}Id`;
const dondeSeVe = (a: DeN8n) => ({ show: { resource: [a.n8n.recurso], operation: [a.n8n.operacion], '@version': [2] } });
const opcionesDe = (valores: string[], etiquetas: Record<string, string> = {}): INodePropertyOptions[] =>
	valores.map((v) => ({ name: etiquetas[v] ?? etiquetaDeOpcion(v), value: v })).sort((x, y) => x.name.localeCompare(y.name));

function valorQueSeEnvia(c: CampoGenerado): string | undefined {
	if (c.tipo === 'fecha') return '={{ $value ? String($value).slice(0, 10) : $value }}';
	if (c.tipo === 'lista') return '={{ ($value.item || []).map((i) => Object.fromEntries(Object.entries(i).filter(([, v]) => v !== "" && v !== null && v !== undefined))) }}';
	if (c.tipo === 'lista_texto') return '={{ String($value).split(",").map((s) => s.trim()).filter((s) => s) }}';
	return undefined;
}

/** The field as n8n draws it, without where it shows or what it sends. */
function campo(c: CampoGenerado): INodeProperties {
	const base = { displayName: titulo(c.etiqueta), name: c.clave };
	const ayuda = c.tipo === 'lista_texto' ? `${c.ayuda} Separate them with commas.` : c.ayuda;
	const texto = { description: descripcion(ayuda) };
	switch (c.tipo) {
		case 'numero':
			return { ...base, ...texto, type: 'number', default: 0 };
		case 'entero':
			return { ...base, ...texto, type: 'number', typeOptions: { numberPrecision: 0 }, default: 0 };
		case 'booleano':
			return { ...base, ...texto, type: 'boolean', default: false };
		case 'fecha':
			return { ...base, ...texto, type: 'dateTime', default: '' };
		case 'opciones': {
			const opciones = opcionesDe(c.opciones ?? [], c.etiquetas);
			return { ...base, type: 'options', options: opciones, default: opciones[0]?.value ?? '' };
		}
		case 'lista':
			return {
				...base,
				placeholder: 'Add Item',
				type: 'fixedCollection',
				typeOptions: { multipleValues: true },
				default: {},
				options: [{ name: 'item', displayName: 'Item', values: (c.hijos ?? []).map(campo) }],
			};
		default:
			return { ...base, ...texto, type: 'string', default: '' };
	}
}

const enCabecera = (a: DeN8n, c: CampoGenerado) => Object.values(a.cabeceras ?? {}).includes(c.clave);

function conEnvio(a: DeN8n, c: CampoGenerado): INodeProperties {
	// A field that travels as a header, such as the unique key, is sent by the request of the operation.
	if (enCabecera(a, c)) return campo(c);
	const value = valorQueSeEnvia(c);
	return {
		...campo(c),
		routing: { send: { type: a.metodo === 'GET' ? 'query' : 'body', property: c.clave, ...(value ? { value } : {}) } },
	};
}

function routing(a: DeN8n): INodePropertyRouting {
	const url = a.idEnRuta ? `=${a.ruta.replace(`{${a.idEnRuta.clave}}`, `{{$parameter.${idDe(a)}}}`)}` : a.ruta;
	const headers = a.cabeceras
		? Object.fromEntries(Object.entries(a.cabeceras).map(([nombre, clave]) => [nombre, `={{$parameter.${clave}}}`]))
		: null;
	const request = {
		method: a.metodo as IHttpRequestMethods,
		url,
		...(headers ? { headers } : {}),
		...(a.fijo ? { body: a.fijo as IDataObject } : {}),
	};
	const output = { postReceive: [{ type: 'rootProperty' as const, properties: { property: 'data' } }] };
	if (a.tipo !== 'search' || a.unico) return { request, output };
	const pagination =
		a.paginacion === 'cursor'
			? {
					type: 'generic' as const,
					properties: {
						continue: '={{ !!$response.body.meta?.next_cursor }}',
						request: { qs: { cursor: '={{ $response.body.meta.next_cursor }}' } },
					},
				}
			: {
					type: 'offset' as const,
					properties: { limitParameter: 'limit', offsetParameter: 'offset', pageSize: 100, type: 'query' as const },
				};
	return { request, operations: { pagination }, output };
}

/** The generated operations of a resource, as options of its Operation field. */
export const operacionesGeneradas = (recurso: string): INodePropertyOptions[] =>
	deN8n
		.filter((a) => a.n8n.recurso === recurso)
		.map((a) => ({ name: nombreDeOperacion(a.n8n.operacion), value: a.n8n.operacion, action: a.accionN8n, description: descripcion(a.descripcion), routing: routing(a) }));

/** The resources that only exist with the generated operations. */
export const RECURSOS_GENERADOS: INodePropertyOptions[] = [...new Set(deN8n.map((a) => a.n8n.recurso))]
	.filter((r) => !A_MANO.includes(r))
	.map((r) => ({ name: deN8n.find((a) => a.n8n.recurso === r)!.nombre, value: r }));

function propiedadesDe(a: DeN8n): INodeProperties[] {
	const requeridos = a.campos.filter((c) => c.requerido).map((c) => ({ ...conEnvio(a, c), required: true, displayOptions: dondeSeVe(a) }));
	const opcionales = a.campos.filter((c) => !c.requerido);
	const busqueda = a.tipo === 'search';
	const coleccion: INodeProperties[] = opcionales.length
		? [
				{
					displayName: busqueda ? 'Filters' : 'Additional Fields',
					name: `${a.n8n.recurso}${nombreDeOperacion(a.n8n.operacion).replace(/ /g, '')}Fields`,
					type: 'collection',
					placeholder: busqueda ? 'Add Filter' : 'Add Field',
					default: {},
					displayOptions: dondeSeVe(a),
					options: opcionales.map((c) => conEnvio(a, c)).sort((x, y) => x.displayName.localeCompare(y.displayName)),
				},
			]
		: [];
	const lista: INodeProperties[] = busqueda && !a.unico
		? [
				{
					displayName: 'Return All',
					name: 'returnAll',
					type: 'boolean',
					default: false,
					description: 'Whether to return all results or only up to a given limit',
					displayOptions: dondeSeVe(a),
					routing: { send: { paginate: '={{ $value }}' } },
				},
				{
					displayName: 'Limit',
					name: 'limit',
					type: 'number',
					typeOptions: { minValue: 1, maxValue: 200 },
					default: 50,
					description: 'Max number of results to return',
					displayOptions: { show: { ...dondeSeVe(a).show, returnAll: [false] } },
					routing: { send: { type: 'query', property: 'limit' } },
				},
			]
		: [];
	return [...requeridos, ...coleccion, ...lista];
}

/** The Operation field of each generated resource, the ID of each operation that needs one, and every field. */
export function propiedadesGeneradas(): INodeProperties[] {
	const operaciones: INodeProperties[] = RECURSOS_GENERADOS.map((r) => {
		const opciones = operacionesGeneradas(String(r.value)).sort((x, y) => x.name.localeCompare(y.name));
		return {
			displayName: 'Operation',
			name: 'operation',
			type: 'options',
			noDataExpression: true,
			default: String(opciones[0].value),
			displayOptions: { show: { resource: [r.value], '@version': [2] } },
			options: opciones,
		};
	});
	const ids: INodeProperties[] = [...new Set(deN8n.filter((a) => a.idEnRuta).map((a) => a.n8n.recurso))].map((recurso) => {
		const conId = deN8n.filter((a) => a.idEnRuta && a.n8n.recurso === recurso);
		return {
			displayName: conId[0].idEnRuta!.etiqueta,
			name: idDe(conId[0]),
			type: 'string',
			default: '',
			required: true,
			description:
				recurso === 'workflow'
					? 'A published, active workflow with the "You run it" trigger. Copy its ID from the address of the workflow in Cord.'
					: `The ID of the ${conId[0].nombre.toLowerCase()}, from a Cord trigger or a search`,
			displayOptions: { show: { resource: [recurso], operation: conId.map((a) => a.n8n.operacion), '@version': [2] } },
		};
	});
	return [...operaciones, ...ids, ...deN8n.flatMap(propiedadesDe)];
}
