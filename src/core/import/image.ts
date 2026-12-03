import { createAsset } from "@/core/domain/factories";
import type { Asset } from "@/core/domain/types";
import { readFileAsDataUrl } from "@/core/export/download";

export function measureImage(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth || 1, height: image.naturalHeight || 1 });
    image.onerror = () => resolve({ width: 1, height: 1 });
    image.src = dataUrl;
  });
}

export async function assetFromFile(file: File): Promise<Asset> {
  const dataUrl = await readFileAsDataUrl(file);
  const size = await measureImage(dataUrl);
  return createAsset({
    name: file.name,
    mime: file.type || "image/png",
    width: size.width,
    height: size.height,
    size: file.size,
    dataUrl,
  });
}

export async function assetFromDataUrl(
  name: string,
  mime: string,
  dataUrl: string,
  byteSize = 0,
): Promise<Asset> {
  const size = await measureImage(dataUrl);
  return createAsset({
    name,
    mime,
    width: size.width,
    height: size.height,
    size: byteSize,
    dataUrl,
  });
}
