import Link from 'next/link'
import { usePathname } from 'next/navigation';
import { cn } from '@/externals/utils/fe';
import { checkAccess } from '@/internals/utils/auth';
import { useContextApp } from '../template';



export function toggleSidebar(classNameBody = 'sidebar-showed', show?: boolean) {
  const clsBody = document.body.classList;
  if (show == undefined) show = !clsBody.contains(classNameBody);
  if (show) clsBody.add(classNameBody);
  else clsBody.remove(classNameBody);
  localStorage.setItem(classNameBody, String(show));
}



export default function Sidebaritems({ sidebarItems, keywordMenu }: { sidebarItems: typeMenus; keywordMenu?: string; }) {
  const { userAuthed } = useContextApp();
  const pathNames = usePathname().split('/');
  const iamRole = userAuthed?.roles?.['iam'];



  return (<>
    <style>{`
      .current-sidebar-link-active::before {
        content: "";
        position: absolute;
        background: var(--color-secondary);
        height: 1.8rem;
        width: 4px;
        border-radius: 4px;
        margin-left: -4px
      }
    `}</style>
    {sidebarItems?.map((menuApp, indexMenuApp) => {
      let primarySubMenus: typeSubMenu[] = [];
      const primaryMenuApp = menuApp?.find((ma) => {
        primarySubMenus = (ma.subMenus?.map((subMenu) => subMenu?.find((sm) => !sm.isHide && checkAccess(sm.rules ?? {}, iamRole)))?.filter(Boolean) ?? []) as typeSubMenu[];
        return (!ma.isHide && checkAccess(ma.rules ?? {}, iamRole)) || primarySubMenus?.length;
      });
      if (!primaryMenuApp) return null;
      if (!primaryMenuApp.href) return (
        <div key={indexMenuApp} className={`pt-3 text-2xs font-bold px-3 ${indexMenuApp ? 'border-t mt-4' : ''}`}>
          {primaryMenuApp.label}
        </div>
      );
      if (!String(primaryMenuApp?.label).toLowerCase().includes(keywordMenu ?? '')) return null;
      const isActive = primaryMenuApp.checkIsActive?.(pathNames) || primarySubMenus?.find((psm) => psm?.checkIsActive?.(pathNames));
      return (
        <div key={indexMenuApp} className={`pt-1`}>
          <Link
            href={primaryMenuApp?.href ?? ''}
            className={cn(
              'flex items-center rounded-md cursor-pointer capitalize duration-200 h-[2rem] text-xs sidebar-link',
              { 'bg-black/10 current-sidebar-link-active': isActive },
            )}
          >
            <div className='w-(--h) flex items-center justify-center'>{primaryMenuApp?.icon || '-'}</div>
            <div className="capitalize duration-300 transition-[width]">{primaryMenuApp?.label ?? ''}</div>
          </Link>
        </div>
      )
    })}
  </>)
}
