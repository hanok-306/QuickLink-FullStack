import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { LinkRecord, LinkStore } from './types.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'links.json');

export class JsonLinkStore implements LinkStore {
  private async read(): Promise<LinkRecord[]> {
    try {
      const raw = await fs.readFile(DATA_FILE, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed as LinkRecord[] : [];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
  }
  private async write(links: LinkRecord[]): Promise<void> {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(links, null, 2), 'utf8');
  }
  async all() { return (await this.read()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }
  async findByCode(code: string) { return (await this.read()).find(link => link.code === code); }
  async findById(id: string) { return (await this.read()).find(link => link.id === id); }
  async create(link: LinkRecord) { const links = await this.read(); links.push(link); await this.write(links); }
  async update(link: LinkRecord) { const links = await this.read(); const i = links.findIndex(item => item.id === link.id); if (i >= 0) { links[i] = link; await this.write(links); } }
  async remove(id: string) { const links = await this.read(); const next = links.filter(link => link.id !== id); if (next.length === links.length) return false; await this.write(next); return true; }
}
