import axios, { isAxiosError } from "axios";
import type { ErrorFields } from "./app-error";

export class ApiError extends Error {
  readonly code: string;
  readonly fields: ErrorFields;

  constructor(code: string, fields: ErrorFields = {}) {
    super(code);
    this.name = "ApiError";
    this.code = code;
    this.fields = fields;
  }
}

/** Client for this site's own API. It fails only with ApiError. */
export const api = axios.create({ baseURL: "/api/v1", timeout: 20_000 });

api.interceptors.response.use(undefined, (error: unknown) => {
  const body = isAxiosError(error) ? error.response?.data?.error : undefined;
  throw new ApiError(body?.code ?? "network_error", body?.fields);
});
