'use client'

import { useState, useEffect, useCallback } from 'react'
import { ShieldCheckIcon } from '@phosphor-icons/react'
import { toast } from 'react-toastify'
import { api } from '@/externals/utils/fe'
import apps from '@/app/iam/apps'
import HeaderApp from '../_layouts/HeaderApp'
import RoleAppTable from './_partials/RoleAppTable'
import { useContextApp } from '../template'
import Loading from '@/externals/components/Loading'

export interface RoleMember {
  id: string
  code: string
  name: string
  isSystem: boolean
  memberCount: number
}

export default function Page() {
  const { ca } = useContextApp()
  const canCreate = Boolean(ca({ 'iam@hak-akses': ['create'], 'kurikulum@role-akses': ['create'] }))
  const canDelete = Boolean(ca({ 'iam@hak-akses': ['delete'], 'kurikulum@role-akses': ['delete'] }))

  const [appRolesState, setAppRolesState] = useState<Record<string, RoleMember[]>>({})
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const moduleApps = apps.filter((app) => app.code !== '')

  const fetchRoles = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await api({ url: '/iam/api/role?per_page=all' })
      if (res.status === 200) {
        const json = await res.json()
        const rawRoles: any[] = json.data || []

        const grouped: Record<string, RoleMember[]> = {}
        moduleApps.forEach((app) => {
          grouped[app.code] = []
        })

        rawRoles.forEach((role) => {
          const perms = role.permissions || {}
          let assignedApp = role.code?.includes('|') ? role.code.split('|')[0] : (perms._app || '')

          if (!assignedApp) {
            for (const key of Object.keys(perms)) {
              const prefix = key.split('@')[0]
              if (prefix && grouped[prefix] !== undefined) {
                assignedApp = prefix
                break
              }
            }
          }

          if (!assignedApp || grouped[assignedApp] === undefined) {
            assignedApp = 'kurikulum'
          }

          grouped[assignedApp].push({
            id: String(role.id),
            code: role.code || `${assignedApp}|${String(role.name).toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
            name: role.name,
            isSystem: Boolean(role.is_system),
            memberCount: Number(role.member_count || 0),
          })
        })

        setAppRolesState(grouped)
      } else {
        toast.error('Gagal memuat daftar peran dari server')
      }
    } catch {
      toast.error('Terjadi kesalahan saat memuat peran')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRoles()
  }, [fetchRoles])

  const handleDuplicateRole = async (appCode: string, role: RoleMember) => {
    try {
      const resRole = await api({ url: `/iam/api/role?filters=["id","=","${role.id}"]` })
      const source = (await resRole.json())?.data?.[0]
      const baseSlug = String(role.name).toLowerCase().replace(/[^a-z0-9]/g, '_')

      const res = await api({
        url: '/iam/api/role',
        method: 'POST',
        body: {
          name: `${role.name} (Salinan)`,
          code: `${appCode}|${baseSlug}_salinan_${Date.now().toString().slice(-4)}`,
          permissions: source?.permissions || {},
        },
      })
      const json = await res.json()
      if (res.status === 200) {
        toast.success(`Berhasil menduplikasi peran "${role.name}"`)
        fetchRoles()
      } else {
        toast.error(json.message || 'Gagal menduplikasi peran')
      }
    } catch {
      toast.error('Gagal menghubungi server')
    } finally {
      setOpenDropdownId(null)
    }
  }

  const handleDeleteRole = async (appName: string, roleId: string, roleName: string, isSystem: boolean) => {
    if (isSystem) {
      toast.error(`Peran bawaan "${roleName}" tidak dapat dihapus.`)
      setOpenDropdownId(null)
      return
    }

    try {
      const res = await api({
        url: '/iam/api/role',
        method: 'DELETE',
        body: { ids: [roleId] },
      })
      const json = await res.json()
      if (res.status === 200) {
        toast.success(json.message || `Peran "${roleName}" di ${appName} berhasil dihapus`)
        fetchRoles()
      } else {
        toast.error(json.message || 'Gagal menghapus peran')
      }
    } catch {
      toast.error('Gagal menghubungi server')
    } finally {
      setOpenDropdownId(null)
    }
  }

  return (
    <main className="app-container">
      <HeaderApp
        breadcumbs={[
          { label: 'Home', url: '/iam' },
          { label: 'Hak Akses', url: '#' },
        ]}
      />
      <section className="sm:mt-2 mb-12">
        <div className="card">
          <div className="card-body p-0">
            <div className="border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-t-xl">
              <div className="flex items-center gap-3">
                <ShieldCheckIcon weight="duotone" className="text-primary text-2xl sm:text-3xl shrink-0" />
                <div>
                  <h2 className="text-base font-bold text-slate-800 leading-snug">
                    Master Peran & Hak Akses
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Daftar master peran per sub-aplikasi beserta pengaturan akses fitur dan user
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-10">
              {isLoading ? (
                <Loading className="py-16" />
              ) : (
                moduleApps.map((app) => (
                  <RoleAppTable
                    key={app.code}
                    app={app}
                    roles={appRolesState[app.code] || []}
                    openDropdownId={openDropdownId}
                    onToggleDropdown={(roleId) =>
                      setOpenDropdownId(openDropdownId === roleId ? null : roleId)
                    }
                    onDuplicateRole={handleDuplicateRole}
                    onDeleteRole={handleDeleteRole}
                    canCreate={canCreate}
                    canDelete={canDelete}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
