'use client'

import Link from 'next/link'
import {
  PlusIcon,
  NotePencilIcon,
  LockSimpleIcon,
  TrashSimpleIcon,
  DotsThreeVerticalIcon,
  CopyIcon,
} from '@phosphor-icons/react'
import Dropdown from '@/externals/components/popups/Dropdown'
import { RoleMember } from '../page'
import { cn } from '@/externals/utils/fe'
import { ReactNode } from 'react'

export interface RoleAppTableProps {
  app: {
    code: string
    label: string
    icon: ReactNode
  }
  roles: RoleMember[]
  openDropdownId: string | null
  onToggleDropdown: (roleId: string) => void
  onDuplicateRole: (appCode: string, role: RoleMember) => void
  onDeleteRole: (appName: string, roleId: string, roleName: string, isSystem: boolean) => void
  canCreate?: boolean
  canDelete?: boolean
}

export default function RoleAppTable({
  app,
  roles,
  openDropdownId,
  onToggleDropdown,
  onDuplicateRole,
  onDeleteRole,
  canCreate = true,
  canDelete = true,
}: RoleAppTableProps) {
  return (
    <div className="space-y-3">
      <div className="border border-slate-200 rounded-xl overflow-visible bg-white shadow-2xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200">
              <th colSpan={2} className="py-3 px-4 rounded-t-xl">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                  <span className="text-base flex items-center">{app.icon}</span>
                  <span>{app.label}</span>
                </div>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {roles.map((role) => {
              const isDropdownOpen = openDropdownId === role.id

              return (
                <tr
                  key={role.id}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  <td className="py-2.5 px-4 align-middle">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-normal text-slate-800">
                          {role.name}
                        </span>

                        {role.isSystem && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                            <LockSimpleIcon weight="bold" className="text-[10px]" />
                            <span>Sistem</span>
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-400 font-mono">
                        {role.code}
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-4 text-right align-middle shrink-0 w-1">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <Link
                        href={`/iam/hak-akses/pengguna?id=${role.id}&app=${app.code}`}
                        title={`Daftar Pengguna (${role.memberCount} Pengguna)`}
                        className="btn-flat bg-slate-100 hover:bg-slate-200 text-slate-700 h-7.5 w-28 px-2 rounded-lg shrink-0 inline-flex items-center justify-center transition-colors text-xs font-medium"
                      >
                        <span className="truncate max-w-[48px] inline-block">{role.memberCount}</span>
                        <span className="shrink-0 ml-1">Pengguna</span>
                      </Link>

                      <Link
                        href={`/iam/hak-akses/form?id=${role.id}&app=${app.code}`}
                        title="Edit Peran & Akses"
                        className="btn-flat bg-slate-100 hover:bg-slate-200 text-slate-700 h-7.5 w-7.5 p-0 rounded-lg shrink-0 inline-flex items-center justify-center transition-colors"
                      >
                        <NotePencilIcon weight="bold" className="text-sm" />
                      </Link>

                      {(canCreate || canDelete) && (
                        <div className="relative inline-block">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onToggleDropdown(role.id)
                            }}
                            title="Menu Lainnya"
                            className={cn(
                              'btn-flat h-7.5 w-7.5 p-0 rounded-lg shrink-0 cursor-pointer transition-colors',
                              isDropdownOpen
                                ? 'bg-slate-200 text-slate-900'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            )}
                          >
                            <DotsThreeVerticalIcon weight="bold" className="text-base" />
                          </button>

                          <Dropdown
                            show={isDropdownOpen}
                            toHide={(showVal) => {
                              if (!showVal) onToggleDropdown('')
                            }}
                            className="right-0 mt-1 w-40 rounded-xl shadow-lg border border-slate-200 py-1 z-30 text-xs text-left animate-in fade-in zoom-in-95 duration-100"
                          >
                            {canCreate && (
                              <button
                                type="button"
                                onClick={() => onDuplicateRole(app.code, role)}
                                className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer transition-colors"
                              >
                                <CopyIcon className="text-sm text-slate-500" />
                                <span>Buat Salinan</span>
                              </button>
                            )}

                            {canDelete && (
                              role.isSystem ? (
                                <div
                                  title="Role sistem tidak dapat dihapus"
                                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-300 font-medium cursor-not-allowed border-t border-slate-100"
                                >
                                  <TrashSimpleIcon className="text-sm text-slate-300" />
                                  <span>Hapus Peran</span>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onDeleteRole(app.label, role.id, role.name, role.isSystem)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 hover:bg-rose-50 font-medium cursor-pointer transition-colors border-t border-slate-100"
                                >
                                  <TrashSimpleIcon className="text-sm text-rose-500" />
                                  <span>Hapus Peran</span>
                                </button>
                              )
                            )}
                          </Dropdown>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}

            {roles.length === 0 && (
              <tr>
                <td colSpan={2} className="py-4 px-4 text-center text-xs text-slate-400 italic">
                  Belum ada role terdaftar pada modul ini
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {canCreate && (
          <div className="border-t border-slate-200 p-2.5">
            <Link
              href={`/iam/hak-akses/form?app=${app.code}`}
              className="w-full h-10 px-4 rounded-lg border border-dashed border-slate-300 hover:border-primary/60 hover:bg-slate-50/50 text-slate-500 hover:text-primary transition-all flex items-center justify-center gap-2 text-xs font-medium cursor-pointer"
            >
              <PlusIcon weight="bold" className="text-sm" />
              <span>Tambah Role di {app.label}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
