// ----------------- Chatbot -----------------
const botaoChat = document.getElementById("btnAbrirChatbot");
const dfMessenger = document.querySelector("df-messenger");


botaoChat.addEventListener("click", () => {
    dfMessenger.classList.toggle("aberto");
    dfMessenger.setAttribute("opened", dfMessenger.classList.contains("aberto"));
});

// ----------------- Variáveis globais -----------------
let stream = null;
let modelosCarregados = false;

// Elementos DOM
document.addEventListener("DOMContentLoaded", () => {
const abrirIA = document.getElementById('abrirIA');
const cameraModal = document.getElementById('cameraModal');
const fecharModal = document.getElementById('fecharModal');
const video = document.getElementById('video');
const tirarFoto = document.getElementById('tirarFoto');
const fotoCanvas = document.getElementById('fotoCanvas');
const modalStatus = document.getElementById('modalStatus');

// ----------------- Carregar modelos -----------------
async function carregarModelos() {
  if (modelosCarregados) return;
  modalStatus.innerText = 'Carregando modelos...';
  try {
    await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await faceapi.nets.faceExpressionNet.loadFromUri('/models');
    modelosCarregados = true;
    modalStatus.innerText = 'Modelos carregados.';
  } catch (err) {
    console.error('Erro carregando modelos:', err);
    modalStatus.innerText = 'Erro ao carregar modelos. Veja console.';
  }
}

// ----------------- Abrir modal e ativar câmera -----------------
abrirIA.addEventListener('click', async () => {
  cameraModal.style.display = 'flex';
  cameraModal.setAttribute('aria-hidden', 'false');
  modalStatus.innerText = 'Carregando...';
  await carregarModelos();

  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640 } });
    video.srcObject = stream;
    await video.play();
    modalStatus.innerText = 'Câmera ativa. Posicione seu rosto e clique em 📸';
  } catch (err) {
    console.error('Erro ao acessar a câmera:', err);
    modalStatus.innerText = 'Não foi possível acessar a câmera.';
  }
});

// ----------------- Fechar modal e parar câmera -----------------
fecharModal.addEventListener('click', () => {
  pararCamera();
  cameraModal.style.display = 'none';
  cameraModal.setAttribute('aria-hidden', 'true');
  modalStatus.innerText = 'Aguardando...';
});

// ----------------- Parar câmera -----------------
function pararCamera() {
  if (stream) {
    stream.getTracks().forEach(t => t.stop());
    stream = null;
  }
  video.srcObject = null;
}

// ----------------- Tirar foto, enviar para backend e detectar emoção -----------------
tirarFoto.addEventListener('click', async () => {
  if (!video || video.readyState < 2) {
    modalStatus.innerText = 'Vídeo não pronto. Tente novamente.';
    return;
  }

  // Desenha no canvas
  fotoCanvas.width = video.videoWidth || 640;
  fotoCanvas.height = video.videoHeight || 480;
  const ctx = fotoCanvas.getContext('2d');
  ctx.drawImage(video, 0, 0, fotoCanvas.width, fotoCanvas.height);

  modalStatus.innerText = 'Enviando foto para processamento...';

  // Para a câmera e fecha modal
  pararCamera();
  cameraModal.style.display = 'none';
  cameraModal.setAttribute('aria-hidden', 'true');

  // Converte canvas em blob para envio
  fotoCanvas.toBlob(async (blob) => {
    if (!blob) {
      modalStatus.innerText = 'Erro ao capturar a foto.';
      return;
    }

    const formData = new FormData();
    formData.append('foto', blob, 'foto.png');

    try {
      const response = await fetch(`${window.location.origin}/processar-foto`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.facesEncontradas === 0) {
        modalStatus.innerText = 'Nenhuma face detectada na foto.';
        return;
      }

      // Salva imagem no sessionStorage para página de resultado
      const dataUrl = fotoCanvas.toDataURL('image/png');
      sessionStorage.setItem('ultimaFoto', dataUrl);

      // Redireciona para a página resultado com emoção e confiança
      const emocao = data.emocao || 'neutral';
      const confianca = data.confianca || 0;
      window.location.href = `resultado.html?emocao=${encodeURIComponent(emocao)}&conf=${encodeURIComponent(confianca)}`;

    } catch (err) {
      modalStatus.innerText = 'Erro ao enviar foto para o servidor.';
      console.error('Erro fetch:', err);
    }
  }, 'image/png');
});
});

    const yearSpan = document.getElementById('year');

    // Inserir ano atual no rodapé
    yearSpan.textContent = new Date().getFullYear();

const themeToggle = document.getElementById("themeToggle");
const body = document.body;

themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark");

  const isDark = body.classList.contains("dark");
  themeToggle.textContent = isDark ? "Modo Claro" : "Modo Escuro";
  themeToggle.setAttribute("aria-pressed", isDark);
});

    // Toggle modo claro/escuro
    function toggleTheme(){
      const isDark = document.documentElement.classList.toggle('dark');
      themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      themeToggle.textContent = isDark ? 'Modo Claro' : 'Modo Escuro';
      localStorage.setItem('prefersDark', isDark ? '1' : '0');
    }

    themeToggle.addEventListener('click', toggleTheme);

    // Preservar preferência
    (function applySavedTheme(){
      const pref = localStorage.getItem('prefersDark');
      if(pref === '1') document.documentElement.classList.add('dark');
      themeToggle.textContent = document.documentElement.classList.contains('dark') ? 'Modo Claro' : 'Modo Escuro';
      themeToggle.setAttribute('aria-pressed', document.documentElement.classList.contains('dark') ? 'true' : 'false');
    })();

    // Acessibilidade: fechar chatbot ao clicar fora (opcional)
    document.addEventListener('click', (e) => {
      if(!chatbot.classList.contains('open')) return;
      const path = e.composedPath ? e.composedPath() : (e.path || []);
      if(!path.includes(chatbot) && !path.includes(btnChat)){
        abrirChatbot();
      }
    });

    // Keyboard shortcuts (ex.: C para abrir chatbot)
    document.addEventListener('keydown', (e) => {
      if((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey){
        abrirChatbot();
      }
    });

    // Ensure all interactive elements are reachable by keyboard (basic)
    // TODO: Adicionar foco gerenciador quando houver mais elementos dinâmicos.

    // Small progressive enhancement: smooth in-view animations
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('section, .card, .icon-item, figure').forEach((el, i) => {
        el.style.opacity = 0;
        setTimeout(()=>{ el.style.transition = 'opacity .6s ease, transform .6s ease'; el.style.opacity = 1; el.style.transform = 'translateY(0)'; }, 120 * i);
      });
    });
