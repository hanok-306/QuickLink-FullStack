export interface LinkRecord { id: string; code: string; originalUrl: string; createdAt: string; clicks: number; lastClickedAt: string | null; }
export interface ApiError { error?: { code?: string; message?: string; details?: string[] }; }
