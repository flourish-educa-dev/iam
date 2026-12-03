'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import {
  InfoIcon,
  CheckIcon,
  XIcon,
  ArrowSquareOutIcon,
} from '@phosphor-icons/react'
import { cn } from '@/externals/utils/fe'
import features, { AccessOption, FeaturePermissionItem } from '@/app/iam/features'

export type { AccessOption, FeaturePermissionItem }

interface RoleFeaturePermissionTableProps {
  appCode?: string
  permissions: Record<string, string[]>
  onChange: (permissions: Record<string, string[]>) => void
}

export default function RoleFeaturePermissionTable({
  appCode,
  permissions,
  onChange,
}: RoleFeaturePermissionTableProps) {
  const [openPreviewId, setOpenPreviewId] = useState<string | null>(null)
  const [showAllFeatures, setShowAllFeatures] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const appFeatures = appCode
    ? features.filter((f) => f.key.startsWith(`${appCode}@`))
    : []
  const displayedFeatures =
    showAllFeatures || appFeatures.length === 0 ? features : appFeatures

  const togglePermission = (featureKey: string, accessKey: string) => {
    const current = permissions[featureKey] || []
    const exists = current.includes(accessKey)
    const updated = exists
      ? current.filter((k) => k !== accessKey)
      : [...current, accessKey]

    onChange({
      ...permissions,
      [featureKey]: updated,
    })
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenPreviewId(null)
      }
    }

    if (openPreviewId) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [openPreviewId])

  return (
    <div className="w-full space-y-2">
      {appFeatures.length > 0 && appFeatures.length < features.length && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowAllFeatures((prev) => !prev)}
            className="text-xs font-medium text-slate-500 hover:text-primary transition-colors cursor-pointer"
          >
            {showAllFeatures ? `Tampilkan Fitur ${appCode} Saja` : 'Tampilkan Semua Fitur Lintas Modul'}
          </button>
        </div>
      )}

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
            <th className="py-3 px-0 w-1/2">Nama Fitur</th>
            <th className="py-3 px-0 text-right">Akses</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-xs">
          {displayedFeatures.map((feature) => {
            const currentAccess = permissions[feature.key] || []
            const isPreviewOpen = openPreviewId === feature.key

            return (
              <tr
                key={feature.key}
                className="hover:bg-slate-50/60 transition-colors"
              >
                <td className="py-3.5 px-0 align-middle">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-slate-800">
                      {feature.name}
                    </span>

                    <div
                      className="relative inline-block"
                      ref={isPreviewOpen ? dropdownRef : undefined}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setOpenPreviewId(isPreviewOpen ? null : feature.key)
                        }}
                        className={cn(
                          'inline-flex items-center justify-center h-6 w-6 rounded-md transition-colors cursor-pointer',
                          isPreviewOpen
                            ? 'bg-slate-200 text-slate-900'
                            : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                        )}
                        aria-label={`Preview fitur ${feature.name}`}
                      >
                        <InfoIcon weight="bold" className="text-sm" />
                      </button>

                      {isPreviewOpen && (
                        <div className="absolute left-0 top-full mt-2 w-[340px] sm:w-[400px] max-w-[calc(100vw-2.5rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                            <Link
                              href={feature.homePath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-mono text-slate-600 hover:text-primary hover:underline truncate transition-colors flex items-center gap-1.5"
                              title={`Buka ${feature.homePath} di tab baru`}
                            >
                              <span className="truncate">{feature.homePath}</span>
                              <ArrowSquareOutIcon className="text-xs text-slate-400 shrink-0" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => setOpenPreviewId(null)}
                              className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                              title="Tutup preview"
                            >
                              <XIcon weight="bold" className="text-sm" />
                            </button>
                          </div>

                          <div className="relative w-full h-[260px] sm:h-[300px] bg-slate-100 overflow-hidden">
                            <iframe
                              src={feature.homePath}
                              title={`Preview ${feature.name}`}
                              className="w-[1280px] h-[960px] origin-top-left scale-[0.265] sm:scale-[0.3125] border-0 bg-white pointer-events-none"
                              loading="lazy"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-0 align-middle text-right">
                  <div className="flex items-center justify-end flex-wrap gap-1.5">
                    {feature.optionAccesses.map((opt) => {
                      const isGranted = currentAccess.includes(opt.key)

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => togglePermission(feature.key, opt.key)}
                          className={cn(
                            'h-7.5 px-3 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1 cursor-pointer select-none',
                            isGranted
                              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-2xs font-semibold'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                          )}
                        >
                          {isGranted && (
                            <CheckIcon weight="bold" className="text-[11px] shrink-0" />
                          )}
                          <span>{opt.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
