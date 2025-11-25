type MaybePromise<T> = T | Promise<T>;
type GuardSuccess<T> = [err: undefined, data: T];
type GuardFailure = [err: Error, data: undefined];
type MaybeFn<T> = (() => MaybePromise<T>) | MaybePromise<T>;

export type GuardResult<T> = GuardSuccess<T> | GuardFailure;

interface PageResponse {
  page: number;
  total: number;
  pageSize: number;
  totalPages: number;
}

interface Meta {
  pagination?: PageResponse;
}

interface APIResponse<T = unknown> {
  code?: number;
  data: T | null;
  success: boolean;
  message?: string;
  meta: Meta | null;
  timestamp?: string;
}

const nativeExceptions = [EvalError, RangeError, ReferenceError, SyntaxError, TypeError, URIError];

const throwNative = (err: unknown): void => {
  for (const Ex of nativeExceptions) {
    if (err instanceof Ex) throw err;
  }
};

export const json = <T>(data: APIResponse<T>, status: number = data.code || 200): Response => {
  return Response.json(data, { status });
};

export const SuccessResponse = <T>(data: T, meta: Meta | null = null, message: string = "Success"): APIResponse<T> => {
  return { data, meta, message, code: 200, success: true, timestamp: new Date().toISOString() };
};

export const ErrorResponse = (message: string, code: number = 500): APIResponse<null> => {
  return { data: null, meta: null, code, success: false, message, timestamp: new Date().toISOString() };
};

export const on = async <T>(fp: MaybeFn<T>): Promise<GuardResult<T>> => {
  try {
    const result = typeof fp === "function" ? await (fp as () => MaybePromise<T>)() : await fp;

    if (result instanceof Error) {
      throwNative(result);
      return [result, undefined];
    }

    return [undefined, result];
  } catch (err) {
    throwNative(err);
    return [err as Error, undefined];
  }
};
