// src/lib/steganography.ts

const DELIMITER = "$$END$$";

/**
 * Oculta un mensaje de texto dentro de una imagen usando LSB (Least Significant Bit)
 * Modifica el bit menos significativo de cada canal R,G,B de cada píxel
 */
export function encodeMessage(
  imageData: ImageData,
  message: string
): ImageData {
  const fullMessage = message + DELIMITER;
  const binaryMessage = textToBinary(fullMessage);

  const data = new Uint8ClampedArray(imageData.data);
  const maxBits = (data.length / 4) * 3; // 3 canales RGB por píxel

  if (binaryMessage.length > maxBits) {
    throw new Error(
      `Mensaje demasiado largo. Máximo ${Math.floor(maxBits / 8)} caracteres para esta imagen.`
    );
  }

  let bitIndex = 0;

  for (let i = 0; i < data.length; i += 4) {
    // Canales R, G, B (saltamos el canal Alpha en i+3)
    for (let channel = 0; channel < 3; channel++) {
      if (bitIndex < binaryMessage.length) {
        // Reemplazamos el LSB del canal con el bit del mensaje
        data[i + channel] = (data[i + channel] & 0xfe) | parseInt(binaryMessage[bitIndex]);
        bitIndex++;
      }
    }
  }

  return new ImageData(data, imageData.width, imageData.height);
}

/**
 * Extrae un mensaje oculto de una imagen usando LSB
 */
export function decodeMessage(imageData: ImageData): string {
  const data = imageData.data;
  let binaryString = "";
  let result = "";

  for (let i = 0; i < data.length; i += 4) {
    for (let channel = 0; channel < 3; channel++) {
      // Extraemos el LSB de cada canal
      binaryString += (data[i + channel] & 1).toString();

      // Cada 8 bits tenemos un carácter
      if (binaryString.length % 8 === 0) {
        const byte = binaryString.slice(-8);
        const char = String.fromCharCode(parseInt(byte, 2));
        result += char;

        // Comprobamos si hemos llegado al delimitador final
        if (result.endsWith(DELIMITER)) {
          return result.slice(0, -DELIMITER.length);
        }
      }
    }
  }

  return "";
}

/**
 * Calcula cuántos caracteres caben en una imagen
 */
export function getMaxMessageLength(imageData: ImageData): number {
  const totalPixels = imageData.width * imageData.height;
  const totalBits = totalPixels * 3; // 3 canales RGB
  return Math.floor(totalBits / 8) - DELIMITER.length;
}

/**
 * Convierte texto a string binario
 */
function textToBinary(text: string): string {
  return text
    .split("")
    .map(char => char.charCodeAt(0).toString(2).padStart(8, "0"))
    .join("");
}

/**
 * Carga una imagen desde un File y devuelve su ImageData para procesar
 */
export function loadImageData(file: File): Promise<{
  imageData: ImageData;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No se pudo obtener contexto 2D"));

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, img.width, img.height);

      URL.revokeObjectURL(url);
      resolve({ imageData, canvas, width: img.width, height: img.height });
    };

    img.onerror = () => reject(new Error("Error al cargar la imagen"));
    img.src = url;
  });
}

/**
 * Descarga el canvas modificado como PNG
 * IMPORTANTE: Siempre PNG — JPEG recomprime y destruye el mensaje oculto
 */
export function downloadEncodedImage(canvas: HTMLCanvasElement, originalName: string): void {
  const baseName = originalName.replace(/\.[^/.]+$/, "");
  const link = document.createElement("a");
  link.download = `${baseName}_stego.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}


// Añade estas dos funciones al final de steganography.ts

/**
 * Cifra/descifra un texto usando XOR con una contraseña
 * XOR es simétrico — la misma función cifra y descifra
 */
export function xorEncrypt(text: string, password: string): string {
  if (!password) return text;
  return text
    .split("")
    .map((char, i) => {
      const keyChar = password[i % password.length];
      return String.fromCharCode(char.charCodeAt(0) ^ keyChar.charCodeAt(0));
    })
    .join("");
}

export function xorDecrypt(text: string, password: string): string {
  return xorEncrypt(text, password); // XOR es simétrico
}