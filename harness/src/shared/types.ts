// types.ts contiene solo tipos genericos y reutilizables del harness.
// Los tipos de entidades especificas se definen tras el descubrimiento
// registrado en TEST_PLAN.md, no aqui.

// Metodos HTTP que pueden usar los clientes de API.
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// Objeto JSON generico para cuerpos de peticion o respuesta sin forma conocida.
export type JsonObject = Record<string, unknown>;
