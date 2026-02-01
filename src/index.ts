import { runAgent } from './agent';

// Ejemplos de uso
async function main() {
  // Ejemplo 1: Búsqueda simple
  await runAgent('¿Qué productos de limón tienes disponibles?');

  // Ejemplo 2: Búsqueda con filtro de precio
  await runAgent('Muéstrame productos que cuesten menos de 50 pesos');

  // Ejemplo 3: Búsqueda con stock
  await runAgent('¿Qué productos hay en stock?');
}

main().catch(console.error);
