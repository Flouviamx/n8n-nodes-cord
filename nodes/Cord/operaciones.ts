// The operations written by hand, before the generated ones. Without imports, so the coverage test of the Cord
// repository can read them without n8n.
export type Operation = { name: string; value: string; action: string; method: 'GET' | 'POST' | 'PATCH' | 'DELETE'; url: string; body?: Record<string, string>; list?: boolean };

export const clientOperations: Operation[] = [
	{ name: 'Create', value: 'create', action: 'Create a client', method: 'POST', url: '/clientes' },
	{ name: 'Get', value: 'get', action: 'Get a client', method: 'GET', url: '=/clientes/{{$parameter.clientId}}' },
	{ name: 'Search', value: 'search', action: 'Search clients', method: 'GET', url: '/clientes', list: true },
	{ name: 'Update', value: 'update', action: 'Update a client', method: 'PATCH', url: '=/clientes/{{$parameter.clientId}}' },
];

export const quoteOperations: Operation[] = [
	{ name: 'Create', value: 'create', action: 'Create a quote', method: 'POST', url: '/cotizaciones' },
	{ name: 'Get', value: 'get', action: 'Get a quote', method: 'GET', url: '=/cotizaciones/{{$parameter.quoteId}}' },
	{ name: 'Mark as Paid', value: 'paid', action: 'Mark a quote as paid', method: 'POST', url: '=/cotizaciones/{{$parameter.quoteId}}', body: { action: 'mark_paid' } },
	{ name: 'Search', value: 'search', action: 'Search quotes', method: 'GET', url: '/cotizaciones', list: true },
	{ name: 'Send', value: 'send', action: 'Send a quote', method: 'POST', url: '=/cotizaciones/{{$parameter.quoteId}}', body: { action: 'send' } },
];

export const taskOperations: Operation[] = [{ name: 'Create', value: 'create', action: 'Create a task', method: 'POST', url: '/tareas' }];

/** Each operation written by hand, as `resource.operation`. */
export const OPERACIONES_A_MANO: string[] = [
	...clientOperations.map((o) => `client.${o.value}`),
	...quoteOperations.map((o) => `quote.${o.value}`),
	...taskOperations.map((o) => `task.${o.value}`),
];
