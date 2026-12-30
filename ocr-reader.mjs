const asset = name => new URL(name, import.meta.url).href;
let library;

function loadLibrary() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!library) {
    library = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = asset('tesseract.min.js');
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => {
        script.remove();
        library = null;
        reject(new Error('The printed-text reader could not load. Refresh and try again.'));
      };
      document.head.append(script);
    });
  }
  return library;
}

export async function openScanReader(signal) {
  const tesseract = await loadLibrary();
  signal.throwIfAborted();
  const worker = await tesseract.createWorker('eng', 1, {
    workerPath: asset('tesseract-worker.min.js'),
    corePath: asset('tesseract-core-lstm.wasm.js'),
    langPath: asset('./').replace(/\/$/, ''),
    workerBlobURL: false,
    errorHandler: error => console.warn('Printed scan reader:', String(error)),
  });
  try {
    signal.throwIfAborted();
    await worker.setParameters({ tessedit_pageseg_mode: tesseract.PSM.AUTO });
    return {
      async recognize(canvas) {
        const result = await worker.recognize(canvas);
        return result.data.text;
      },
      close: () => worker.terminate(),
    };
  } catch (error) {
    await worker.terminate();
    throw error;
  }
}
