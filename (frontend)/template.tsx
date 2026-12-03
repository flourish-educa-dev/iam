'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import menuApps from './menuApps';
import Loading from '@/externals/components/Loading';
import TopLoader from 'nextjs-toploader';
import { ToastContainer } from 'react-toastify';
import { api, cn } from '@/externals/utils/fe';
import { usePathname } from 'next/navigation';
import { ContextGlobal } from '@/externals/components/ContextGlobal';
import { checkAccess, getCurrentMenu } from '@/internals/utils/auth';
import NavBar from '@/externals/components/NavBar';
import { UserCircleIcon } from '@phosphor-icons/react';
import Link from 'next/link';
import LoginModal from './_layouts/LoginModal';
import AppBrand from '@/internals/components/AppBrand';

export const ContextApp = createContext({} as {
  userAuthed: typeUserAuthed;
  ca: (rules?: Record<string, string[]>) => string;
  currentMenu?: typeMenus[number][number];
  rules?: Record<string, string[]>;
});

export function useContextApp() {
  return useContext(ContextApp);
}

export default function Template({ children }: { children: React.ReactNode }) {
  const pathName = usePathname();
  const [UserAuthed, setUserAuthed] = useState<typeUserAuthed>({});
  const [StatusCode, setStatusCode] = useState(200);



  /**
   * Use effect
   */
  useEffect(() => {
    const isIframe = typeof window !== 'undefined' && window.parent && window.parent !== window;

    api({ url: `/api/profile`, extension: { ignoreAuth: true } }).then(async (res) => {
      if (res.status == 200) {
        const { user } = await res.json();
        user.statusCode = 200;
        setUserAuthed(user);
        if (!isIframe) sessionStorage.setItem('userAuthed', JSON.stringify(user));
      } else {
        setUserAuthed({ statusCode: res.status });
        setStatusCode(res.status);
      }
    });
  }, []);

  if (typeof window != 'undefined') window.__app = { ...(window.__app ?? {}), appCode: 'iam' };



  /**
   * Default RBAC
   */
  const { currentMenu, rules } = getCurrentMenu(menuApps, pathName.split('/'), UserAuthed);
  const ca = (targetRules?: Record<string, string[]>) => {
    if (!targetRules || !Object.keys(targetRules).length) return 'rules-empty';
    for (const [ruleFeature] of Object.entries(targetRules)) {
      const appCode = ruleFeature.split('@')[0];
      const matched = checkAccess(targetRules, UserAuthed?.roles?.[appCode]);
      if (matched) return matched;
    }
    return '';
  };
  const isCanAccess = ca(rules);
  let statusCode = StatusCode;
  if ([200, 202, 422].includes(StatusCode)) {
    if (UserAuthed.statusCode && UserAuthed.statusCode != 200) statusCode = UserAuthed.statusCode;
    else if (!isCanAccess) statusCode = 403;
  }

  const enabledMenus = menuApps
    .map((group) =>
      group.filter((m) => {
        if (m.isHide) return false;
        if (m.rules && !ca(m.rules)) return false;
        return true;
      })
    )
    .filter((group) => group.length > 0);



  /**
   * Render JSX
   */
  return (
    <ContextGlobal.Provider value={{ UserAuthed, setUserAuthed, StatusCode, setStatusCode }}>
      <ContextApp.Provider value={{ userAuthed: UserAuthed, ca, currentMenu, rules }}>
        <div className='min-h-screen'>{/* sm:bg-slate-100 mx-auto max-w-screen-2xl */}
          <style>{`
            .app-container {
              max-width: 105rem;
              margin-left: auto;
              margin-right: auto;
            }
          `}</style>
          <NavBar
            id="navbar_iam"
            leftElement={
              <div className='hidden sm:flex items-center'>
                <AppBrand />
              </div>
            }
            rightElement={
              <div className='hidden sm:flex items-center sm:gap-2 ml-auto'>
                {UserAuthed?.id ? (
                  <Link href={`/profil`} className='flex items-center gap-1 hover:bg-white/20 rounded-full px-1 cursor-pointer'>
                    <UserCircleIcon className='text-3xl mt-1' />
                    <div className='max-lg:hidden text-2xs tracking-wide'>
                      <div className='font-semibold leading-3'>{UserAuthed.name}</div>
                      <div className='leading-2 my-px'>{UserAuthed.username}</div>
                    </div>
                  </Link>
                ) : (
                  <Link
                    href={'/login'}
                    className='btn px-6 font-medium tracking-wider'
                    title='Login ke akun'
                  >Login</Link>
                )}
              </div>
            }
            className={cn(
              "font-roboto",
              "sm:[&>div]:grid [&>div]:grid-cols-[1fr_auto_1fr]",
            )}
            menus={enabledMenus}
          />
          {(UserAuthed?.statusCode && [200, 202, 422].includes(statusCode)) ? children : (
            <Loading statusCode={UserAuthed?.statusCode ? statusCode : undefined} className='h-screen' />
          )}
          <TopLoader color="#fd6300" showSpinner={false} />
          <ToastContainer />
          <LoginModal />
        </div>
      </ContextApp.Provider>
    </ContextGlobal.Provider>
  );
}
