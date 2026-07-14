import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.NVIDIA_API_KEY;
if (!apiKey) {
  console.error("Error: NVIDIA_API_KEY no encontrada en el archivo .env");
  process.exit(1);
}

console.log("Probando conexión con NVIDIA API...");
console.log("API Key:", apiKey.substring(0, 15) + "...");

async function testConnection() {
  try {
    // 1. Probar listado de modelos
    console.log("\n1. Obteniendo lista de modelos disponibles...");
    const modelsResponse = await fetch("https://integrate.api.nvidia.com/v1/models", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Accept": "application/json"
      }
    });

    if (!modelsResponse.ok) {
      const errorText = await modelsResponse.text();
      throw new Error(`Error en endpoint /models: Status ${modelsResponse.status} - ${errorText}`);
    }

    const modelsData = await modelsResponse.json();
    console.log(`Conexión exitosa. Se encontraron ${modelsData.data?.length || 0} modelos.`);
    
    // Mostrar algunos modelos
    if (modelsData.data && modelsData.data.length > 0) {
      console.log("Primeros 5 modelos disponibles:");
      modelsData.data.slice(0, 5).forEach(m => console.log(` - ${m.id}`));
    }

    // Seleccionar un modelo para la prueba de chat
    const testModel = modelsData.data?.find(m => m.id.includes("llama-3.1-8b-instruct") || m.id.includes("llama3-8b"))?.id || 
                      modelsData.data?.[0]?.id || "meta/llama3-8b-instruct";
    
    console.log(`\n2. Probando generación de chat con el modelo: ${testModel}...`);
    
    const chatResponse = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: testModel,
        messages: [
          { role: "user", content: "¡Hola! Di 'Conexión exitosa con NVIDIA NIM' y explícame en una línea qué eres." }
        ],
        max_tokens: 100,
        temperature: 0.5
      })
    });

    if (!chatResponse.ok) {
      const errorText = await chatResponse.text();
      throw new Error(`Error en endpoint /chat/completions: Status ${chatResponse.status} - ${errorText}`);
    }

    const chatData = await chatResponse.json();
    console.log("\nRespuesta recibida correctamente:");
    console.log("-----------------------------------------");
    console.log(chatData.choices?.[0]?.message?.content);
    console.log("-----------------------------------------");
    console.log("\n¡Prueba completada con éxito!");

  } catch (error) {
    console.error("\nError durante la prueba:");
    console.error(error.message);
    process.exit(1);
  }
}

testConnection();
