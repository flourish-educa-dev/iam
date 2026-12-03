import Dropdown from '@/externals/components/popups/Dropdown';
import { DotsThreeVerticalIcon, NotePencilIcon, PlusIcon, TrashSimpleIcon } from '@phosphor-icons/react'
import { Dispatch, SetStateAction, useState } from 'react'
import { useFormManager } from '@/externals/utils/client'
import Modal from '@/externals/components/popups/Modal';
import Form from '@/externals/components/Form';
import Confirm from '@/externals/components/popups/Confirm';
import { cn } from '@/externals/utils/fe';
import { typeFormUserType } from '../page';

export default function SectionField({ fm, onSubmit, stateIndexSectionActive }: {
  fm: ReturnType<typeof useFormManager<typeFormUserType>>;
  onSubmit: (newValues: any) => Promise<Response>;
  stateIndexSectionActive: [number, Dispatch<SetStateAction<number>>];
}) {
  const fmSection = useFormManager<{ name?: string; _index?: number; }>({});
  const [ShowDropdown, setShowDropdown] = useState<{ x?: number, y?: number; data?: any; _index?: number }>({});
  const [ConfirmDelete, setConfirmDelete] = useState<any>(null);
  const [IndexSectionActive, setIndexSectionActive] = stateIndexSectionActive;



  return (
    <div className="flex items-center gap-2">
      <div className='border-r border-gray-400 mr-1'>
        <div
          className="cursor-pointer text-xs font-semibold tracking-wide flex items-center gap-1 mr-1 py-2 px-2 hover:bg-slate-100 rounded"
          onClick={() => {
            if (Object.hasOwn(fmSection.values, "index")) fmSection.setValues({});
            fmSection.setShow(true);
          }}
        >
          <PlusIcon weight="bold" />
          <div>Section Baru</div>
        </div>
      </div>
      <div className="flex items-center gap-2 overflow-auto" onScroll={() => setShowDropdown({})}>
        {fm.values?.sections?.map?.((section: any, indexSection: number) => (
          <div key={indexSection} className={cn(
            'border rounded-full flex items-center pl-4 text-sm cursor-pointer hover:has(:not(:last-child)):bg-green-50',
            { 'border-green-200 text-green-500 bg-green-50': IndexSectionActive == indexSection }
          )}>
            <div className='grow' onClick={() => setIndexSectionActive(indexSection)}>{section.name}</div>
            <div
              className={
                `h-7 w-7 flex items-center justify-center rounded-full ` +
                (ShowDropdown?.data?.id == section.id ? "hover:bg-white" : "hover:bg-slate-100")
              }
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                setShowDropdown({ x: rect.left, y: rect.top, data: section, _index: indexSection })
              }}
            >
              <DotsThreeVerticalIcon weight="bold" />
            </div>
          </div>
        ))}
      </div>
      <Dropdown
        show={!!ShowDropdown.data}
        toHide={() => setShowDropdown({})}
        className='w-28 -ml-25 mt-6 px-0.5 py-1 rounded-lg rounded-tr-none'
        style={{ left: ShowDropdown.x, top: ShowDropdown.y }}
      >
        <div
          className="flex items-center gap-1.5 px-2 py-1 text-2xs rounded-md text-gray-700 hover:bg-gray-100 cursor-pointer"
          onClick={() => {
            fmSection.setValues({ name: ShowDropdown.data.name, _index: ShowDropdown._index });
            fmSection.setShow(true);
          }}
        >
          <NotePencilIcon weight="bold" className='text-sm' />
          <span>Rename</span>
        </div>
        <div
          className="flex items-center gap-1.5 px-2 py-1 text-2xs rounded-md text-danger hover:bg-gray-100 cursor-pointer"
          onClick={() => setConfirmDelete(ShowDropdown._index)}
        >
          <TrashSimpleIcon weight="bold" className='text-sm' />
          <span>Hapus</span>
        </div>
      </Dropdown>
      <Modal show={fmSection.show} toHide={fmSection.setShow} title={`${fmSection.values?._index == undefined ? "Tambah" : "Ganti Nama"} Section`}>
        <Form
          className='pt-2 px-4 pb-8' fm={fmSection}
          onSubmit={() => {
            let sections = [...(fm?.values?.sections ?? [])];
            if (typeof fmSection?.values?._index === 'number') {
              sections = sections.map((section, i) => (fmSection.values._index != i ? section : { ...(section ?? {}), name: fmSection.values.name }));
            } else {
              sections.push({ name: fmSection.values.name });
            }
            onSubmit({ ...(fm.values ?? {}), sections }).then((res) => {
              if (res.status == 200) {
                setIndexSectionActive(fmSection?.values?._index ?? (sections.length - 1));
                fmSection.setValues({});
                fmSection.setShow(false);
              }
            });
          }}
          fields={[{ label: 'nama section', name: 'name' }]}
        />
      </Modal>
      <Confirm
        show={ConfirmDelete != null}
        toHide={() => setConfirmDelete(null)}
        isLoading={fm.statusCode == 202}
        onApproved={() => {
          onSubmit({
            ...(fm.values ?? {}),
            sections: fm.values.sections?.filter((_, index) => index != ConfirmDelete)
          }).then((res) => {
            if (res.status == 200) {
              if (IndexSectionActive == ConfirmDelete) setIndexSectionActive(0);
              setConfirmDelete(null);
            }
          });
        }}
      />
    </div>
  )
}
