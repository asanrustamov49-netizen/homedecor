import path from "node:path";
import { getContentType, type ImageExtension } from "@/lib/storage/image-type";
import { readLocalImage } from "@/lib/storage";

/** Serves photos of the local storage. With Vercel Blob it always answers 404. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/uploads/[name]">,
) {
  const { name } = await params;
  const image = await readLocalImage(name);

  if (!image) {
    return new Response(null, { status: 404 });
  }

  const extension = path.extname(name).slice(1) as ImageExtension;
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": getContentType(extension),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
