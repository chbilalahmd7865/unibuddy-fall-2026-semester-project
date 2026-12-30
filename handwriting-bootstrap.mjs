import initializeRuntime from './ort-handwriting-bootstrap.mjs';

export default async function initializeHandwritingRuntime(options) {
  const response = await fetch(new URL('./handwriting-runtime.bin', import.meta.url));
  if (!response.ok || !response.body) throw new Error('The handwriting runtime could not be downloaded.');
  const decompressed = response.body.pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(decompressed).arrayBuffer());
  return initializeRuntime({ ...options, wasmBinary: bytes });
}
