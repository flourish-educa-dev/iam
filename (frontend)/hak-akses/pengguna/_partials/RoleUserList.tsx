'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  PlusIcon,
  UserMinusIcon,
} from '@phosphor-icons/react'
import { toast } from 'react-toastify'
import Table, { typeDataTable } from '@/externals/components/tables/Table'
import Search from '@/externals/components/Search'
import Loading from '@/externals/components/Loading'
import Button from '@/externals/components/Button'
import { useFormManager } from '@/externals/utils/client'
import { api } from '@/externals/utils/fe'
import AddRoleUserModal from './AddRoleUserModal'
import { useContextApp } from '../../../template'

export interface RoleUserItem {
  id: string
  name: string
  username: string
  email: string
  nip?: string
  nisn?: string
  unit: string
  userType: 'guru' | 'siswa'
  status: 'active' | 'inactive'
}

interface RoleUserListProps {
  roleId: string
  roleName: string
  appLabel?: string
}

function mapUserResponse(rawUsers: any[]): RoleUserItem[] {
  return (rawUsers || []).map((u: any) => {
    const others = u.others || {}
    return {
      id: String(u.id),
      name: u.name,
      username: u.username,
      email: u.email || `${u.username}@sekolah.sch.id`,
      nip: others?.nip || u.uuid || '',
      nisn: others?.nisn || u.uuid || '',
      unit: others?.unit || (String(u.user_type).toLowerCase() === 'siswa' ? 'Siswa' : 'Unit Sekolah'),
      userType: String(u.user_type).toLowerCase() === 'siswa' ? 'siswa' : 'guru',
      status: u.blocked_at ? 'inactive' : 'active',
    }
  })
}

