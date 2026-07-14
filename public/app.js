// Elementos del DOM
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const modelSelect = document.getElementById('model-select');
const modelSearch = document.getElementById('model-search');
const modelCount = document.getElementById('model-count');
const systemPrompt = document.getElementById('system-prompt');
const temperatureInput = document.getElementById('temperature');
const temperatureVal = document.getElementById('temperature-val');
const maxTokensInput = document.getElementById('max-tokens');
const maxTokensVal = document.getElementById('max-tokens-val');
const clearChatBtn = document.getElementById('clear-chat-btn');
const activeModelName = document.getElementById('active-model-name');
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const btnSend = document.getElementById('btn-send');

// Sidebar toggle para móviles
const sidebar = document.getElementById('sidebar');
const openSidebarBtn = document.getElementById('open-sidebar-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');

// Modal de Info
const infoBtn = document.getElementById('info-btn');
const infoModal = document.getElementById('info-modal');
const closeModalBtn = document.querySelector('.close-modal-btn');

// Variables de Estado
let allModels = [];
let filteredModels = [];
let conversationHistory = [];
let isGenerating = false;

// Configurar marked para seguridad e interpretación de saltos de línea
marked.setOptions({
  breaks: true,
  gfm: true
});

// Inicialización de la Aplicación
document.addEventListener('DOMContentLoaded', () => {
  fetchModels();
  setupEventListeners();
  autoResizeTextarea();
});

// Obtener Modelos desde el Servidor
async function fetchModels() {
  updateStatus('loading', 'Cargando modelos...');
  try {
    const response = await fetch('/api/models');
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    const data = await response.json();
    allModels = data.data || [];
    
    // Filtrar para mostrar principalmente modelos de lenguaje de chat o instruct
    // (algunos modelos pueden ser de embeddings o imágenes, pero listamos todo permitiendo buscar)
    filteredModels = [...allModels];
    
    populateModelSelect(filteredModels);
    updateStatus('connected', 'Conectado a NVIDIA NIM');
    
    // Seleccionar un modelo por defecto óptimo si está en la lista
    const defaultModel = allModels.find(m => m.id.includes("llama-3.1-8b-instruct")) || 
                         allModels.find(m => m.id.includes("llama")) || 
                         allModels[0];
                         
    if (defaultModel) {
      modelSelect.value = defaultModel.id;
      activeModelName.textContent = defaultModel.id;
    }
  } catch (error) {
    console.error("Error al obtener modelos:", error);
    updateStatus('error', 'Error al conectar con la API');
    modelSelect.innerHTML = '<option value="">Error al cargar modelos</option>';
  }
}

// Llenar el Select de Modelos
function populateModelSelect(models) {
  modelSelect.innerHTML = '';
  if (models.length === 0) {
    modelSelect.innerHTML = '<option value="">No se encontraron modelos</option>';
    modelCount.textContent = '0 modelos encontrados';
    return;
  }
  
  models.forEach(model => {
    const option = document.createElement('option');
    option.value = model.id;
    option.textContent = model.id;
    modelSelect.appendChild(option);
  });
  
  modelCount.textContent = `${models.length} modelos encontrados`;
}

// Actualizar indicador de estado
function updateStatus(state, message) {
  statusDot.className = 'status-dot';
  statusDot.classList.add(state);
  statusText.textContent = message;
  
  const modalStatus = document.getElementById('modal-status-text');
  if (modalStatus) {
    modalStatus.textContent = message;
    if (state === 'connected') {
      modalStatus.className = 'info-value text-nvidia';
    } else if (state === 'loading') {
      modalStatus.className = 'info-value';
      modalStatus.style.color = '#eab308';
    } else {
      modalStatus.className = 'info-value';
      modalStatus.style.color = '#ef4444';
    }
  }
}

