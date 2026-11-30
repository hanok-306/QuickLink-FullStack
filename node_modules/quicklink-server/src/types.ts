export interface LinkRecord {
  id: string;
  code: string;
  originalUrl: string;
  createdAt: string;
  clicks: number;
  lastClickedAt: string | null;
}

export interface LinkStore {
  all(): Promise<LinkRecord[]>;
  findByCode(code: string): Promise<LinkRecord | undefined>;
  findById(id: string): Promise<LinkRecord | undefined>;
  create(link: LinkRecord): Promise<void>;
  update(link: LinkRecord): Promise<void>;
  remove(id: string): Promise<boolean>;
}
