import { config } from 'dotenv';
import { ChatOpenAI } from '@langchain/openai';
import { tool } from '@langchain/core/tools';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';

// Cargar variables de entorno
config();

// Validar variables de entorno
if (!process.env.SUPABASE_URL) {
  throw new Error('SUPABASE_URL no está definida en .env');
}
if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('SUPABASE_SERVICE_ROLE_KEY no está definida en .env');
}
if (!process.env.LLM_KEY) {
  throw new Error('LLM_KEY no está definida en .env');
}

// Inicializar Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Tool para buscar productos
const queryProductsTool = tool(
  async (input) => {
    try {
      // Construir query base
      let query = supabase
        .from('products')
        .select(`
          id,
          name,
          sku,
          price_current,
          currency,
          stock,
          uom_code,
          main_image_url,
          is_active,
          supplier:suppliers!inner(
            org:organizations!inner(
            name,
            description
            )
          ),
          parent_product:parent_product!inner(
            name
          )
        `)
        .eq('is_active', true);

      // Aplicar filtros según los parámetros
        {
        if (input.searchTerm) {
          query = query.or(`name.ilike.%${input.searchTerm}%,description.ilike.%${input.searchTerm}%`);
        }

        if (input.categoryName) {
          query = query.ilike('parent_product.name', `%${input.categoryName}%`);
        }

        if (input.minPrice !== undefined) {
          query = query.gte('price_current', input.minPrice);
        }

        if (input.maxPrice !== undefined) {
          query = query.lte('price_current', input.maxPrice);
        }

        if (input.supplierId) {
          query = query.eq('supplier_id', input.supplierId);
        }

        if (input.supplierName) {
          query = query.ilike('supplier.org.name', `%${input.supplierName}%`);
        }

        if (input.inStock) {
          query = query.gt('stock', 0);
        }
      }

      // Limitar resultados
      query = query.limit(input.limit || 10);

      const { data, error } = await query;

      if (error) {
        return `Error al buscar productos: ${error.message}`;
      }

      if (!data || data.length === 0) {
        return 'No se encontraron productos con los criterios especificados.';
      }

      // Formatear resultados
      const results = data.map((product: any) => ({
        id: product.id,
        nombre: product.name,
        descripcion: product.description,
        sku: product.sku,
        precio: `${product.price_current} ${product.currency}`,
        stock: product.stock,
        unidad: product.uom_code,
        tamañoPaquete: product.package_size,
        proveedor: product.supplier?.org?.name || 'N/A',
        descripcionProveedor: product.supplier?.org?.description || 'N/A',
        categoria: product.parent_product?.name || 'Sin categoría',
        imagen: product.main_image_url
      }));

      return JSON.stringify({
        total: results.length,
        productos: results
      }, null, 2);

    } catch (error) {
      return `Error inesperado: ${error instanceof Error ? error.message : 'Error desconocido'}`;
    }
  },
  {
    name: 'query_products',
    description: 'Busca y filtra productos en la base de datos. Puedes buscar por nombre, categoría, rango de precios, proveedor y disponibilidad en stock.',
    schema: z.object({
      searchTerm: z.string().optional().describe('Término de búsqueda para nombre o descripción del producto'),
      categoryName: z.string().optional().describe('Nombre de la categoría para filtrar productos, siempre busca en singular ejemplo "fruta" no "frutas"'),
      minPrice: z.number().optional().describe('Precio mínimo del producto'),
      maxPrice: z.number().optional().describe('Precio máximo del producto'),
      supplierId: z.number().optional().describe('ID del proveedor para filtrar productos'),
      supplierName: z.string().optional().describe('Nombre del proveedor para filtrar productos, o encontrar un proveedor por nombre'),
      inStock: z.boolean().optional().describe('Si es true, solo muestra productos con stock disponible'),
      limit: z.number().optional().default(10).describe('Número máximo de resultados a retornar (default: 10)')
    })
  }
);

// Crear el modelo LLM
const model = new ChatOpenAI({
  modelName: process.env.LLM_MODEL,
  apiKey: process.env.LLM_KEY,
  configuration: {
    baseURL: 'https://openrouter.ai/api/v1'
  },
  temperature: 0.7,
  maxTokens: 1000
});

// Crear el agente
const agent = createReactAgent({
  llm: model,
  tools: [queryProductsTool]
});

// Función para ejecutar el agente
export async function runAgent(userMessage: string) {
  console.log('\n🤖 Usuario:', userMessage);
  console.log('\n⏳ Procesando...\n');

  const response = await agent.invoke({
    messages: [{ role: 'user', content: userMessage }]
  });

  // Obtener el último mensaje del agente
  const lastMessage = response.messages[response.messages.length - 1];
  
  console.log('🤖 Agente:', lastMessage.content);
  console.log('\n---\n');

  //console.log(response);

  return lastMessage.content;
}

// Ejecutar si es el archivo principal
if (import.meta.url === `file://${process.argv[1]}`) {
  const testMessage = process.argv.slice(2).join(' ') || '¿Qué productos de limón tienes disponibles?';
  runAgent(testMessage).catch(console.error);
}
