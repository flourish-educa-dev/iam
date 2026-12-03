'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  FloppyDiskIcon,
} from '@phosphor-icons/react'
import { toast } from 'react-toastify'
import { api } from '@/externals/utils/fe'
import apps from '@/app/iam/apps'
import HeaderApp from '../../_layouts/HeaderApp'
import RoleFeaturePermissionTable from './_partials/RoleFeaturePermissionTable'
import Loading from '@/externals/components/Loading'
import Button from '@/externals/components/Button'
import InputText from '@/externals/components/inputs/InputText'
import { useContextApp } from '../../template'

function RoleFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { ca } = useContextApp()

  const roleId = searchParams.get('id') || ''
  const appCode = searchParams.get('app') || 'kurikulum'

  const isEdit = Boolean(roleId)
  const canManageRole = Boolean(
    ca({
      'iam@hak-akses': isEdit ? ['update', 'create'] : ['create'],
      'kurikulum@role-akses': isEdit ? ['update', 'create'] : ['create'],
    })
  )

  const targetApp = apps.find((a) => a.code === appCode) || apps[1]

  const [titleRoleName, setTitleRoleName] = useState('')
  const [roleName, setRoleName] = useState('')
  const [permissions, setPermissions] = useState<Record<string, string[]>>(
    !isEdit && appCode === 'kurikulum'
      ? {
          'kurikulum@siswa': ['read'],
          'kurikulum@guru-pegawai': ['read'],
          'kurikulum@kelas': ['read'],
          'kurikulum@mata-pelajaran': ['read'],
          'kurikulum@penilaian': ['read'],
        }
      : {}
  )
  const [isLoading, setIsLoading] = useState(isEdit)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!roleId) return
    setIsLoading(true)
    api({ url: `/iam/api/role?filters=["id","=","${roleId}"]` })
      .then(async (res) => {
        if (res.status === 200) {
          const roleData = (await res.json())?.data?.[0]
          if (roleData) {
            setTitleRoleName(roleData.name || '')
            setRoleName(roleData.name || '')
            if (roleData.permissions && Object.keys(roleData.permissions).length > 0) {
              setPermissions(roleData.permissions)
            }
          }
        } else {
          toast.error('Gagal memuat data peran')
        }
      })
      .catch(() => {
        toast.error('Terjadi kesalahan saat memuat peran')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [roleId])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!roleName.trim()) {
      toast.error('Nama peran wajib diisi')
      return
    }

    const autoCode = `${appCode}|${roleName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}`

    setIsSaving(true)
    try {
      const payloadPermissions = {
        ...permissions,
        _app: appCode,
      }

      if (isEdit) {
        const res = await api({
          url: `/iam/api/role/${roleId}`,
          method: 'PUT',
          body: {
            name: roleName.trim(),
            code: autoCode,
            permissions: payloadPermissions,
          },
        })
        const json = await res.json()
        if (res.status === 200) {
          toast.success(json.message || `Peran "${roleName}" berhasil diperbarui!`)
          router.push('/iam/hak-akses')
        } else {
          toast.error(json.message || 'Gagal memperbarui peran')
        }
      } else {
        const res = await api({
          url: '/iam/api/role',
          method: 'POST',
          body: {
            name: roleName.trim(),
            code: autoCode,
            permissions: payloadPermissions,
          },
        })
        const json = await res.json()
        if (res.status === 200) {
          toast.success(json.message || `Peran "${roleName}" berhasil dibuat di ${targetApp.label}!`)
          router.push('/iam/hak-akses')
        } else {
          toast.error(json.message || 'Gagal membuat peran baru')
        }
      }
    } catch {
      toast.error('Terjadi kesalahan saat menghubungi server')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="app-container">
      <HeaderApp
        breadcumbs={[
          { label: 'Home', url: '/iam' },
          { label: 'Hak Akses', url: '/iam/hak-akses' },
          { label: isEdit ? 'Edit Role' : 'Tambah Role', url: '#' },
        ]}
      />
      <section className="sm:mt-2 mb-12">
        <div className="card">
          <div className="card-body p-0">
            {!canManageRole ? (
              <Loading statusCode={403} className="min-h-[300px]" />
            ) : (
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
                          {isEdit ? `Role Module ${titleRoleName || targetApp.label}` : `Tambah Role ${targetApp.label}`}
                        </h2>
                        <span className="text-base flex items-center shrink-0">
                          {targetApp.icon}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isEdit
                          ? `Pengaturan wewenang hak akses fitur pada peran ${titleRoleName}`
                          : `Formulir pembuatan role baru pada sub-aplikasi ${targetApp.label}`}
                      </p>
                    </div>
                  </div>

                  {isEdit && (
                    <div>
                      <Link
                        href={`/iam/hak-akses/pengguna?id=${roleId}&app=${appCode}`}
                        className="text-xs font-medium text-slate-500 hover:text-primary transition-colors inline-flex items-center gap-1 group"
                        title="Buka Daftar Pengguna Role"
                      >
                        <span>Pengguna Role</span>
                        <ArrowUpRightIcon weight="bold" className="text-xs text-slate-400 group-hover:text-primary transition-colors" />
                      </Link>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-6 flex-1">
                  {isLoading ? (
                    <Loading className="py-16" />
                  ) : (
                    <form onSubmit={handleSave} className="space-y-6">
                      <div className="space-y-1.5 w-full">
                        <InputText
                          name="role_name"
                          label="Nama Role"
                          value={roleName}
                          onChange={(e) => setRoleName(e.target.value)}
                          placeholder="Masukkan nama role..."
                          required
                        />
                        {roleName.trim() ? (
                          <div className="flex items-center gap-1.5 text-xs italic">
                            <span className="text-slate-400 font-normal">Auto generate code:</span>
                            <span className="font-mono text-slate-600 font-medium">
                              {appCode}|{roleName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')}
                            </span>
                          </div>
                        ) : <div className='h-4' />}
                      </div>

                      <RoleFeaturePermissionTable
                        appCode={appCode}
                        permissions={permissions}
                        onChange={setPermissions}
                      />

                      <div className="pt-3">
                        <Button
                          type="submit"
                          isLoading={isSaving}
                          className="w-full h-11 px-5 rounded-xl text-sm font-semibold shadow-xs"
                        >
                          <FloppyDiskIcon weight="bold" className="text-base" />
                          <span>Simpan</span>
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default function RoleFormPage() {
  return (
    <Suspense fallback={<Loading className="py-12" />}>
      <RoleFormContent />
    </Suspense>
  )
}
