import { clearSession, logout, needsRefresh, refreshSession, saveSession } from './session';
import { request } from './request';

jest.mock('react-toastify', () => ({ toast: { error: jest.fn() } }));

// A JWT whose payload only matters for its exp
function jwt(expSeconds) {
  const b64 = (o) => btoa(JSON.stringify(o)).replace(/=+$/, '');
  return `${b64({ alg: 'HS256' })}.${b64({ sub: 'u1', exp: expSeconds })}.sig`;
}
const now = () => Math.floor(Date.now() / 1000);

function json(status, body) {
  return Promise.resolve({ status, json: () => Promise.resolve(body) });
}
const ok = (data) => json(200, { meta: { ok: true }, data });
const unauthorized = () => json(401, { meta: { ok: false, message: 'Vui lòng đăng nhập!' } });

beforeEach(() => {
  localStorage.clear();
  global.fetch = jest.fn();
});

describe('saveSession', () => {
  it('keeps the session until the refresh token ends', () => {
    const info = saveSession({ token: jwt(now() + 900), refreshToken: 'r1', refreshExp: now() + 86400 * 30, user: { _id: 'u1' } });
    expect(info.sessionExp).toBeGreaterThan(now() + 86400 * 29);
    expect(localStorage.getItem('refreshToken')).toBe('r1');
  });

  it('works with an older API that sends no refresh token', () => {
    const exp = now() + 86400;
    const info = saveSession({ token: jwt(exp), user: { _id: 'u1' } });
    expect(info.sessionExp).toBe(exp);
    expect(localStorage.getItem('refreshToken')).toBeNull();
  });
});

describe('refreshSession', () => {
  it('trades the refresh token for a new pair', async () => {
    saveSession({ token: jwt(now() - 10), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch.mockReturnValueOnce(ok({ token: jwt(now() + 900), refreshToken: 'r2', refreshExp: now() + 2000, user: { _id: 'u1' } }));
    await expect(refreshSession()).resolves.toBe(true);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ refreshToken: 'r1' });
    expect(localStorage.getItem('refreshToken')).toBe('r2');
    expect(needsRefresh()).toBe(false);
  });

  it('asks the API only once for calls made together', async () => {
    saveSession({ token: jwt(now() - 10), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch.mockReturnValue(ok({ token: jwt(now() + 900), refreshToken: 'r2', refreshExp: now() + 2000, user: {} }));
    await Promise.all([refreshSession(), refreshSession(), refreshSession()]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('ends the session when the API refuses the refresh token', async () => {
    saveSession({ token: jwt(now() - 10), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch.mockReturnValueOnce(unauthorized());
    await expect(refreshSession()).resolves.toBe(false);
    expect(localStorage.getItem('userInfo')).toBeNull();
  });

  it('keeps the session when the network is down', async () => {
    saveSession({ token: jwt(now() - 10), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(refreshSession()).resolves.toBe(false);
    expect(localStorage.getItem('refreshToken')).toBe('r1');
  });
});

describe('request with an expired access token', () => {
  it('refreshes first, then sends the new token', async () => {
    saveSession({ token: jwt(now() - 10), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    const fresh = jwt(now() + 900);
    fetch
      .mockReturnValueOnce(ok({ token: fresh, refreshToken: 'r2', refreshExp: now() + 2000, user: {} }))
      .mockReturnValueOnce(ok({ blogs: [] }));
    await expect(request.get('api/blogs')).resolves.toEqual({ blogs: [] });
    expect(fetch.mock.calls[1][1].headers.Authorization).toBe(`Bearer ${fresh}`);
  });

  it('retries once after a 401', async () => {
    saveSession({ token: jwt(now() + 900), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch
      .mockReturnValueOnce(unauthorized())
      .mockReturnValueOnce(ok({ token: jwt(now() + 900), refreshToken: 'r2', refreshExp: now() + 2000, user: {} }))
      .mockReturnValueOnce(ok({ saved: true }));
    await expect(request.postJson('api/things', {})).resolves.toEqual({ saved: true });
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('does not refresh around a wrong password', async () => {
    saveSession({ token: jwt(now() + 900), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch.mockReturnValueOnce(json(401, { meta: { ok: false, message: 'Sai mật khẩu' } }));
    await expect(request.post('api/auth/local', {})).rejects.toThrow('Sai mật khẩu');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('logout', () => {
  it('clears the session and ends it on the server', async () => {
    saveSession({ token: jwt(now() + 900), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    fetch.mockReturnValueOnce(ok(null));
    await logout();
    expect(localStorage.getItem('token')).toBeNull();
    expect(fetch.mock.calls[0][0]).toMatch(/api\/auth\/logout$/);
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ refreshToken: 'r1' });
  });

  it('clearSession leaves nothing behind', () => {
    saveSession({ token: jwt(now() + 900), refreshToken: 'r1', refreshExp: now() + 1000, user: { _id: 'u1' } });
    clearSession();
    expect(['token', 'refreshToken', 'userInfo'].map((k) => localStorage.getItem(k))).toEqual([null, null, null]);
  });
});
