export interface SuccessResponse<T = undefined> {
  message: string;
  data?: T;
}

export interface PaginatedSuccessResponse<T> extends SuccessResponse<T> {
  data: T;
  pagination: {
    total: number;
    page: number;
    totalPages: number;
    limit: number;
  };
}
