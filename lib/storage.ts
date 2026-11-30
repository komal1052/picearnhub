import { del, put } from "@vercel/blob";
import { ResolutionTier } from "@prisma/client";
import sharp from "sharp";

export interface StoredVariantData {
  tier: ResolutionTier;
  storageKey: string;
  fileSizeKb: number;
  width: number;
  height: number;
  isWatermarked: boolean;
  price: number;
}

export interface StoredPhotoResult {
  imageUrl: string;
  variants: StoredVariantData[];
  storedInBlob: boolean;
}

const MAX_RAW_BYTES = 12 * 1024 * 1024; // 12 MB safety ceiling

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function isBlobUrl(url?: string | null): boolean {
  if (!url) return false;
  return url.includes(".blob.vercel-storage.com");
}

function slugifyTitle(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return ascii || "photo";
}

function decodeImageDataUri(dataUri: string): Buffer {
  const match = dataUri.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
  if (!match) {
    throw new Error("অবৈধ ছবির ফরম্যাট। অনুগ্রহ করে JPG, PNG বা WebP ছবি আপলোড করুন।");
  }
  const buffer = Buffer.from(match[2], "base64");
  if (!buffer.length || buffer.length > MAX_RAW_BYTES) {
    throw new Error("ছবির সাইজ সীমা অতিক্রম করেছে (সর্বোচ্চ ১২ মেগাবাইট)।");
  }
  return buffer;
}

async function renderWebpVariant(
  input: Buffer,
  maxDimension: number,
  quality: number
): Promise<{ buffer: Buffer; width: number; height: number; fileSizeKb: number }> {
  const { data, info } = await sharp(input)
    .rotate()
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    fileSizeKb: Math.max(1, Math.round(data.length / 1024)),
  };
}

export async function processAndStorePhoto(params: {
  imageInput: string;
  userId: string;
  title: string;
}): Promise<StoredPhotoResult> {
  const trimmed = params.imageInput.trim();

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return {
      imageUrl: trimmed,
      variants: [],
      storedInBlob: isBlobUrl(trimmed),
    };
  }

  const rawBuffer = decodeImageDataUri(trimmed);
  const [display1080, preview720] = await Promise.all([
    renderWebpVariant(rawBuffer, 1600, 84),
    renderWebpVariant(rawBuffer, 960, 78),
  ]);

  if (isBlobConfigured()) {
    try {
      const slug = slugifyTitle(params.title);
      const stamp = Date.now();
      const basePath = `photos/${params.userId}/${slug}-${stamp}`;

      const [blob1080, blob720] = await Promise.all([
        put(`${basePath}-1080p.webp`, display1080.buffer, {
          access: "public",
          contentType: "image/webp",
          addRandomSuffix: true,
        }),
        put(`${basePath}-720p.webp`, preview720.buffer, {
          access: "public",
          contentType: "image/webp",
          addRandomSuffix: true,
        }),
      ]);

      return {
        imageUrl: blob1080.url,
        storedInBlob: true,
        variants: [
          {
            tier: "RES_720P",
            storageKey: blob720.url,
            fileSizeKb: preview720.fileSizeKb,
            width: preview720.width,
            height: preview720.height,
            isWatermarked: false,
            price: 0,
          },
          {
            tier: "RES_1080P",
            storageKey: blob1080.url,
            fileSizeKb: display1080.fileSizeKb,
            width: display1080.width,
            height: display1080.height,
            isWatermarked: false,
            price: 0,
          },
        ],
      };
    } catch (blobErr) {
      console.warn("Vercel Blob upload fallback to compressed WebP data URI:", blobErr);
    }
  }

  // Fallback when BLOB_READ_WRITE_TOKEN is absent locally: still store sharp-compressed WebP
  const compressedDataUri = `data:image/webp;base64,${display1080.buffer.toString("base64")}`;
  return {
    imageUrl: compressedDataUri,
    variants: [],
    storedInBlob: false,
  };
}

export async function deletePhotoBlobs(urls: (string | null | undefined)[]): Promise<void> {
  if (!isBlobConfigured()) return;
  const blobUrls = Array.from(new Set(urls.filter((u): u is string => isBlobUrl(u))));
  if (blobUrls.length === 0) return;

  try {
    await del(blobUrls);
  } catch (error) {
    console.warn("Vercel Blob delete warning:", error);
  }
}
