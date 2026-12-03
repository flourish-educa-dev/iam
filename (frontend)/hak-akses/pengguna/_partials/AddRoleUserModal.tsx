'use client'

import { useState } from 'react'
import { PlusIcon } from '@phosphor-icons/react'
import Modal from '@/externals/components/popups/Modal'
import Search from '@/externals/components/Search'
import Button from '@/externals/components/Button'
import RadioSwitch from '@/externals/components/inputs/RadioSwitch'
import { cn } from '@/externals/utils/fe'
import { RoleUserItem } from './RoleUserList'

interface AddRoleUserModalProps {
  show: boolean
  onHide: (show: boolean) => void
  roleName: string
  appLabel?: string
  candidates: RoleUserItem[]
  onAddUsers: (newUsers: RoleUserItem[]) => void
}

export default function AddRoleUserModal({
  show,
  onHide,
  roleName,
  appLabel = 'IAM',
  candidates,
  onAddUsers,
}: AddRoleUserModalProps) {
  const [modalSearch, setModalSearch] = useState('')
  const [userTypeFilter, setUserTypeFilter] = useState<'all' | 'guru' | 'siswa'>('all')
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(modalSearch.toLowerCase()) ||
      c.username.toLowerCase().includes(modalSearch.toLowerCase()) ||
      (c.nip && c.nip.toLowerCase().includes(modalSearch.toLowerCase())) ||
      (c.nisn && c.nisn.toLowerCase().includes(modalSearch.toLowerCase()))

    const matchesType =
      userTypeFilter === 'all' || c.userType === userTypeFilter

    return matchesSearch && matchesType
  })

  const toggleSelectUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleSelectAllCandidates = () => {
    if (selectedUserIds.length === filteredCandidates.length) {
      setSelectedUserIds([])
    } else {
      setSelectedUserIds(filteredCandidates.map((c) => c.id))
    }
  }

  const handleSubmit = () => {
    if (!selectedUserIds.length) return
    const newlySelected = candidates.filter((c) => selectedUserIds.includes(c.id))
    onAddUsers(newlySelected)
    setSelectedUserIds([])
    setModalSearch('')
    setUserTypeFilter('all')
  }

  return (
    <Modal
      show={show}
      toHide={onHide}
      title={
        <div>
          <div className="text-base font-bold text-slate-800 leading-snug">
            Tambah Pengguna ke {roleName}
          </div>
          <div className="text-xs font-normal text-slate-400 mt-0.5">
            Modul {appLabel}
          </div>
        </div>
      }
      className="max-w-xl"
    >
      <div className="p-4 sm:p-5 flex flex-col space-y-3.5">
        <div className="space-y-2.5">
          <Search
            value={modalSearch}
            onChange={(e) => setModalSearch(e.target.value)}
            onSubmit={(val) => setModalSearch(val)}
            delay={150}
            placeholder="Cari nama, NIP, NISN, atau username..."
            className="w-full h-9 text-xs bg-white"
          />

          <RadioSwitch
            value={userTypeFilter}
            onChange={(e) => setUserTypeFilter(e.target.value as 'all' | 'guru' | 'siswa')}
            className="h-8 text-xs"
            options={[
              { label: 'Semua', value: 'all' },
              { label: 'Guru & Pegawai', value: 'guru' },
              { label: 'Siswa', value: 'siswa' },
            ]}
          />
        </div>

        {filteredCandidates.length > 0 && (
          <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 font-medium">
              <input
                type="checkbox"
                checked={
                  filteredCandidates.length > 0 &&
                  selectedUserIds.length === filteredCandidates.length
                }
                onChange={toggleSelectAllCandidates}
                className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer"
              />
              <span>Pilih Semua Pengguna ({filteredCandidates.length})</span>
            </label>
            <span className="text-slate-400 text-2xs">
              {selectedUserIds.length} dipilih
            </span>
          </div>
        )}

        <div className="max-h-[280px] overflow-y-auto space-y-1 pr-1 divide-y divide-slate-100">
          {filteredCandidates.length > 0 ? (
            filteredCandidates.map((candidate) => {
              const isSelected = selectedUserIds.includes(candidate.id)

              return (
                <div
                  key={candidate.id}
                  onClick={() => toggleSelectUser(candidate.id)}
                  className={cn(
                    'p-2.5 rounded-lg border transition-all flex items-center justify-between gap-3 cursor-pointer select-none',
                    isSelected
                      ? 'border-primary/40 bg-primary/5'
                      : 'border-transparent hover:border-slate-200 hover:bg-slate-50/70'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => { }}
                      className="rounded border-slate-300 text-primary focus:ring-primary h-4 w-4 cursor-pointer shrink-0"
                    />

                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 text-xs truncate">
                        {candidate.name}
                      </div>
                      <div className="text-slate-400 text-2xs mt-0.5 truncate capitalize">
                        @{candidate.username} • {candidate.userType === 'siswa' ? 'Siswa' : 'Guru'}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              {candidates.length === 0
                ? 'Semua pengguna telah ditugaskan ke peran ini'
                : 'Tidak ada pengguna yang cocok dengan filter'}
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-100 pt-3 -mx-4 -mb-4 px-4 pb-4 rounded-b-xl shadow-xs mt-2">
          <Button
            type="button"
            disabled={selectedUserIds.length === 0}
            onClick={handleSubmit}
            className="w-full h-10 px-4 rounded-xl text-xs font-semibold shadow-xs"
          >
            <PlusIcon weight="bold" className="text-sm" />
            <span>
              {selectedUserIds.length > 0
                ? `Tambahkan ${selectedUserIds.length} Pengguna`
                : 'Tambahkan Pengguna'}
            </span>
          </Button>
        </div>
      </div>
    </Modal>
  )
}
