import "server-only";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AppError } from "@/lib/http/app-error";
import { redirect } from "@/lib/i18n/navigation";
import { getCurrentUser, type User } from "./session";

/** For Route Handlers: answers 401 to a guest. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    throw new AppError("unauthorized", 401, "Нужно войти в аккаунт");
  }

  return user;
}

/** For Route Handlers: answers 401 to a guest and 403 to a customer. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();

  if (user.role !== "admin") {
    throw new AppError("forbidden", 403, "Недостаточно прав");
  }

  return user;
}

/** For pages: sends a guest to the login page and back to `path` after it. */
export async function requirePageUser(path: string): Promise<User> {
  const user = await getCurrentUser();

  return (
    user ??
    redirect({
      href: { pathname: "/login", query: { next: path } },
      locale: await getLocale(),
    })
  );
}

/** For pages: a customer sees a 404, so the admin area is not advertised. */
export async function requirePageAdmin(path: string): Promise<User> {
  const user = await requirePageUser(path);

  if (user.role !== "admin") {
    notFound();
  }

  return user;
}
