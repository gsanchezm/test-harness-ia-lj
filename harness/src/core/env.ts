import dotenv from 'dotenv';

// env.ts centraliza la configuracion del entorno como Singleton congelado.
// Es la unica fuente de BASE_URL y API_URL para todo el harness.
// quiet:true silencia el banner promocional de dotenv y mantiene limpia la salida.
dotenv.config({ quiet: true });

// Lee una variable obligatoria; usa el valor por defecto solo si esta ausente.
function readRequired(name: string, fallback: string): string {
  const value = process.env[name] ?? fallback;
  if (value.trim() === '') {
    throw new Error(`Environment variable ${name} must not be empty`);
  }
  return value;
}

// Interpreta banderas booleanas de entorno de forma tolerante.
function readBoolean(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }
  return ['1', 'true', 'yes', 'on'].includes(raw.trim().toLowerCase());
}

// Contrato de solo lectura del entorno del harness.
export interface Env {
  readonly baseUrl: string;
  readonly apiUrl: string;
  readonly headless: boolean;
  readonly ci: boolean;
}

// Instancia unica y congelada: no se puede mutar en tiempo de ejecucion.
export const env: Env = Object.freeze({
  baseUrl: readRequired('BASE_URL', 'https://omnipizza-frontend.onrender.com'),
  apiUrl: readRequired('API_URL', 'https://omnipizza-backend.onrender.com'),
  headless: readBoolean('HEADLESS', true),
  ci: readBoolean('CI', false),
});
