import * as api from "./api";
import { NextRequest } from "next/server";

export function withErrorHandler(handler: (req: NextRequest) => Promise<Response>) {
  return async (req: NextRequest) => {
    try {
      return await handler(req);
    } catch (err: any) {
      const status = err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      return api.json(api.ErrorResponse(message, status));
    }
  };
}
