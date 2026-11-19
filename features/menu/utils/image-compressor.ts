/**
 * Client-Side WebP Image Compressor
 * Resizes images to max 1000px dimension and converts to WebP with target < 200 KB.
 * Runs completely in the browser via HTMLCanvasElement before upload to Supabase Storage.
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxSizeKB?: number;
}

export async function compressImageToWebP(
  file: File,
  options: CompressionOptions = {}
): Promise<{ file: File; dataUrl: string; sizeKB: number }> {
  const {
    maxWidth = 1000,
    maxHeight = 1000,
    quality = 0.82,
    maxSizeKB = 200,
  } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio while clamping to max dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not acquire canvas 2D context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Recursive attempt to satisfy max size constraint
        let currentQuality = quality;

        const attemptCompression = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error("Image compression failed"));
                return;
              }

              const sizeKB = Math.round(blob.size / 1024);

              // If size is still above target and quality can be reduced
              if (sizeKB > maxSizeKB && currentQuality > 0.4) {
                currentQuality -= 0.1;
                attemptCompression();
                return;
              }

              const compressedFile = new File(
                [blob],
                file.name.replace(/\.[^/.]+$/, "") + ".webp",
                { type: "image/webp", lastModified: Date.now() }
              );

              const dataUrl = canvas.toDataURL("image/webp", currentQuality);

              resolve({
                file: compressedFile,
                dataUrl,
                sizeKB,
              });
            },
            "image/webp",
            currentQuality
          );
        };

        attemptCompression();
      };

      img.onerror = (err) => reject(err);
    };

    reader.onerror = (err) => reject(err);
  });
}
