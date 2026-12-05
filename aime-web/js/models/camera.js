/**
 * A câmera: escolhe o dispositivo e recorta a foto exatamente como a prévia a mostra,
 * espelhada na câmera frontal, como a imagem para a qual o visitante posou.
 */

import {
  CAMERA_REQUEST,
  CAPTURE_ASPECT,
  CAPTURE_JPEG_QUALITY,
  CAPTURE_LIFT_BELOW,
  CAPTURE_LIFT_MIN_GAMMA,
  CAPTURE_LIFT_TARGET,
  CAPTURE_MAX_WIDTH,
  MIRROR_PREVIEW,
} from '../settings.js';

export class CameraError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CameraError';
  }
}

/**
 * O recorte centrado de um quadro na proporção da captura, o mesmo que a prévia mostra
 * com `object-fit: cover`.
 */
export function coverCrop(width, height, aspect = CAPTURE_ASPECT) {
  if (width / height > aspect) {
    const cropWidth = Math.round(height * aspect);
    return { x: Math.round((width - cropWidth) / 2), y: 0, width: cropWidth, height };
  }
  const cropHeight = Math.round(width / aspect);
  return { x: 0, y: Math.round((height - cropHeight) / 2), width, height: cropHeight };
}

/**
 * Clareia a fotografia desenhada em `context` se ela estiver escura (ver
 * settings.CAPTURE_LIFT_BELOW).
 */
export function liftShadows(context, width, height) {
  const image = context.getImageData(0, 0, width, height);
  const { data } = image;
  // Um pixel a cada 16 basta para a média.
  let sum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 64) {
    sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    count++;
  }
  const mean = sum / count;
  if (mean >= CAPTURE_LIFT_BELOW || mean < 1) return;
  const gamma = Math.max(CAPTURE_LIFT_MIN_GAMMA, Math.log(CAPTURE_LIFT_TARGET / 255) / Math.log(mean / 255));
  const curve = new Uint8ClampedArray(256);
  for (let value = 0; value < 256; value++) curve[value] = Math.round(255 * (value / 255) ** gamma);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = curve[data[i]];
    data[i + 1] = curve[data[i + 1]];
    data[i + 2] = curve[data[i + 2]];
  }
  context.putImageData(image, 0, 0);
}

/** Uma câmera aberta: um fluxo ao vivo e o necessário para fotografá-lo. */
export class Camera {
  #stream;
  #stopSource;

  constructor(name, stream, { mirror, facesUser = true, stopSource = () => {} }) {
    this.name = name;
    this.#stream = stream;
    this.#stopSource = stopSource;
    this.mirror = mirror;
    /** Se a câmera olha para o visitante, o único caso em que a luz de tela o ilumina. */
    this.facesUser = facesUser;
  }

