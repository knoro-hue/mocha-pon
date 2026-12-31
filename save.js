// セーブ。端末の中・引き継ぎコード・（Claude のカード版だけ）アカウントへの自動保存
export const KEY = 'mocha-pon-1', TESTKEY = 'mocha-pon-test', OLD = 'mocha-pon-before';
const HEAD = 'MP1.';
export const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const pipe = async (bytes, s) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(s)).arrayBuffer());
const sum = (b) => { let h = 2166136261; for (const x of b) h = Math.imul(h ^ x, 16777619); return (h >>> 0).toString(36); };
// 縮めて、URL に入れられる文字にする。最後に間違い防止の印を付ける
export const pack = async (S) => {
  const { run, ...rest } = S; let b = new TextEncoder().encode(JSON.stringify(rest)), z = 'j'; if (typeof CompressionStream === 'function') { b = await pipe(b, new CompressionStream('deflate-raw')); z = 'z'; }
  let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return HEAD + z + btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.' + sum(b);
};
export const unpack = async (text) => {
  const m = /MP1\.([jz])([\w-]+)\.([0-9a-z]+)/.exec(String(text).replace(/\s+/g, '')); if (!m) throw Error('コードが見つかりません');
  let b; try { b = Uint8Array.from(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)); } catch { throw Error('コードがこわれています'); }
  if (sum(b) !== m[3]) throw Error('コードが途中で切れているようです'); if (b.length > 2e6) throw Error('コードが大きすぎます');
  if (m[1] === 'z') { if (typeof DecompressionStream !== 'function') throw Error('このブラウザは古くて読みこめません'); b = await pipe(b, new DecompressionStream('deflate-raw')); }
  const s = JSON.parse(new TextDecoder().decode(b)); if (!s || typeof s !== 'object' || typeof s.coins !== 'number' || !s.stars) throw Error('このゲームのデータではありません'); return s;
};
// カード版：見ている人だけの場所に保存する。GitHub 版では何もしない
let doc = null, timer = 0, sending = false, waiting = null;
export const cloud = async (local, adopt, note) => {
  if (!window.claude?.use) return; try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return;
    const d = db.doc(`data/users/${id}/save`), snap = await d.get(); if (snap.metadata?.fromCache) return; const r = snap.exists ? snap.data() : null;
    const me = local(), blank = !Object.keys(me.stars || {}).length && !me.reset; // まだ遊んでいない端末では、日時に関係なくアカウントの続きを使う（自分で「さいしょから」を選んだ時は除く）
    if (r?.code && ((r.at || 0) > (me.at || 0) || blank)) adopt(await unpack(r.code)); doc = d; note(true); push(local());
  } catch (e) { console.warn(e); }
};
const send = async () => { if (!doc || sending || !waiting) return; sending = true; const s = waiting; waiting = null; try { await doc.set({ at: s.at || Date.now(), code: await pack(s) }); } catch (e) { console.warn(e); waiting ??= s; } sending = false; };
export const push = (s) => { if (!doc) return; waiting = JSON.parse(JSON.stringify(s)); clearTimeout(timer); timer = setTimeout(send, 2500); };
document.addEventListener('visibilitychange', () => { if (document.hidden) send(); });
