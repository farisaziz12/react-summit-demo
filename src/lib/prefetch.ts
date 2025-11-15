import { captureException } from "@sentry/nextjs";
import {
  dehydrate as reactQueryDehydrate,
  FetchQueryOptions,
  QueryClient,
  QueryFunction,
  QueryKey,
} from "@tanstack/react-query";

type PrefetchSuccess<TData> = {
  type: "data";
  data: TData;
};

type PrefetchError = {
  type: "error";
  error: Error;
};

export type PrefetchResult<TData> = PrefetchSuccess<TData> | PrefetchError;

// Timeout function
const timeout = (ms: number) =>
  new Promise((resolve) => setTimeout(() => resolve(null), ms));

export const createPrefetch = (queryClient: QueryClient, timeoutDuration = 5000) => {
  const prefetchWithErrorBoundary = async <
    TQueryFnData = unknown,
    TError = unknown,
    TData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey
  >(
    queryKey: TQueryKey,
    queryFn: QueryFunction<TQueryFnData, TQueryKey>,
    options?: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>
  ): Promise<PrefetchResult<TData>> => {
    let result: PrefetchResult<TData>;

    try {
      const fetchPromise = queryClient.fetchQuery({
        queryKey,
        queryFn,
        ...options,
      });

      const data = (await Promise.race([
        fetchPromise,
        timeout(timeoutDuration),
      ])) as TData;

      result = {
        type: "data",
        data,
      };
    } catch (error) {
      captureException(error);

      result = {
        type: "error",
        error: error instanceof Error ? error : new Error(`Request failed.`),
      };
    }

    return result;
  };

  const criticalQuery = async <
    TQueryFnData = unknown,
    TError = unknown,
    TData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey
  >(
    queryKey: TQueryKey,
    queryFn: QueryFunction<TQueryFnData, TQueryKey>,
    options?: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>
  ): Promise<TData> => {
    const result = await prefetchWithErrorBoundary(queryKey, queryFn, options);

    if (result.type === "error") {
      throw result.error;
    }

    return result.data;
  };

  const optionalQuery = async <
    TQueryFnData = unknown,
    TError = unknown,
    TData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey
  >(
    queryKey: TQueryKey,
    queryFn: QueryFunction<TQueryFnData, TQueryKey>,
    options?: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>
  ): Promise<TData | null> => {
    const result = await prefetchWithErrorBoundary(queryKey, queryFn, options);

    if (result.type === "error") {
      return null;
    }

    return result.data;
  };

  const dehydrate = () => {
    return reactQueryDehydrate(queryClient);
  };

  return {
    criticalQuery,
    optionalQuery,
    dehydrate,
  };
};

export type Prefetch = ReturnType<typeof createPrefetch>;
