import type {
  SortingState,
  ColumnFiltersState,
} from "@tanstack/react-table";

export type QueryFn<T, P extends QueryRequest = QueryRequest> = (
  params: P,
) => {
  data?: QueryListResultResponse<T>;
  isLoading: boolean;
  isFetching: boolean;
};

export type QueryRequest = {
  pageSize: number;
  pageIndex: number;
  globalFilter: string;
  sorting: SortingState;
  filters: ColumnFiltersState;
};

export type ListResult<T> = {
  items: T[];
  total: number
}

export interface Response {
  success: boolean;
  message: string;
  errorCode: null | string;
  errorDetails: null | string;
}

export interface QueryListResultResponse<T> extends Response {
  result: ListResult<T>;
};

export interface QueryListResponse<T> extends Response {
  result: T[];
};

export interface ObjectResponse<T> extends Response {
  result: T;
}
