import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Cargar variables de entorno
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY;

if (!NVIDIA_API_KEY) {
  console.error("Error: NVIDIA_API_KEY no configurado en el archivo .env");
  process.exit(1);
}

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos estáticos de la interfaz
app.use(express.static(path.join(__dirname, 'public')));

// Endpoint para obtener los modelos de NVIDIA
app.get('/api/models', async (req, res) => {
  try {
    const response = await fetch("https://integrate.api.nvidia.com/v1/models", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${NVIDIA_API_KEY}`,
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: `NVIDIA API error: ${errorText}` });
    }

    const data = await response.json();
    
    // Filtrar o retornar todos los modelos. 
    // Podemos ordenar los modelos alfabéticamente para mayor facilidad de uso
    if (data.data) {
      data.data.sort((a, b) => a.id.localeCompare(b.id));
    }
    
    res.json(data);
  } catch (error) {
    console.error("Error al listar modelos:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// Endpoint para chat completions (con soporte para streaming)
app.post('/api/chat', async (req, res) => {
  const { model, messages, temperature, max_tokens, stream = true } = req.body;

  if (!model || !messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Faltan campos obligatorios: model y messages" });
  }

  try {
    const payload = {
      model,
      messages,
      temperature: temperature !== undefined ? Number(temperature) : 0.7,
      max_tokens: max_tokens !== undefined ? Number(max_tokens) : 1024,
      stream
    };

    const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${NVIDIA_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: `NVIDIA API error: ${errorText}` });
    }

    // Configurar respuesta de Express según si se solicita stream o no
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Leer el stream del response body usando la API del lector estándar
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        res.write(chunk);
      }

      res.end();
    } else {
      const data = await response.json();
      res.json(data);
    }
  } catch (error) {
    console.error("Error al procesar chat completion:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal Server Error", details: error.message });
    } else {
      res.end();
    }
  }
});

// Arrancar el servidor
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` Servidor corriendo en: http://localhost:${PORT}`);
  console.log(` Listo para probar la API de NVIDIA NIM`);
  console.log(`==================================================`);
});
