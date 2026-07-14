# NVIDIA NIM Client - Playground de Chat Interactivo

Este proyecto es una aplicación web local diseñada para probar de forma rápida, segura e interactiva los modelos del catálogo de **NVIDIA NIM** utilizando una clave de API de NVIDIA (`nvapi-...`).

La aplicación cuenta con un servidor backend en Node.js que actúa como proxy para evitar problemas de CORS en el navegador y proteger las credenciales, y un frontend con un diseño moderno optimizado en modo oscuro con la estética oficial de NVIDIA.

---

## 🚀 Características

- **Diseño Estilo NVIDIA**: Interfaz moderna en modo oscuro, acentos en verde NVIDIA (`#76B900`), diseño *glassmorphism* y animaciones sutiles.
- **Buscador Dinámico de Modelos**: Permite filtrar y seleccionar fácilmente entre los más de 120 modelos disponibles de NVIDIA NIM (como Llama 3, Gemma, Mixtral, Nemotron o DeepSeek).
- **Streaming de Respuestas**: Las respuestas se generan en tiempo real palabra a palabra (Server-Sent Events) para una experiencia fluida.
- **Renderizado de Markdown y Resaltado de Código**: Los fragmentos de código e instrucciones se formatean automáticamente con sintaxis coloreada (Prism.js) y cuentan con un botón para **"Copiar"** al portapapeles.
- **Configuración Avanzada**:
  - Prompt del Sistema personalizable para dar instrucciones o un rol al modelo.
  - Slider de Temperatura para ajustar el nivel de creatividad.
  - Slider de Tokens Máximos para limitar la extensión de la respuesta.
- **Seguridad**: La API Key nunca se expone en las solicitudes del lado del cliente; se almacena de forma segura en el servidor local.

---

## 🛠️ Requisitos e Instalación

Para ejecutar este proyecto de forma local necesitas tener instalado **Node.js** (versión 18 o superior recomendada).

1. Clona el repositorio (o descarga los archivos) en tu máquina local.
2. Abre una terminal en el directorio del proyecto.
3. Instala las dependencias necesarias:
   ```bash
   npm install
   ```

---

## ⚙️ Configuración

1. Duplica el archivo de plantilla `.env.example` y renómbralo a `.env`:
   - En Windows (PowerShell):
     ```powershell
     cp .env.example .env
     ```
   - En macOS / Linux:
     ```bash
     cp .env.example .env
     ```
2. Abre el archivo `.env` en tu editor de código favorito e inyecta tu clave de API de NVIDIA:
   ```env
   NVIDIA_API_KEY=nvapi-TU_CLAVE_DE_API_DE_NVIDIA
   PORT=3000
   ```

---

## 💻 Comandos de Uso

### 1. Probar la API Key en Consola
Puedes validar rápidamente que tu clave de API sea correcta y listar los primeros modelos activos ejecutando:
```bash
npm test
```

### 2. Iniciar el Servidor de Chat
Para arrancar el servidor Express y el playground web interactivo:
```bash
npm start
```

Una vez que se inicie, abre tu navegador e ingresa a:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 📁 Estructura del Proyecto

```text
├── public/                 # Archivos estáticos del frontend
│   ├── index.html          # Estructura de la aplicación
│   ├── style.css           # Estilos personalizados (Modo oscuro NVIDIA)
│   └── app.js              # Lógica de chat, UI y streaming
├── .env                    # Variables de entorno privadas (Ignorado por Git)
├── .env.example            # Plantilla para configurar las variables de entorno
├── .gitignore              # Lista de exclusiones para Git
├── package.json            # Configuración de dependencias y scripts de Node.js
├── server.js               # Servidor local Node.js (Proxy API y Streaming)
├── test-api.js             # Script de validación por consola
└── README.md               # Documentación general (este archivo)
```

---

## 🔒 Seguridad
Este proyecto está configurado con un archivo `.gitignore` que evita la subida accidental de tu archivo `.env` o la carpeta `node_modules` al control de versiones de Git. **Tu clave API siempre se mantiene de forma privada y local en tu máquina.**

---
*Desarrollado con ❤️ para experimentar y potenciar el uso de NVIDIA Inference Microservices (NIM).*
