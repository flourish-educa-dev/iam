'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
} from '@phosphor-icons/react'
import { api } from '@/externals/utils/fe'
import apps from '@/app/iam/apps'
import HeaderApp from '../../_layouts/HeaderApp'
import RoleUserList from './_partials/RoleUserList'
import Loading from '@/externals/components/Loading'
import { useContextGlobal } from '@/externals/components/ContextGlobal'

function RolePenggunaContent() {
  const { setStatusCode } = useContextGlobal()
  const searchParams = useSearchParams()

  const roleId = searchParams.get('id') || '1'
  const appCode = searchParams.get('app') || 'kurikulum'

  const targetApp = apps.find((a) => a.code === appCode) || apps[1]
  const [roleName, setRoleName] = useState('Role')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!roleId) {
      setStatusCode?.(404)
      return
    }
    setIsLoading(true)
    api({ url: `/iam/api/role?filters=["id","=","${roleId}"]` })
      .then(async (res) => {
        if (res.status === 200) {
          const roleData = (await res.json())?.data?.[0]
          if (roleData?.name) {
            setRoleName(roleData.name)
            setStatusCode?.(200)
          } else {
            setStatusCode?.(404)
          }
        } else {
          setStatusCode?.(res.status)
        }
      })
      .catch(() => {
        setStatusCode?.(500)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [roleId, setStatusCode])

  return (
    <main className="app-container">
      <HeaderApp
        breadcumbs={[
          { label: 'Home', url: '/iam' },
          { label: 'Hak Akses', url: '/iam/hak-akses' },
          { label: 'Pengguna Role', url: '#' },
        ]}
      />
      <section className="sm:mt-2 mb-12">
        <div className="card">
          <div className="card-body p-0">
            <div className="flex flex-col flex-1">
              <div className="border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-3 bg-white rounded-t-xl">
                <div className="flex items-center gap-3">
                  <Link
                    href="/iam/hak-akses"
                    className="btn-flat h-8 w-8 p-0 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 shrink-0 inline-flex items-center justify-center transition-colors"
                    title="Kembali ke Daftar Role"
                  >
                    <ArrowLeftIcon weight="bold" className="text-base" />
                  </Link>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-slate-800 leading-snug">
                        Role Module {roleName}
                      </h2>
                      <span className="text-base flex items-center shrink-0">
                        {targetApp.icon}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Daftar pengguna yang ditugaskan pada peran {roleName} ({targetApp.label})
                    </p>
                  </div>
                </div>

                <div>
                  <Link
                    href={`/iam/hak-akses/form?id=${roleId}&app=${appCode}`}
                    className="text-xs font-medium text-slate-500 hover:text-primary transition-colors inline-flex items-center gap-1 group"
                    title="Buka Pengaturan Hak Akses Role"
                  >
                    <span>Hak Akses Role</span>
                    <ArrowUpRightIcon weight="bold" className="text-xs text-slate-400 group-hover:text-primary transition-colors" />
                  </Link>
                </div>
              </div>

              <div className="p-6 space-y-6 flex-1">
                {isLoading ? (
                  <Loading className="py-16" />
                ) : (
                  <RoleUserList roleId={roleId} roleName={roleName} appLabel={targetApp.label} />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default function RolePenggunaPage() {
  return (
    <Suspense fallback={<Loading className="py-12" />}>
      <RolePenggunaContent />
    </Suspense>
  )
}
