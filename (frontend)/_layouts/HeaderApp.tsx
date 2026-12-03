'use client';

import { ArrowLeftIcon } from '@phosphor-icons/react';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { ReactNode } from 'react';
import BreadcrumbSlash, { typeBreadcumbItems } from '@/externals/components/breadcumbs/BreadcrumbSlash';
import { cn } from '@/externals/utils/fe';
import Link from 'next/link';

export default function HeaderApp({ breadcumbs, className, rightElement, keepSearchParams, title }: {
  breadcumbs?: typeBreadcumbItems;
  className?: string;
  subMenus?: any;
  rightElement?: ReactNode;
  keepSearchParams?: Record<number, string[]>;
  title?: ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pathNames = pathname.split('/');

  const breadcumbItems = breadcumbs?.length ? breadcumbs : pathNames.map((pn, indexPn) => {
    let label = pn;
    let url = `/${pathNames.slice(0, indexPn + 1).filter(Boolean).join('/')}`;
    if (indexPn == 0) label = 'Home';
    else if (pn == 'form') label = `Form ${pathNames[indexPn - 1]}`;
    if (keepSearchParams?.[indexPn]) {
      const params = new URLSearchParams();
      keepSearchParams?.[indexPn].forEach((key) => {
        const val = searchParams.get(key);
        if (val) params.set(key, val);
      });
      if (params.size) url += '?' + params.toString();
    }
    return ({ label: label.replace('-', ' '), url });
  });
  const prevItem = breadcumbItems?.[breadcumbItems.length - 2];

  return (
    <header className={cn('max-sm:bg-white max-sm:sticky top-0 z-5 flex flex-col sm:flex-col-reverse max-sm:border-b')}>
      <div className={cn('grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-2 sm:gap-4 text-nowrap px-4 sm:px-2 pb-1 pt-2 sm:py-8', className)}>
        <Link href={(prevItem?.url ?? '#')}>
          <div className='header-icon-square max-sm:ml-[-.5rem]'>
            <ArrowLeftIcon className='text-2xl' />
          </div>
        </Link>

        <BreadcrumbSlash
          items={breadcumbItems}
          title={title}
          className={cn("[&>.x-breadcumb-nav]:hidden [&>.x-breadcumb-nav]:sm:flex",
            `[&>.x-breadcumb-title]:text-center [&>.x-breadcumb-title]:sm:text-left`,
            '[&>.x-breadcumb-title]:mt-0 [&>.x-breadcumb-title]:sm:text-2xl',
            '[&>.x-breadcumb-title]:text-base'
          )}
        />

        {rightElement}
      </div>

      {/* bg-top-right */}
      <div className='relative'>
        <Image
          src={`/public/shape-right.svg`}
          alt='background top right'
          height={80000}
          width={20000}
          className='absolute z-[-1] right-[1rem] w-[400px] max-lg:hidden'
        />
      </div>
    </header>
  );
}