// Configurar Manejadores de Eventos
function setupEventListeners() {
  // Buscar modelos
  modelSearch.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    filteredModels = allModels.filter(m => m.id.toLowerCase().includes(query));
    populateModelSelect(filteredModels);
  });
  
  // Cambiar modelo activo
  modelSelect.addEventListener('change', (e) => {
    const selected = e.target.value;
    activeModelName.textContent = selected || 'Selecciona un modelo...';
  });

  // Actualizar valores de sliders
  temperatureInput.addEventListener('input', (e) => {
    temperatureVal.textContent = e.target.value;
  });

  maxTokensInput.addEventListener('input', (e) => {
    maxTokensVal.textContent = e.target.value;
  });

  // Limpiar chat
  clearChatBtn.addEventListener('click', () => {
    if (confirm('¿Estás seguro de que quieres borrar el historial de chat?')) {
      clearChat();
    }
  });

  // Enviar formulario de chat
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleMessageSubmit();
  });

  // Ajustar tamaño del input con Shift+Enter
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.dispatchEvent(new Event('submit'));
    }
  });

  // Chips de sugerencias
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chatInput.value = chip.textContent;
      chatInput.focus();
      // Ajustar altura automáticamente al cargar sugerencia
      chatInput.style.height = 'auto';
      chatInput.style.height = chatInput.scrollHeight + 'px';
    });
  });

  // Sidebar Móvil Toggle
  openSidebarBtn.addEventListener('click', () => {
    sidebar.classList.add('active');
  });

  closeSidebarBtn.addEventListener('click', () => {
    sidebar.classList.remove('active');
  });

  // Modal Info de API Key
  infoBtn.addEventListener('click', () => {
    infoModal.classList.add('show');
  });

  closeModalBtn.addEventListener('click', () => {
    infoModal.classList.remove('show');
  });

  // Cerrar modal al hacer click fuera de él
  window.addEventListener('click', (e) => {
    if (e.target === infoModal) {
      infoModal.classList.remove('show');
    }
  });
}

// Redimensionar automáticamente el textarea del input
function autoResizeTextarea() {
  chatInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
  });
}

// Limpiar el historial
function clearChat() {
  conversationHistory = [];
  chatMessages.innerHTML = `
    <div class="message system-welcome">
      <div class="welcome-box">
        <div class="welcome-icon">
          <i class="fa-solid fa-bolt"></i>
        </div>
        <h3>¡Bienvenido a NVIDIA NIM Client!</h3>
        <p>Tu clave de API se ha cargado correctamente y está lista para ser usada. Selecciona un modelo de la barra lateral y comienza a chatear.</p>
        <div class="popular-prompts">
          <h4>¿Por dónde empezar? Prueba estas ideas:</h4>
          <div class="prompt-suggestions">
            <button class="suggestion-chip">Explícame cómo funciona la arquitectura Transformer</button>
            <button class="suggestion-chip">Escribe un script en Python para ordenar una lista usando QuickSort</button>
            <button class="suggestion-chip">Diseña un menú semanal saludable y equilibrado</button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Volver a añadir event listeners a los nuevos chips generados
  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      chatInput.value = chip.textContent;
      chatInput.focus();
      chatInput.style.height = 'auto';
      chatInput.style.height = chatInput.scrollHeight + 'px';
    });
  });
}

// Enviar el Mensaje del Usuario e Iniciar el Streaming
async function handleMessageSubmit() {
  const text = chatInput.value.trim();
  const selectedModel = modelSelect.value;

  if (!text || isGenerating) return;
  if (!selectedModel) {
    alert("Por favor, selecciona un modelo de la barra lateral primero.");
    return;
  }

  // Quitar la pantalla de bienvenida si es el primer mensaje
  const welcomeElement = document.querySelector('.system-welcome');
  if (welcomeElement) {
    welcomeElement.remove();
  }

  // Deshabilitar entrada
  isGenerating = true;
  chatInput.value = '';
  chatInput.style.height = '44px'; // Resetear altura
  btnSend.disabled = true;
  btnSend.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

  // Mostrar mensaje del usuario en UI
  appendMessage('user', text);

  // Agregar al historial de conversación
  conversationHistory.push({ role: 'user', content: text });

  // Crear burbuja vacía para el asistente con typing indicator
  const assistantBubbleId = appendAssistantPlaceholder();

  try {
    // Configurar el prompt de sistema si existe y es la primera petición
    const systemPromptValue = systemPrompt.value.trim();
    const payloadMessages = [];
    if (systemPromptValue) {
      payloadMessages.push({ role: 'system', content: systemPromptValue });
    }
    // Añadir el historial acumulado
    payloadMessages.push(...conversationHistory);

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: selectedModel,
        messages: payloadMessages,
        temperature: parseFloat(temperatureInput.value),
        max_tokens: parseInt(maxTokensInput.value),
        stream: true
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    // Procesar el flujo de stream
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let assistantText = '';
    const bubbleContent = document.querySelector(`#${assistantBubbleId} .message-bubble`);
    
    // Eliminar el typing indicator del interior de la burbuja
    bubbleContent.innerHTML = '';

    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      let boundary = buffer.indexOf('\n');

      while (boundary !== -1) {
        const line = buffer.substring(0, boundary).trim();
        buffer = buffer.substring(boundary + 1);
        boundary = buffer.indexOf('\n');

        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6);
          if (dataStr === '[DONE]') {
            break;
          }
          
          try {
            const parsed = JSON.parse(dataStr);
            const delta = parsed.choices?.[0]?.delta?.content || '';
            assistantText += delta;
            
            // Renderizar Markdown sobre la marcha
            bubbleContent.innerHTML = marked.parse(assistantText);
            
            // Auto-scroll al final del contenedor de chat
            chatMessages.scrollTop = chatMessages.scrollHeight;
          } catch (e) {
            // Ignorar errores parciales de JSON cortados en el buffer
          }
        }
      }
    }

    // Agregar respuesta del asistente al historial
    conversationHistory.push({ role: 'assistant', content: assistantText });

    // Envejecer/dar formato final a los bloques de código y añadir botones de copiar
    formatCodeBlocks(bubbleContent);

  } catch (error) {
    console.error("Error al generar respuesta:", error);
    const bubbleContent = document.querySelector(`#${assistantBubbleId} .message-bubble`);
    if (bubbleContent) {
      bubbleContent.innerHTML = `<span style="color: #ef4444;"><i class="fa-solid fa-triangle-exclamation"></i> Error al generar respuesta: ${error.message}</span>`;
    }
  } finally {
    // Rehabilitar controles
    isGenerating = false;
    btnSend.disabled = false;
    btnSend.innerHTML = '<i class="fa-solid fa-paper-plane"></i>';
    chatInput.focus();
  }
}

