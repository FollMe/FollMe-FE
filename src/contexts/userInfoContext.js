import { useState, useEffect, createContext } from "react";
import { SESSION_EVENT } from "util/session";

const UserInfoContext = createContext();

const initUserInfo = JSON.parse(localStorage.getItem('userInfo')) ?? {};

const UserInfoProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(initUserInfo);

  // Keep in step with logins, refreshes and logouts, also from other tabs
  useEffect(() => {
    const sync = () => setUserInfo(JSON.parse(localStorage.getItem('userInfo')) ?? {});
    const onStorage = (e) => {
      if (e.key === 'userInfo' || e.key === null) sync();
    };
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return (
    <UserInfoContext.Provider value={{ userInfo, setUserInfo }} >
      {children}
    </UserInfoContext.Provider>
  )
}

export { UserInfoContext, UserInfoProvider };