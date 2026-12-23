import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { pageExists } from "@/modules/catalog/page-exists";

const handleLocale = createMiddleware(routing);
const CATALOG_PAGE = /^\/(ru|ky)(\/(?:product|catalog)\/[^/]+)\/?$/;

async function isMissing(path: string): Promise<boolean> {
  try {
    return !(await pageExists(path));
  } catch (error) {
    // The page itself reports the failure, here it must not look like a 404.
    console.error("Page lookup failed:", error);
    return false;
  }
}

/**
 * Next.js sends the frame of a page before the product is found, so the page
 * can no longer answer 404. The status is decided here, before the answer.
 */
export default async function proxy(request: NextRequest) {
  const [, locale, path] = CATALOG_PAGE.exec(request.nextUrl.pathname) ?? [];

  if (path && (await isMissing(path))) {
    // Shown by the catch-all page, the address in the browser stays the same.
    return NextResponse.rewrite(new URL(`/${locale}/not-found`, request.url), {
      status: 404,
    });
  }

  return handleLocale(request);
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
