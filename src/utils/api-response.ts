export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export class ApiResponseBuilder {
  static ok<T>(data: T, message?: string): ApiResponse<T> {
    return { success: true, message, data };
  }

  static fail(message: string, details?: unknown): ApiResponse<unknown> {
    return { success: false, message, data: details };
  }
}
