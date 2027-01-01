import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

/** Small page previews, drawn on this device. Returns an empty list if the browser can't. */
export async function renderThumbnails(data: ArrayBuffer, count: number): Promise<string[]> {
  const images: string[] = [];
  try {
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    // A copy, because pdf.js takes ownership of the bytes it is given.
    const task = pdfjs.getDocument({ data: new Uint8Array(data.slice(0)) });
    const doc = await task.promise;
    for (let n = 1; n <= count; n++) {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: 120 / page.getViewport({ scale: 1 }).width });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvas, viewport }).promise;
      images.push(canvas.toDataURL('image/jpeg', 0.7));
    }
    await task.destroy();
  } catch (error) {
    console.error('Page previews unavailable:', error);
  }
  return images;
}
