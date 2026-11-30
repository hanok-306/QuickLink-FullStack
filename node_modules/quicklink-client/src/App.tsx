import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BarChart3, Check, Copy, Link2, LoaderCircle, Plus, Search, Sparkles, Trash2, Zap } from 'lucide-react';
import { api, shortUrl } from './api';
import type { LinkRecord } from './types';

export default function App() {
  const [links, setLinks] = useState<LinkRecord[]>([]);
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState('');

  const refresh = useCallback(async () => {
    try { const data = await api.list(); setLinks(data.links); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load links.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const filtered = useMemo(() => links.filter(link => `${link.originalUrl} ${link.code}`.toLowerCase().includes(search.toLowerCase())), [links, search]);
  const totalClicks = links.reduce((sum, link) => sum + link.clicks, 0);

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault(); setError(''); setNotice(''); setSaving(true);
    try { const result = await api.create(url.trim(), customCode.trim()); setLinks(current => [result.link, ...current]); setUrl(''); setCustomCode(''); setNotice('Your short link is ready.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not create link.'); }
    finally { setSaving(false); }
  }
  async function copy(value: string, id: string) {
    try { await navigator.clipboard.writeText(value); setCopied(id); window.setTimeout(() => setCopied(''), 1600); }
    catch { setError('Clipboard access was blocked. Copy the link manually.'); }
  }
  async function remove(id: string) {
    if (!window.confirm('Delete this short link?')) return;
    try { await api.remove(id); setLinks(current => current.filter(link => link.id !== id)); setNotice('Link deleted.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete link.'); }
  }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-icon"><Link2 size={20}/></span>quick<span>link</span></a><div className="top-note"><span className="live-dot"/> Your links, simplified</div></header>
    <section className="hero" id="top"><div className="eyebrow"><Sparkles size={14}/> THE SMARTER WAY TO SHARE</div><h1>Long links.<br/><em>Short stories.</em></h1><p className="hero-copy">Turn bulky URLs into clean, memorable links.<br/>Share less clutter and track every click.</p></section>
    <section className="create-card"><div className="card-heading"><div><div className="mini-label">CREATE A SHORT LINK</div><h2>Make it memorable.</h2></div><span className="bolt"><Zap size={18}/></span></div>
      <form onSubmit={handleCreate}><label htmlFor="url">Paste your long URL</label><div className="url-field"><Link2 size={18}/><input id="url" type="url" placeholder="https://example.com/my-really-long-link" value={url} onChange={e => setUrl(e.target.value)} required/></div>
      <label htmlFor="code" className="optional-label">Custom alias <span>OPTIONAL</span></label><div className="alias-field"><span>quick.link/</span><input id="code" placeholder="your-name" value={customCode} maxLength={20} onChange={e => setCustomCode(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}/></div>
      <button className="create-button" disabled={saving}>{saving ? <LoaderCircle className="spin" size={18}/> : <Plus size={18}/>} {saving ? 'Creating your link...' : 'Create short link'} <ArrowUpRight size={17}/></button></form>
      {error && <div className="alert error">{error}</div>}{notice && !error && <div className="alert success"><Check size={15}/>{notice}</div>}
      <div className="privacy-note">Free to use <span>·</span> No account needed <span>·</span> Your links stay yours</div>
    </section>
    <section className="stats-row"><div className="stat"><span className="stat-icon"><Link2 size={17}/></span><div><strong>{links.length}</strong><small>LINKS CREATED</small></div></div><div className="stat"><span className="stat-icon"><BarChart3 size={17}/></span><div><strong>{totalClicks.toLocaleString()}</strong><small>TOTAL CLICKS</small></div></div><div className="stat"><span className="stat-icon"><Zap size={17}/></span><div><strong>Live</strong><small>CLICK TRACKING</small></div></div></section>
    <section className="links-section"><div className="list-heading"><div><div className="mini-label">YOUR COLLECTION</div><h2>Recent links <span>{links.length}</span></h2></div><div className="searchbox"><Search size={16}/><input aria-label="Search links" placeholder="Search links..." value={search} onChange={e => setSearch(e.target.value)}/></div></div>
      {loading ? <div className="empty"><LoaderCircle className="spin"/> Loading your links...</div> : filtered.length === 0 ? <div className="empty"><div className="empty-icon"><Link2 size={23}/></div><strong>{search ? 'No matching links' : 'Nothing shortened yet'}</strong><p>{search ? 'Try another search term.' : 'Your new short links will show up here.'}</p></div> : <div className="link-list">{filtered.map(link => { const short = shortUrl(link.code); return <article className="link-item" key={link.id}><div className="link-symbol"><Link2 size={18}/></div><div className="link-info"><a className="short-link" href={short} target="_blank" rel="noreferrer">{short}<ArrowUpRight size={13}/></a><p title={link.originalUrl}>{link.originalUrl}</p><small>{new Date(link.createdAt).toLocaleDateString()} · {link.clicks} {link.clicks === 1 ? 'click' : 'clicks'}</small></div><div className="link-actions"><button className="icon-button copy-button" onClick={() => void copy(short, link.id)} aria-label="Copy short link">{copied === link.id ? <Check size={17}/> : <Copy size={17}/>}<span>{copied === link.id ? 'Copied' : 'Copy'}</span></button><button className="icon-button delete-button" onClick={() => void remove(link.id)} aria-label="Delete link"><Trash2 size={16}/></button></div></article>; })}</div>}
    </section>
    <footer><span className="footer-brand"><Link2 size={14}/> quicklink</span><span>Make every character count.</span></footer>
  </main>;
}
