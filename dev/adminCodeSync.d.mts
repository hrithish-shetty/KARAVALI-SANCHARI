export interface AdminSyncResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  status(code: number): AdminSyncResponse;
  json(payload: unknown): AdminSyncResponse;
}

export function handleAdminSyncCode(
  req: { method?: string; body?: string },
  res: AdminSyncResponse,
  projectRoot: string
): Promise<unknown>;

export function handleAdminUploadImage(
  req: { method?: string; body?: string },
  res: AdminSyncResponse,
  projectRoot: string
): Promise<unknown>;
