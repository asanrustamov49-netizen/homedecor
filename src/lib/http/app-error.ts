export type ErrorFields = Record<string, string[]>;

/** An expected failure that is safe to show to the client. */
export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields?: ErrorFields;

  constructor(
    code: string,
    status: number,
    message: string,
    fields?: ErrorFields,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}
