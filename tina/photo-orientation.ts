import { orientation } from "exifr";
import type { TinaCMS } from "tinacms";

type UploadManager = Pick<TinaCMS["media"], "persist">;
const configured = new WeakSet<UploadManager>();

async function orientPhoto(file: File): Promise<File> {
  if (!/^image\/jpeg$/i.test(file.type) && !/\.jpe?g$/i.test(file.name)) return file;
  const tag = await orientation(file);
  if (!tag || tag < 2 || tag > 8) return file;

  // Decode with EXIF applied exactly once, then encode upright pixels for Tina's thumbnails.
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  try {
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Impossibile orientare " + file.name);
    context.drawImage(bitmap, 0, 0);
    const jpeg = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("Impossibile salvare " + file.name)),
        "image/jpeg",
        0.96,
      );
    });
    return new File([jpeg], file.name, { type: jpeg.type, lastModified: file.lastModified });
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

export function enablePhotoOrientation(manager: UploadManager, report: (message: string) => void) {
  if (configured.has(manager)) return;
  const persist = manager.persist.bind(manager);
  manager.persist = async (uploads) => {
    // Process one full-resolution photo at a time to limit memory use on phones.
    const prepared = [];
    for (const upload of uploads) {
      try {
        prepared.push({ ...upload, file: await orientPhoto(upload.file) });
      } catch (error) {
        const message = `Impossibile orientare ${upload.file.name}. File non caricato.`;
        if (uploads.length === 1) throw new Error(message, { cause: error });
        report(message);
      }
    }
    if (!prepared.length) throw new Error("Nessuna foto caricata");
    return persist(prepared);
  };
  configured.add(manager);
}
