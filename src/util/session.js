import jwt_decode from 'jwt-decode';

// Login state lives in localStorage:
// - token: the access token, short-lived (about 15 minutes)
// - refreshToken: trades for a new pair, lasts 30 days from its last use
// - userInfo: the public profile, with sessionExp = when the session ends
//
// The API is on another site, so a cookie would be a third-party cookie that
// browsers block more and more. localStorage works everywhere; DOMPurify on
// every user HTML keeps scripts that could read it off the page.

const API = () => process.env.REACT_APP_API_BASE_URL;
export const SESSION_EVENT = 'follme-session';
// Refresh a little before the access token runs out
const EARLY_SECONDS = 30;

function tokenExp(token) {
  try {
    return jwt_decode(token).exp ?? 0;
  } catch (err) {
    return 0;
  }
}

function announce() {
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function getAccessToken() {
  return localStorage.getItem('token');
}

export function getRefreshToken() {
  return localStorage.getItem('refreshToken');
}

/** Stores what a login or a refresh answered and returns the user info. */
export function saveSession(response) {
  const { token, refreshToken, refreshExp, user } = response;
  const userInfo = {
    ...user,
    // An older API sends no refresh token: the session ends with the token
    sessionExp: refreshToken && refreshExp ? refreshExp : tokenExp(token),
  };
  localStorage.setItem('token', token);
  if (refreshToken) {
    localStorage.setItem('refreshToken', refreshToken);
  } else {
    localStorage.removeItem('refreshToken');
  }
  localStorage.setItem('userInfo', JSON.stringify(userInfo));
  announce();
  return userInfo;
}

/**
 * @param {{ silent?: boolean }} [opts] silent: do not tell the page, for
 *   callers that run while React renders
 */
export function clearSession({ silent = false } = {}) {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userInfo');
  if (!silent) {
    announce();
  }
}

/** True when the access token is missing or about to run out. */
export function needsRefresh(now = Date.now()) {
  const token = getAccessToken();
  if (!token || token === 'null') {
    return true;
  }
  return tokenExp(token) * 1000 < now + EARLY_SECONDS * 1000;
}

async function callRefresh(refreshToken) {
  let response;
  try {
    response = await fetch(`${API()}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
  } catch (err) {
    // Offline or the API is down: keep the session, try again later
    return false;
  }
  if (response.status === 401) {
    // Only end the session if no other tab refreshed in the meantime
    if (getRefreshToken() === refreshToken) {
      clearSession();
    }
    return false;
  }
  try {
    const body = await response.json();
    if (!body?.meta?.ok || !body.data?.token) {
      return false;
    }
    saveSession(body.data);
    return true;
  } catch (err) {
    return false;
  }
}

function withLock(fn) {
  // One refresh at a time across tabs: a refresh token works only once
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('follme-refresh', fn);
  }
  return fn();
}

let inFlight = null;

/**
 * Gets a new access token with the refresh token. Resolves true when there
 * is a fresh token to use (here or from another tab), false otherwise.
 */
export function refreshSession() {
  const seen = getRefreshToken();
  if (!seen) {
    return Promise.resolve(false);
  }
  if (!inFlight) {
    inFlight = withLock(async () => {
      const current = getRefreshToken();
      if (!current) {
        return false;
      }
      if (current !== seen && !needsRefresh()) {
        // Another tab already refreshed while this one waited
        return true;
      }
      return callRefresh(current);
    }).finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

/** Ends the session here and on the server. */
export async function logout() {
  const refreshToken = getRefreshToken();
  clearSession();
  if (!refreshToken) {
    return;
  }
  try {
    await fetch(`${API()}/api/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      keepalive: true,
    });
  } catch (err) {
    // The token still ends on its own; nothing to tell the user
  }
}
