/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars -- Round 1 static mock stub supporting frontend compilation without a live database before Dec 11 */

export interface MockUser {
  id: string;
  email: string;
  user_metadata: {
    role: string;
    full_name?: string;
    avatar_url?: string;
  };
  app_metadata?: {
    provider?: string;
    [key: string]: any;
  };
  identities?: Array<{
    provider?: string;
    [key: string]: any;
  }>;
}

interface MockQueryResult {
  data: any;
  error: Error | null;
  count: number | null;
}

interface MockListResult {
  data: any[];
  error: Error | null;
  count: number | null;
}

interface MockQueryBuilder extends PromiseLike<MockListResult> {
  select: (...args: unknown[]) => MockQueryBuilder;
  insert: (...args: unknown[]) => MockQueryBuilder;
  update: (...args: unknown[]) => MockQueryBuilder;
  upsert: (...args: unknown[]) => MockQueryBuilder;
  delete: (...args: unknown[]) => MockQueryBuilder;
  eq: (...args: unknown[]) => MockQueryBuilder;
  neq: (...args: unknown[]) => MockQueryBuilder;
  in: (...args: unknown[]) => MockQueryBuilder;
  ilike: (...args: unknown[]) => MockQueryBuilder;
  or: (...args: unknown[]) => MockQueryBuilder;
  is: (...args: unknown[]) => MockQueryBuilder;
  gte: (...args: unknown[]) => MockQueryBuilder;
  lte: (...args: unknown[]) => MockQueryBuilder;
  order: (...args: unknown[]) => MockQueryBuilder;
  limit: (...args: unknown[]) => MockQueryBuilder;
  range: (...args: unknown[]) => MockQueryBuilder;
  not: (...args: unknown[]) => MockQueryBuilder;
  gt: (...args: unknown[]) => MockQueryBuilder;
  lt: (...args: unknown[]) => MockQueryBuilder;
  filter: (...args: unknown[]) => MockQueryBuilder;
  single: () => Promise<MockQueryResult>;
  maybeSingle: () => Promise<MockQueryResult>;
}

function makeQueryBuilder(): MockQueryBuilder {
  const emptyListResult: MockListResult = { data: [], error: null, count: 0 };
  const resolvedList = Promise.resolve(emptyListResult);
  const emptySingleResult: MockQueryResult = { data: null, error: null, count: 0 };
  const resolvedSingle = Promise.resolve(emptySingleResult);

  const chain: MockQueryBuilder = {
    then: (onfulfilled, onrejected) => resolvedList.then(onfulfilled, onrejected),
    select: () => chain,
    insert: () => chain,
    update: () => chain,
    upsert: () => chain,
    delete: () => chain,
    eq: () => chain,
    neq: () => chain,
    in: () => chain,
    ilike: () => chain,
    or: () => chain,
    is: () => chain,
    gte: () => chain,
    lte: () => chain,
    order: () => chain,
    limit: () => chain,
    range: () => chain,
    not: () => chain,
    gt: () => chain,
    lt: () => chain,
    filter: () => chain,
    single: () => resolvedSingle,
    maybeSingle: () => resolvedSingle,
  };

  return chain;
}

export function createClient() {
  const demoUser: MockUser = {
    id: "mock-user-001",
    email: "demo@healthbridge360.local",
    user_metadata: { role: "patient" },
  };

  return {
    auth: {
      async getUser(): Promise<{ data: { user: MockUser | null }; error: Error | null }> {
        return { data: { user: null }, error: null };
      },
      async getSession(): Promise<{
        data: { session: { access_token?: string; user: MockUser } | null };
        error: Error | null;
      }> {
        return { data: { session: null }, error: null };
      },
      async signInWithPassword(..._args: unknown[]): Promise<{
        data: { user: MockUser; session: { access_token: string; user: MockUser } };
        error: Error | null;
      }> {
        return {
          data: {
            user: demoUser,
            session: { access_token: "mock-token", user: demoUser },
          },
          error: null,
        };
      },
      async signUp(..._args: unknown[]): Promise<{
        data: { user: MockUser; session: { access_token: string; user: MockUser } | null };
        error: Error | null;
      }> {
        return {
          data: {
            user: demoUser,
            session: { access_token: "mock-token", user: demoUser },
          },
          error: null,
        };
      },
      async signInWithOAuth(..._args: unknown[]): Promise<{ data: null; error: Error | null }> {
        return { data: null, error: null };
      },
      async resetPasswordForEmail(..._args: unknown[]): Promise<{ data: null; error: Error | null }> {
        return { data: null, error: null };
      },
      async updateUser(..._args: unknown[]): Promise<{ data: { user: MockUser }; error: Error | null }> {
        return { data: { user: demoUser }, error: null };
      },
      async signOut(..._args: unknown[]): Promise<{ error: Error | null }> {
        return { error: null };
      },
    },
    from(..._args: unknown[]): MockQueryBuilder {
      return makeQueryBuilder();
    },
    async rpc(..._args: unknown[]): Promise<MockQueryResult> {
      return { data: null, error: null, count: 0 };
    },
    storage: {
      from(..._args: unknown[]) {
        return {
          async upload(path: string, ..._rest: unknown[]) {
            return { data: { path }, error: null as Error | null };
          },
          async createSignedUrl(path: string, ..._rest: unknown[]) {
            return { data: { signedUrl: `#preview-${path}` }, error: null as Error | null };
          },
          async remove(..._rest: unknown[]) {
            return { data: [], error: null as Error | null };
          },
          getPublicUrl(path: string) {
            return { data: { publicUrl: `#public-${path}` } };
          },
        };
      },
    },
    channel(..._args: unknown[]) {
      const ch = {
        on: (_event: string, _filter: unknown, _cb?: (payload: any) => void) => ch,
        subscribe: () => ch,
      };
      return ch;
    },
    removeChannel(..._args: unknown[]) {
      return Promise.resolve("ok");
    },
  };
}
