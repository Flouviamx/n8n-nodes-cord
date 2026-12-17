// The shape of each operation generated from the Cord API v1 (CORD-1189). Without imports, so the coverage test of
// the Cord repository can read the generated file without n8n.

export interface CampoGenerado {
	clave: string;
	etiqueta: string;
	tipo: 'texto' | 'numero' | 'entero' | 'booleano' | 'fecha' | 'opciones' | 'lista' | 'lista_texto';
	requerido: boolean;
	ayuda: string;
	opciones?: string[];
	/** The English name of each option whose API value is in Spanish. */
	etiquetas?: Record<string, string>;
	ref?: string;
	hijos?: CampoGenerado[];
}

export interface SalidaGenerada {
	clave: string;
	etiqueta: string;
	tipo: string;
	hijos?: SalidaGenerada[];
}

export interface AccionGenerada {
	id: string;
	recurso: string;
	nombre: string;
	tipo: 'create' | 'search' | 'get' | 'action';
	zapier: string | null;
	make: string | null;
	n8n: { recurso: string; operacion: string } | null;
	etiqueta: string;
	etiquetaMake: string;
	accionN8n: string;
	descripcion: string;
	metodo: string;
	ruta: string;
	paginacion: 'offset' | 'cursor' | null;
	/** A search that returns one result (a period with its close-out) instead of a list. */
	unico: boolean;
	idEnRuta: { clave: string; etiqueta: string; ref: string | null } | null;
	fijo: Record<string, string> | null;
	/** The header each field that is not in the body goes in, such as the unique key as Idempotency-Key. */
	cabeceras: Record<string, string> | null;
	campos: CampoGenerado[];
	luego: string | null;
	salida: SalidaGenerada[] | null;
	muestra: unknown;
}
