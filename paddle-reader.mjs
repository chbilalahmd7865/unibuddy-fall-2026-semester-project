// Browser adapter for the pinned PaddleOCR.js 0.4.2 worker bundle.
const workerFile = new URL('./paddle-worker.js', import.meta.url);
const directory = new URL('.', import.meta.url);

export async function createHandwritingReader({ signal } = {}) {
  signal?.throwIfAborted();
  const worker = new Worker(workerFile, { type: 'module' });
  const pending = new Map();
  let nextId = 0;
  let closed = false;

  function close(error = new Error('The handwriting reader was closed.')) {
    if (closed) return;
    closed = true;
    worker.terminate();
    signal?.removeEventListener('abort', abort);
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(error);
    }
    pending.clear();
  }

  function abort() { close(signal.reason); }

  signal?.addEventListener('abort', abort, { once: true });
  worker.addEventListener('error', () => close(new Error('Could not start the handwriting reader. Try again in an updated browser.')));
  worker.addEventListener('messageerror', () => close(new Error('Could not receive the recognized text.')));
  worker.addEventListener('message', ({ data }) => {
    if (data?.kind !== 'worker-transport-response') return;
    const request = pending.get(data.requestId);
    if (!request) return;
    clearTimeout(request.timer);
    pending.delete(data.requestId);
    if (data.status === 'success') request.resolve(data.payload);
    else request.reject(new Error(data.error?.message || 'Handwriting recognition failed.'));
  });

  function request(type, payload, transfers = [], timeout = 120_000) {
    if (closed) return Promise.reject(signal?.reason || new Error('The handwriting reader is closed.'));
    return new Promise((resolve, reject) => {
      const requestId = ++nextId;
      const timer = setTimeout(() => close(new Error('The handwriting reader timed out. Try importing fewer pages.')), timeout);
      pending.set(requestId, { resolve, reject, timer });
      try {
        worker.postMessage({ kind: 'worker-transport-request', type, payload, requestId }, transfers);
      } catch (error) {
        close(error);
      }
    });
  }

  try {
    await request('init', {
      options: {
        pipelineConfig: {
          pipelineName: 'OCR',
          warnings: [],
          modelSelection: {
            textDetectionModelName: 'PP-OCRv5_mobile_det',
            textRecognitionModelName: 'en_PP-OCRv5_mobile_rec',
          },
          assets: {
            det: { url: new URL('./paddle-det.tar', directory).href },
            rec: { url: new URL('./paddle-rec.tar', directory).href },
          },
          runtimeDefaults: {},
          pipelineBatchSize: 1,
          textDetectionBatchSize: 1,
          textRecognitionBatchSize: 4,
        },
        ortOptions: {
          backend: 'wasm',
          wasmPaths: { mjs: new URL('./handwriting-bootstrap.mjs', directory).href },
          numThreads: 1,
          disableWasmProxy: true,
        },
      },
    });
  } catch (error) {
    close(error);
    throw error;
  }

  return {
    async recognize(canvas) {
      signal?.throwIfAborted();
      const imageBitmap = await createImageBitmap(canvas);
      try {
        const [result] = await request('predict', {
          sources: [{ kind: 'imageBitmap', imageBitmap }],
          params: { textDetBoxThresh: 0.4, textRecScoreThresh: 0.2 },
        }, [imageBitmap]);
        const lines = result.items.filter(item => item.text.trim());
        return {
          text: lines.map(({ text }) => text.trim()).join('\n'),
          confidence: lines.length ? Math.round(100 * lines.reduce((total, { score }) => total + score, 0) / lines.length) : 0,
        };
      } finally {
        imageBitmap.close();
      }
    },
    dispose: () => close(),
  };
}