  /** Mostra o fluxo em `video`. */
  async attach(video) {
    if (video.srcObject !== this.#stream) video.srcObject = this.#stream;
    video.classList.toggle('is-mirrored', this.mirror);
    try {
      await video.play();
    } catch {
      // A reprodução automática de um vídeo mudo embutido é sempre permitida;
      // uma recusa aqui só significa que o elemento saiu da página nesse meio-tempo.
    }
  }

  /**
   * Um JPEG exatamente do que o visitante via: espelhado como a prévia na câmera
   * frontal e clareado se estiver escuro.
   */
  async capture(video) {
    const { videoWidth, videoHeight } = video;
    if (!videoWidth || !videoHeight) throw new CameraError('no frame available to capture');
    const crop = coverCrop(videoWidth, videoHeight);
    const scale = Math.min(1, CAPTURE_MAX_WIDTH / crop.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(crop.width * scale);
    canvas.height = Math.round(crop.height * scale);
    const context = canvas.getContext('2d');
    if (this.mirror) {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(
      video, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height,
    );
    liftShadows(context, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', CAPTURE_JPEG_QUALITY));
    if (!blob) throw new CameraError('JPEG encoding failed');
    return blob;
  }

  /**
   * O brilho médio (0 a 255) do recorte da prévia, medido numa miniatura, ou `null` sem quadro.
   */
  brightness(video) {
    const { videoWidth, videoHeight } = video;
    if (!videoWidth || !videoHeight) return null;
    const crop = coverCrop(videoWidth, videoHeight);
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 36;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(video, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    return Math.round(sum / (data.length / 4));
  }

  stop() {
    for (const track of this.#stream.getTracks()) track.stop();
    this.#stopSource();
  }
}

// --------------------------------------------------------------------------
// Motores
// --------------------------------------------------------------------------

async function openDevice(facingMode) {
  if (!navigator.mediaDevices?.getUserMedia) {
    // É também o que acontece por http simples em um endereço da rede local: o
    // navegador só oferece a câmera a um contexto seguro (https ou localhost).
    throw new CameraError('getUserMedia unavailable — is the page served over https?');
  }
  const { width, height, frameRate } = CAMERA_REQUEST;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: facingMode },
        width: { ideal: width },
        height: { ideal: height },
        aspectRatio: { ideal: CAPTURE_ASPECT },
        frameRate: { ideal: frameRate },
      },
    });
  } catch (error) {
    throw new CameraError(`${error.name}: ${error.message}`);
  }
  const granted = stream.getVideoTracks()[0]?.getSettings?.().facingMode;
  // Espelha o que está voltado para o visitante. As webcams de computador não
  // informam facingMode e também ficam voltadas para o usuário.
  const facesUser = (granted ?? facingMode) !== 'environment';
  return new Camera(facingMode, stream, { mirror: MIRROR_PREVIEW && facesUser, facesUser });
}

/**
 * Um cartão de teste em movimento, inconfundível de propósito, para mostrar a interface
 * sem câmera. O aviso é escrito invertido porque a prévia o espelha de volta.
 */
function openSynthetic() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const context = canvas.getContext('2d');
  const started = performance.now();

  const paint = () => {
    const { width, height } = canvas;
    const phase = (performance.now() - started) / 1000;
    for (let y = 0; y < height; y += 4) {
      const t = y / height;
      context.fillStyle = `rgb(${70 + 90 * t} ${90 + 70 * (1 - t)} ${120 + 60 * t})`;
      context.fillRect(0, y, width, 4);
    }
    const cx = width / 2 + Math.sin(phase * 0.8) * width * 0.06;
    context.fillStyle = 'rgb(232 210 186)';
    context.beginPath();
    context.arc(cx, height * 0.34, height * 0.13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgb(60 80 110)';
    context.beginPath();
    context.ellipse(cx, height * 0.58 + height * 0.25, width * 0.16, height * 0.25, 0, 0, Math.PI * 2);
    context.fill();

    context.save();
    if (MIRROR_PREVIEW) {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    context.fillStyle = 'rgb(244 231 206)';
    context.font = 'bold 22px sans-serif';
    context.textAlign = 'center';
    context.fillText('SYNTHETIC CAMERA', width / 2, 34);
    context.restore();
  };

  paint();
  const timer = setInterval(paint, 1000 / 24);
  const stream = canvas.captureStream(24);
  return new Camera('synthetic', stream, {
    mirror: MIRROR_PREVIEW,
    stopSource: () => clearInterval(timer),
  });
}

/**
 * Abre uma câmera. `auto` tenta a frontal e, se ela falhar, usa o cartão sintético; pelo
 * nome (`user`, `environment`, `synthetic`), a falha fica evidente.
 */
export async function openCamera(mode = 'auto') {
  if (mode === 'synthetic') return openSynthetic();
  if (mode === 'user' || mode === 'environment') return openDevice(mode);
  try {
    return await openDevice('user');
  } catch {
    return openSynthetic();
  }
}
