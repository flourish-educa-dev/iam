'use client'

import { useFormManager } from "@/externals/utils/client";
import fe from "@/externals/utils/fe";
import { CheckIcon, CircleNotchIcon, PencilSimpleLineIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from 'react'
import { typeFormUserType } from "../page";

export default function TitleName({ fm, onSubmit }: {
  fm: ReturnType<typeof useFormManager<typeFormUserType>>;
  onSubmit: (newValues: any) => Promise<Response>
}) {
  const [isEditing, setIsEditing] = useState(false);
  const refInput = useRef<HTMLDivElement>(null);



  /**
   * Function handler
   */
  const onCancel = () => {
    if (refInput.current) {
      refInput.current.innerText = fm.values.name ?? '';
      refInput.current.scrollTo({ left: 0 });
    }
    setIsEditing(false);
  };

  const onSave = () => {
    if (refInput.current) {
      refInput.current.scrollTo({ left: 0 });
      const newName = refInput.current.innerText.trim();
      if (!newName) refInput.current.innerText = fm.values.name ?? '';
      else onSubmit({ ...(fm.values ?? {}), name: newName }).then((res) => {
        if (res.status == 200) setIsEditing(false);
      });
    }
  };



  /**
   * Render JSX
   */
  useEffect(() => {
    if (isEditing && refInput.current) {
      refInput.current.focus();
      fe.setCaretPosition(refInput.current, "end");
    }
  }, [isEditing]);



  /**
   * Render JSX
   */
  return (
    <div className={`inline-flex items-end border-b-2 max-w-[calc(100vw-2rem)] ${isEditing ? "border-gray-400" : "border-transparent"}`}>
      <div
        ref={refInput}
        contentEditable={isEditing}
        suppressContentEditableWarning
        className={`whitespace-nowrap py-1 outline-none text-2xl sm:text-4xl font-medium ${isEditing ? "min-w-[100px] overflow-auto" : "truncate"}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onSave();
          }
          if (e.key === 'Escape') onCancel();
        }}
      >{fm.values.name}</div>

      {isEditing ? (fm.statusCode == 202 ? (
        <CircleNotchIcon weight="bold" className="text-base animate-spin mb-2 mx-2 text-gray-500" />
      ) : (
        <div className="flex items-center justify-end mb-0.5 ml-2">
          <button
            className="flex items-center justify-center h-8 w-8 text-green-500 hover:bg-slate-50 rounded-full cursor-pointer transition-all"
            onClick={onSave}
            title="Simpan"
          >
            <CheckIcon weight="bold" className="text-xl" />
          </button>
          <button
            className="flex items-center justify-center h-8 w-8 hover:bg-slate-50 text-gray-500 rounded-full cursor-pointer transition-all"
            onClick={onCancel}
            title="Batal"
          >
            <XIcon weight="bold" className="text-xl" />
          </button>
        </div>
      )) : (
        <button
          className="flex items-center justify-center h-8 w-8 mb-0.5 text-gray-400 hover:text-gray-500 hover:bg-slate-50 rounded-full cursor-pointer transition-all"
          onClick={() => {
            setIsEditing(true);
            if (refInput.current) fe.setCaretPosition(refInput.current);
          }}
          title="Edit Nama Jenis Pengguna"
        >
          <PencilSimpleLineIcon weight="bold" className="text-xl" />
        </button>
      )}
    </div>
  )
}
