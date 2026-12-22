import "server-only";
import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { getServerEnv } from "@/lib/env/server";
import { AppError } from "@/lib/http/app-error";
import { getContentType, type ImageExtension } from "./image-type";

type Storage = {
  /** Saves the file under a new name and returns its address. */
  save: (bytes: Buffer, extension: ImageExtension) => Promise<string>;
  /** Files that belong to other sites are left alone. */
  remove: (url: string) => Promise<void>;
};

const LOCAL_FOLDER = path.join("node_modules", ".cache", "homedecor-uploads");
const LOCAL_URL = /^\/uploads\/([0-9a-f-]{36}\.(?:jpg|png|webp|avif))$/;
const BLOB_HOST = ".public.blob.vercel-storage.com";

/** Keeps files on this computer, they are served by src/app/uploads. */
const localStorage: Storage = {
  save: async (bytes, extension) => {
    const name = `${randomUUID()}.${extension}`;
    await mkdir(LOCAL_FOLDER, { recursive: true });
    await writeFile(path.join(LOCAL_FOLDER, name), bytes);
    return `/uploads/${name}`;
  },
  remove: async (url) => {
    const name = LOCAL_URL.exec(url)?.[1];
    if (name) {
      await rm(path.join(LOCAL_FOLDER, name), { force: true });
    }
  },
};

function vercelBlob(token: string): Storage {
  return {
    save: async (bytes, extension) => {
      const { url } = await put(
        `products/${randomUUID()}.${extension}`,
        bytes,
        {
          access: "public",
          contentType: getContentType(extension),
          token,
        },
      );
      return url;
    },
    remove: async (url) => {
      if (URL.canParse(url) && new URL(url).host.endsWith(BLOB_HOST)) {
        await del(url, { token });
      }
    },
  };
}

function isLocalStorage(): boolean {
  const { IMAGE_STORAGE, BLOB_READ_WRITE_TOKEN } = getServerEnv();
  return (
    IMAGE_STORAGE === "local" ||
    (!BLOB_READ_WRITE_TOKEN && process.env.NODE_ENV !== "production")
  );
}

/** Throws when production has no place for files. */
export function getImageStorage(): Storage {
  const { BLOB_READ_WRITE_TOKEN } = getServerEnv();

  if (isLocalStorage()) {
    return localStorage;
  }
  if (BLOB_READ_WRITE_TOKEN) {
    return vercelBlob(BLOB_READ_WRITE_TOKEN);
  }
  throw new AppError("storage_unavailable", 503, "Хранилище фото не настроено");
}

export async function readLocalImage(name: string): Promise<Buffer | null> {
  if (!isLocalStorage() || !LOCAL_URL.test(`/uploads/${name}`)) {
    return null;
  }
  return readFile(path.join(LOCAL_FOLDER, name)).catch(() => null);
}