// Insertar mensaje del usuario
function appendMessage(sender, text) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${sender}`;
  
  const avatar = sender === 'user' ? '<i class="fa-solid fa-user"></i>' : '<i class="fa-solid fa-bolt"></i>';
  const name = sender === 'user' ? 'Tú' : 'Asistente NIM';

  messageDiv.innerHTML = `
    <div class="message-avatar">${avatar}</div>
    <div class="message-content-wrapper">
      <div class="message-sender">${name}</div>
      <div class="message-bubble">${escapeHTML(text).replace(/\n/g, '<br>')}</div>
    </div>
  `;

  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Insertar el placeholder de carga para la respuesta de la IA
function appendAssistantPlaceholder() {
  const bubbleId = 'bubble-' + Date.now();
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message assistant';
  messageDiv.id = bubbleId;

  messageDiv.innerHTML = `
    <div class="message-avatar"><i class="fa-solid fa-bolt"></i></div>
    <div class="message-content-wrapper">
      <div class="message-sender">Asistente NIM</div>
      <div class="message-bubble">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>
  `;

  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubbleId;
}

// Formatear bloques de código del elemento de chat y agregar resaltado de sintaxis + botón copiar
function formatCodeBlocks(container) {
  // Aplicar Prism para resaltar
  Prism.highlightAllUnder(container);

  // Buscar todos los bloques <pre> para transformarlos en una ventana de código elegante
  const preElements = container.querySelectorAll('pre');
  preElements.forEach(pre => {
    // Si ya está formateado, no hacer nada
    if (pre.parentNode.classList.contains('code-block-wrapper')) return;

    const code = pre.querySelector('code');
    if (!code) return;

    // Obtener lenguaje del bloque
    let lang = 'code';
    const classes = code.className.split(' ');
    const langClass = classes.find(c => c.startsWith('language-'));
    if (langClass) {
      lang = langClass.replace('language-', '');
    }

    // Crear wrapper y header de bloque de código
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';
    
    const header = document.createElement('div');
    header.className = 'code-block-header';
    header.innerHTML = `
      <span class="lang">${lang}</span>
      <button class="btn-copy"><i class="fa-regular fa-copy"></i> Copiar</button>
    `;

    // Intercambiar elementos
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(header);
    wrapper.appendChild(pre);

    // Configurar evento de copiar al portapapeles
    const copyBtn = header.querySelector('.btn-copy');
    copyBtn.addEventListener('click', () => {
      const rawText = code.textContent;
      navigator.clipboard.writeText(rawText).then(() => {
        copyBtn.innerHTML = '<i class="fa-solid fa-check text-nvidia"></i> <span class="text-nvidia">Copiado</span>';
        setTimeout(() => {
          copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i> Copiar';
        }, 2000);
      }).catch(err => {
        console.error('Error al copiar texto: ', err);
      });
    });
  });
}

// Escapar HTML para evitar XSS en el input del usuario
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
