import { cleanText, LIMITS } from './core.mjs?v=2.1.0';

export const IMAGE_TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
};

function canvasFor(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const context = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  if (!context) throw new Error('Your browser could not open the scan reader.');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

async function readCanvas(canvas, reader, signal) {
  try {
    signal.throwIfAborted();
    const text = cleanText(await reader.recognize(canvas));
    signal.throwIfAborted();
    return text;
  } finally {
    canvas.width = canvas.height = 0;
  }
}

export async function readImage(file, { getReader, signal, status }) {
  status('Opening your image…');
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('This image could not be opened. Try a clear JPG, PNG or WebP copy.');
  }
  try {
    const scale = Math.min(1, 2800 / Math.max(image.width, image.height));
    const { canvas, context } = canvasFor(image.width * scale, image.height * scale);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const reader = await getReader();
    status('Recognizing text in your image…');
    return [{ page: null, text: await readCanvas(canvas, reader, signal) }];
  } finally {
    image.close();
  }
}

function hasReadableText(text, itemCount) {
  // Short watermarks and page numbers can be the only selectable content on a scan.
  return itemCount >= 2 && (text.match(/[\p{L}\p{N}]/gu)?.length || 0) >= 40;
}

export async function readPdf(file, { forceScan, getReader, signal, status }) {
  status('Opening your PDF…');
  const pdfjs = await import('./pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.mjs', import.meta.url).href;
  const task = pdfjs.getDocument({
    data: await file.arrayBuffer(), isEvalSupported: false, disableFontFace: true,
    useSystemFonts: true, useWasm: false, maxImageSize: 32_000_000,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > LIMITS.pages) throw new Error('This PDF has more than 100 pages. Choose a smaller chapter.');
    const pages = [];
    let size = 0;
    let recognized = 0;
    for (let number = 1; number <= doc.numPages; number++) {
      signal.throwIfAborted();
      status(`Reading PDF page ${number} of ${doc.numPages}…`);
      const page = await doc.getPage(number);
      try {
        const content = await page.getTextContent();
        const direct = cleanText(content.items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join(''));
        let text = direct;
        if (forceScan || !hasReadableText(direct, content.items.length)) {
          const reader = await getReader();
          signal.throwIfAborted();
          const original = page.getViewport({ scale: 1 });
          const scale = Math.min(4, 2600 / Math.max(original.width, original.height));
          const viewport = page.getViewport({ scale });
          const { canvas, context } = canvasFor(viewport.width, viewport.height);
          status(`Recognizing PDF scan ${number} of ${doc.numPages}…`);
          try {
            await page.render({ canvas, canvasContext: context, viewport, background: '#fff' }).promise;
            text = (await readCanvas(canvas, reader, signal)) || direct;
          } finally {
            canvas.width = canvas.height = 0;
          }
          recognized++;
        }
        size += text.length;
        if (size > LIMITS.chars) throw new Error('This PDF has too much text. Choose a smaller chapter.');
        pages.push({ page: number, text });
      } finally {
        page.cleanup();
      }
    }
    return { pages, recognized };
  } finally {
    await task.destroy();
  }
}
