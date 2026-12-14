// Shared by the customer and staff pages.
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const put = (v) => (v instanceof Safe ? v.s : Array.isArray(v) ? v.map(put).join('') : v === false || v == null ? '' : esc(v));

// Everything placed in an html`` template is escaped unless it came from html`` itself.
export const html = (parts, ...vals) => new Safe(parts.reduce((out, p, i) => out + put(vals[i - 1]) + p));
export const $ = (sel, el = document) => el.querySelector(sel);
export const set = (el, safe) => { el.innerHTML = String(safe); };

export const money = (ngwee) => `K${ngwee % 100 ? (ngwee / 100).toFixed(2) : (ngwee / 100).toLocaleString('en-ZM')}`;
export const time = (ms) => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export async function api(url, body, method) {
  let res, data;
  // Weak signal can leave a request hanging, so give up after 15 seconds and let the person try again.
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  try {
    res = await fetch(url, body === undefined && !method ? { signal: stop.signal } : {
      method: method || 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}), signal: stop.signal,
    });
    data = await res.json().catch((e) => { if (stop.signal.aborted) throw e; return {}; });
  } catch {
    throw Object.assign(new Error('The connection dropped. Check your signal and try again.'), { status: 0, data: {} });
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), { status: res.status, data });
  return data;
}

let timer;
export function toast(message, bad = false) {
  const t = $('#toast');
  t.textContent = message;
  t.className = bad ? 'show bad' : 'show';
  clearTimeout(timer);
  timer = setTimeout(() => { t.className = ''; }, bad ? 6000 : 3000);
}

const paths = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  back: 'M15 5l-7 7 7 7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5L21 21',
  close: 'M6 6l12 12M18 6L6 18',
  camera: 'M3.5 8h4L9 5.5h6L16.5 8h4v11h-17zM12 10a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4',
  bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
};
export const brand = html`<span class="brand"><img src="/img/mark.webp" alt="" width="46" height="46">P&amp;A Digital</span>`;
export const icon = (n) => new Safe(`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n]}"/></svg>`);
