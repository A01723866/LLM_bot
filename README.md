# LLM Agent - Product Search

Agente de IA con LangChain que puede buscar productos en Supabase usando tool calling.

## 🚀 Características

- ✅ Búsqueda inteligente de productos usando lenguaje natural
- ✅ Filtros múltiples: precio, categoría, stock, proveedor
- ✅ Integración con Supabase
- ✅ Tool calling con LangChain
- ✅ Respuestas en lenguaje natural

## 📦 Instalación

```bash
npm install
```

## ⚙️ Configuración

Asegúrate de tener un archivo `.env` con las siguientes variables:

```env
SUPABASE_URL=tu_url_de_supabase
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
LLM_KEY=tu_api_key_de_openrouter
LLM_MODEL=openai/gpt-oss-safeguard-20b
```

## 🎯 Uso

### Ejecutar ejemplos predefinidos:
```bash
npm run examples
```

### Ejecutar con un mensaje personalizado:
```bash
npm run agent "¿Qué productos de pollo tienes?"
```

### Usar en tu código:
```typescript
import { runAgent } from './agent';

const response = await runAgent('Busca productos de queso');
console.log(response);
```

## 🛠️ Tool: query_products

La tool `query_products` permite buscar productos con los siguientes filtros:

| Parámetro | Tipo | Descripción |
|-----------|------|-------------|
| `searchTerm` | string | Busca en nombre o descripción del producto |
| `categoryName` | string | Filtra por nombre de categoría |
| `minPrice` | number | Precio mínimo del producto |
| `maxPrice` | number | Precio máximo del producto |
| `supplierId` | number | ID del proveedor |
| `inStock` | boolean | Solo productos con stock disponible |
| `limit` | number | Número máximo de resultados (default: 10) |

## 💬 Ejemplos de consultas

### Búsqueda simple
```bash
npm run agent "¿Qué productos de limón tienes disponibles?"
```

### Filtro por precio
```bash
npm run agent "Muéstrame productos que cuesten menos de 100 pesos"
```

### Filtro por stock
```bash
npm run agent "¿Qué productos hay en stock?"
```

### Búsqueda por categoría
```bash
npm run agent "Busca productos de la categoría lácteos"
```

### Consulta compleja
```bash
npm run agent "Necesito productos de aves entre 50 y 150 pesos con stock disponible"
```

## 📁 Estructura del proyecto

```
LLM/
├── src/
│   ├── agent.ts       # Configuración del agente y tool
│   ├── index.ts       # Punto de entrada simple
│   ├── examples.ts    # Ejemplos de uso
│   └── types.ts       # Tipos TypeScript
├── .env               # Variables de entorno
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Tecnologías

- **LangChain**: Framework para aplicaciones LLM
- **OpenRouter**: API para modelos LLM
- **Supabase**: Base de datos PostgreSQL
- **TypeScript**: Lenguaje de programación
- **Zod**: Validación de schemas
