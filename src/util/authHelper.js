import { clearSession } from './session';

export function forceLogin() {
  // May run while rendering: clear quietly
  clearSession({ silent: true });
  window.sessionStorage.setItem('redirect', window.location.pathname);
}


export function handleCheckLoggedIn(sessionExp) {
  if (!sessionExp) {
    return false;
  }
  if (new Date().getTime() > sessionExp * 1000) {
    // Called while rendering: clear quietly
    clearSession({ silent: true });
    return false;
  }
  return true;
}