export default function RoleUserList({ roleId, roleName, appLabel = 'IAM' }: RoleUserListProps) {
  const { ca } = useContextApp()
  const canEditRoleUsers = Boolean(
    ca({
      'iam@hak-akses': ['create', 'update', 'delete'],
      'kurikulum@role-akses': ['create', 'update', 'delete'],
    })
  )
  const [users, setUsers] = useState<RoleUserItem[]>([])
  const [candidates, setCandidates] = useState<RoleUserItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const fmParams = useFormManager()

  const loadUsersAndCandidates = useCallback(async () => {
    setIsLoading(true)
    try {
      const [resUsers, resCandidates] = await Promise.all([
        api({ url: `/iam/api/user?role_ids=${roleId}&per_page=1000` }),
        api({ url: `/iam/api/user?not_in_role_ids=${roleId}&per_page=1000` }),
      ])

      if (resUsers.status === 200) {
        const json = await resUsers.json()
        setUsers(mapUserResponse(json.data || []))
      }

      if (resCandidates.status === 200) {
        const json = await resCandidates.json()
        setCandidates(mapUserResponse(json.data || []))
      }
    } catch {
      toast.error('Gagal memuat pengguna peran')
    } finally {
      setIsLoading(false)
    }
  }, [roleId])

  useEffect(() => {
    loadUsersAndCandidates()
  }, [loadUsersAndCandidates])

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.nip && u.nip.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (u.nisn && u.nisn.toLowerCase().includes(searchQuery.toLowerCase())) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const [dataTable, setDataTable] = useState<typeDataTable>({
    data: filteredUsers,
    rowSelecteds: [],
    paginate: { page: 1, per_page: 10, total: filteredUsers.length, total_pages: 1 },
    statusCode: 200,
  })

  useEffect(() => {
    setDataTable((prev) => ({
      ...prev,
      data: filteredUsers,
      paginate: { page: 1, per_page: 10, total: filteredUsers.length, total_pages: 1 },
      statusCode: 200,
    }))
  }, [searchQuery, users, filteredUsers.length])

  const handleUnsetRoles = async (targetUsers: RoleUserItem[], clearSelection = false) => {
    if (!targetUsers?.length) return
    try {
      const res = await api({
        url: '/iam/api/role/user',
        method: 'DELETE',
        body: { role_id: roleId, user_ids: targetUsers.map((u) => u.id) },
      })
      const json = await res.json()
      if (res.status === 200) {
        const defaultMsg =
          targetUsers.length === 1
            ? `Role "${roleName}" berhasil di-unset dari pengguna "${targetUsers[0].name}"`
            : `${targetUsers.length} pengguna berhasil di-unset dari role "${roleName}"`
        toast.success(json.message || defaultMsg)
        if (clearSelection) setDataTable((prev) => ({ ...prev, rowSelecteds: [] }))
        loadUsersAndCandidates()
      } else {
        toast.error(json.message || 'Gagal menghapus penugasan peran')
      }
    } catch {
      toast.error('Terjadi kesalahan saat menghubungi server')
    }
  }

  const handleAddUsers = async (newUsers: RoleUserItem[]) => {
    if (!newUsers.length) return
    try {
      const userIds = newUsers.map((u) => u.id)
      const res = await api({
        url: '/iam/api/role/user',
        method: 'POST',
        body: { role_id: roleId, user_ids: userIds },
      })
      const json = await res.json()
      if (res.status === 200) {
        toast.success(json.message || `${newUsers.length} pengguna berhasil ditambahkan ke role "${roleName}"!`)
        setIsAddModalOpen(false)
        loadUsersAndCandidates()
      } else {
        toast.error(json.message || 'Gagal menambahkan pengguna ke peran')
      }
    } catch {
      toast.error('Terjadi kesalahan saat menghubungi server')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Search
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onSubmit={(val) => setSearchQuery(val)}
          delay={150}
          placeholder="Cari pengguna..."
          className="flex-1 max-w-md h-9 text-xs bg-white"
        />

        {canEditRoleUsers && (
          <Button
            type="button"
            variant="btn-flat"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 h-9 px-3.5 rounded-lg text-xs font-medium shrink-0"
          >
            <PlusIcon weight="bold" className="text-xs" />
            <span>Tambah Pengguna</span>
          </Button>
        )}
      </div>

      {isLoading ? (
        <Loading className="py-16" />
      ) : (
        <div className="w-full overflow-x-auto">
          <Table
            stateDataTable={[dataTable, setDataTable]}
            fmParams={fmParams}
            primaryKey="id"
            variant="striped"
            noPagination={filteredUsers.length <= 10}
            actionsSingle={[
              { label: 'pilih', hide: !canEditRoleUsers },
              {
                className: 'text-rose-500',
                label: 'Unset Role',
                icon: <UserMinusIcon weight="bold" className="text-base text-rose-500" />,
                onClick: (dataRow) => handleUnsetRoles([dataRow]),
                hide: !canEditRoleUsers,
              },
            ]}
            actionsBulk={[
              {
                label: 'Unset Role',
                icon: <UserMinusIcon weight="bold" className="text-base" />,
                onClick: (dataRows) => handleUnsetRoles(dataRows, true),
                hide: !canEditRoleUsers,
              },
            ]}
            prototypeTable={[
              {
                name: '#numRow',
                utility: { noSorting: true, noFilter: true },
              },
              {
                name: 'name',
                label: 'Pengguna',
                utility: { noSorting: true, noFilter: true },
                render: (data: RoleUserItem) => (
                  <div className="flex items-center gap-2.5 py-1">
                    <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs shrink-0 border border-slate-200">
                      {data.name.charAt(0)}
                    </div>
                    <div>
                      <Link
                        href={`/iam/pengguna/${data.id}`}
                        className="font-semibold text-slate-800 text-sm hover:text-primary hover:underline transition-colors block leading-snug"
                        title={`Lihat detail pengguna: ${data.name}`}
                      >
                        {data.name}
                      </Link>
                      <div className="text-slate-400 text-[11px] flex items-center gap-1.5 mt-0.5">
                        @{data.username} • {data.userType === 'siswa' ? 'Siswa' : 'Guru'}
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                name: '#actions',
              },
            ]}
          />
        </div>
      )}

      <AddRoleUserModal
        show={isAddModalOpen}
        onHide={setIsAddModalOpen}
        roleName={roleName}
        appLabel={appLabel}
        candidates={candidates}
        onAddUsers={handleAddUsers}
      />
    </div>
  )
}
