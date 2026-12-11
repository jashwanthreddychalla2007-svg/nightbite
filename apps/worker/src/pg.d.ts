declare module 'pg' {
  export class Pool {
    constructor(config?: { connectionString?: string; max?: number });
    query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[]; rowCount: number | null }>;
    connect(): Promise<{
      query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[]; rowCount: number | null }>;
      release(): void;
    }>;
  }
}
