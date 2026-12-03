'use client'

import Button from "@/externals/components/Button";
import InputPassword from "@/externals/components/inputs/InputPassword";
import InputText from "@/externals/components/inputs/InputText";
import { useFormManager } from "@/externals/utils/client";
import { api } from "@/externals/utils/fe";
import { ArrowRightIcon, WarningIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SubmitEvent, Suspense, useEffect } from "react";

export default function LoginModal() {
  return (<Suspense fallback={null}><Child /></Suspense>);
}

function Child() {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const fm = useFormManager();
  const paramLogin = Number(searchParams.get('login') ?? 0);
  const hasAuthed = typeof window !== 'undefined' && Boolean(sessionStorage.getItem('userAuthed'));



  /**
   * Function handler
   */
  function onSubmitLogin(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    fm.setStatusCode(202);
    api({ url: '/iam/api/login', method: 'POST', body: fm?.values ?? {} }).then(async (res) => {
      fm.setStatusCode(res.status);
      const { invalids, userRole } = await res.json();
      if (res.status == 200) {
        setTimeout(() => {
          const params = new URLSearchParams(location.search);
          params.set('ur', userRole?.id ?? '');
          params.delete('login');
          location.replace(`${location.pathname}?${params.toString()}`);
        }, 300);
      } else if (res.status == 422 && invalids) fm?.setInvalids((prev) => ({ ...prev, ...invalids }));
    });
  }



  /**
   * Use effect
   */
  useEffect(() => {
    if (paramLogin) {
      if (paramLogin == 2 && !hasAuthed) {
        const warning = document.getElementById('modal-login-warning');
        if (warning) warning.style.display = 'flex';
      }
      const modal = document.getElementById('modal-login');
      if (modal) modal.style.display = 'block';
    }
  }, [paramLogin, hasAuthed]);



  /**
   * Render JSX
   */
  return (
    <div id='modal-login' style={{ display: 'none' }} className="bg-black/40 z-50 fixed inset-0 overflow-y-auto">
      <div
        className="min-h-screen flex items-center justify-center p-4"
        onClick={(e) => {
          if (!(e.target as HTMLDivElement).closest('.card')) {
            if (hasAuthed) {
              const params = new URLSearchParams(searchParams);
              params.delete('login');
              const queryString = params.toString();
              router.replace(queryString ? `${pathName}?${queryString}` : pathName);
            }
            const warning = document.getElementById('modal-login-warning');
            if (warning) warning.style.display = 'none';
            const modal = document.getElementById('modal-login');
            if (modal) modal.style.display = 'none';
          }
        }}
      >
        <div className="card px-2 sm:px-8 py-6 bg-white w-full max-w-md">
          <div
            id="modal-login-warning"
            style={{ display: 'none' }}
            className="bg-red-100 text-red-500 rounded-md px-4 py-2 mb-4 text-xs font-medium tracking-wide items-center gap-2"
          >
            <WarningIcon weight="bold" className="text-base" />
            <span>Login terlebih dahulu untuk membuka fitur ini!</span>
          </div>
          <Image
            src={"/public/main-logo.png"}
            alt='logo-app'
            width={150}
            height={150}
            style={{ height: 'auto', width: '3.5rem' }}
            className='mb-[1.25rem]'
          />
          <div className='mb-2'>
            <div className='text-xl'>Masuk ke akun pengguna</div>
            <div className='text-xs text-gray-700 mt-1'>Jaga username dan password anda tetap aman</div>
          </div>
          <form onSubmit={onSubmitLogin}>
            <InputText fm={fm} name='username' validation={{ required: true }} />
            <div className="flex items-end gap-2">
              <div className='grow'>
                <InputPassword fm={fm} name='password' validation={{ required: true }} />
              </div>
              <Button
                className={`aspect-square px-0 ${fm?.invalids?.password?.length ? 'mb-6' : ''}`}
                children={<ArrowRightIcon className='text-base' />}
                isLoading={fm.statusCode == 202}
              />
            </div>
          </form>
          <div className='mt-[3rem]'>
            <p className="text-center text-gray-500 text-xs">
              &copy;2025 YAMORE. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
