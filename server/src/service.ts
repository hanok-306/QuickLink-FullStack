import { nanoid } from 'nanoid';
import type { LinkRecord, LinkStore } from './types.js';
import { AppError } from './errors.js';

export class LinkService {
  constructor(private store: LinkStore) {}
  async list() { return this.store.all(); }
  async create(originalUrl: string, customCode = ''): Promise<LinkRecord> {
    const code = customCode || nanoid(7);
    if (await this.store.findByCode(code)) throw new AppError(409, 'CODE_TAKEN', 'That short code is already in use.');
    const link: LinkRecord = { id: nanoid(12), code, originalUrl, createdAt: new Date().toISOString(), clicks: 0, lastClickedAt: null };
    await this.store.create(link);
    return link;
  }
  async getByCode(code: string) {
    const link = await this.store.findByCode(code);
    if (!link) throw new AppError(404, 'LINK_NOT_FOUND', 'This short link does not exist.');
    return link;
  }
  async trackAndGet(code: string) {
    const link = await this.getByCode(code);
    link.clicks += 1;
    link.lastClickedAt = new Date().toISOString();
    await this.store.update(link);
    return link;
  }
  async remove(id: string) {
    if (!await this.store.remove(id)) throw new AppError(404, 'LINK_NOT_FOUND', 'Link not found.');
  }
}
