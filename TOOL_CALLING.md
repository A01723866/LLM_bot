# Tool Calling con LangChain

## ¿Qué es Tool Calling?

Tool calling (llamada a herramientas) es la capacidad de un modelo de lenguaje (LLM) para invocar funciones externas cuando necesita información o realizar acciones que están fuera de su conocimiento base.

## Flujo de trabajo

```
Usuario → Agente → LLM → Tool → Resultado → LLM → Respuesta
```

### Ejemplo paso a paso:

1. **Usuario pregunta**: "¿Qué productos de queso tienes?"

2. **Agente recibe** el mensaje y lo envía al LLM

3. **LLM analiza** la pregunta y decide que necesita usar la tool `query_products`

4. **LLM genera** los parámetros para la tool:
   ```json
   {
     "searchTerm": "queso",
     "inStock": true
   }
   ```

5. **Tool se ejecuta** con esos parámetros y consulta la base de datos

6. **Tool retorna** los resultados en formato JSON

7. **LLM procesa** los resultados y genera una respuesta en lenguaje natural

8. **Usuario recibe** la respuesta formateada

## Componentes de una Tool

### 1. Función de ejecución
```typescript
async (input) => {
  // Lógica de la tool
  const result = await database.query(input);
  return JSON.stringify(result);
}
```

### 2. Configuración
```typescript
{
  name: 'query_products',           // Nombre único de la tool
  description: 'Busca productos',   // Descripción para el LLM
  schema: z.object({                // Schema de validación
    searchTerm: z.string().optional()
  })
}
```

## Schema con Zod

Zod se usa para definir y validar los parámetros de entrada:

```typescript
z.object({
  // String opcional
  searchTerm: z.string().optional(),
  
  // Número con descripción
  minPrice: z.number().describe('Precio mínimo'),
  
  // Boolean con valor por defecto
  inStock: z.boolean().default(true),
  
  // Número con límites
  limit: z.number().min(1).max(100).default(10)
})
```

## Mejores prácticas

### 1. Descripciones claras
```typescript
// ❌ Malo
description: 'Busca cosas'

// ✅ Bueno
description: 'Busca productos en la base de datos por nombre, categoría, precio y disponibilidad'
```

### 2. Parámetros descriptivos
```typescript
// ❌ Malo
searchTerm: z.string()

// ✅ Bueno
searchTerm: z.string().describe('Término de búsqueda para nombre o descripción del producto')
```

### 3. Manejo de errores
```typescript
try {
  const result = await database.query(input);
  return JSON.stringify(result);
} catch (error) {
  return `Error: ${error.message}`;
}
```

### 4. Formato de respuesta consistente
```typescript
// Retornar siempre JSON estructurado
return JSON.stringify({
  total: results.length,
  productos: results
}, null, 2);
```

## Ejemplo completo

```typescript
const queryProductsTool = tool(
  async (input) => {
    // 1. Construir query
    let query = supabase
      .from('products')
      .select('*')
      .eq('is_active', true);
    
    // 2. Aplicar filtros
    if (input.searchTerm) {
      query = query.ilike('name', `%${input.searchTerm}%`);
    }
    
    // 3. Ejecutar query
    const { data, error } = await query;
    
    // 4. Manejar errores
    if (error) {
      return `Error: ${error.message}`;
    }
    
    // 5. Formatear respuesta
    return JSON.stringify({
      total: data.length,
      productos: data
    });
  },
  {
    name: 'query_products',
    description: 'Busca productos en la base de datos',
    schema: z.object({
      searchTerm: z.string().optional()
    })
  }
);
```

## Debugging

Para ver qué está haciendo el agente, puedes agregar logs:

```typescript
const queryProductsTool = tool(
  async (input) => {
    console.log('🔧 Tool llamada con:', input);
    
    const result = await database.query(input);
    
    console.log('✅ Tool retorna:', result);
    
    return JSON.stringify(result);
  },
  // ... configuración
);
```

## Recursos

- [LangChain Tools Documentation](https://js.langchain.com/docs/modules/agents/tools/)
- [Zod Documentation](https://zod.dev/)
- [OpenRouter API](https://openrouter.ai/docs)
