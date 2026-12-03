
import Form from '@/externals/components/Form';
import Input from '@/externals/components/inputs/Input'
import Confirm from '@/externals/components/popups/Confirm';
import Modal from '@/externals/components/popups/Modal';
import { useFormManager } from '@/externals/utils/client';
import { NotePencilIcon, PlusIcon, TrashSimpleIcon } from '@phosphor-icons/react'
import { Dispatch, SetStateAction, useState } from 'react'

export default function DynamicField({ fm, onSubmit, stateIndexSectionActive }: {
  fm: ReturnType<typeof useFormManager>;
  onSubmit: (newValues: any) => Promise<Response>;
  stateIndexSectionActive: [number, Dispatch<SetStateAction<number>>];
}) {
  const [ConfirmDelete, setConfirmDelete] = useState<any>(null);
  const [IndexSectionActive] = stateIndexSectionActive;
  const fmEditColumn = useFormManager();

  return (
    <>
      <div className="card px-4 pb-4 bg-slate-100">
        <div className="grid grid-cols-12 border-black/20 text-2xs leading-2 text-center text-black/20">
          {[...Array(12).keys()].map((index) => (
            <div key={index} className={`${!index && "border-l"} border-r pt-1 border-black/20 `}>
              <div className="-mb-0.5">{index + 1}</div>
            </div>
          ))}
        </div>
        {Boolean(fm.values.sections?.[IndexSectionActive]) ? (
          <>
            <div className="grid grid-cols-12 mt-8">
              {(fm.values.sections?.[IndexSectionActive]?.fields || []).map((field: any, index: number) => (
                <div style={{ gridColumn: `span ${field.grid} / span 12` }} key={index}>
                  <div className="card px-4 pb-2 mb-4 bg-white">
                    <Input
                      disabled
                      className='[&>.input-form]:bg-white'
                      {...field}
                    />
                    <div className="flex items-center mt-1">
                      <div
                        className="p-1 cursor-pointer rounded-full hover:bg-slate-100"
                        onClick={() => {
                          fmEditColumn.setShow(true);
                          fmEditColumn.setValues({ ...field, _index: index })
                        }}
                      >
                        <NotePencilIcon />
                      </div>
                      <div
                        className="p-1 cursor-pointer rounded-full hover:bg-slate-100 hover:text-danger"
                        onClick={() => setConfirmDelete(index)}
                      >
                        <TrashSimpleIcon />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="btn-flat w-full max-w-60 mt-2 text-2xs font-semibold bg-slate-200" onClick={() => {
              if (Object.hasOwn(fmEditColumn.values, "_index")) fmEditColumn.setValues({});
              fmEditColumn.setShow(true);
            }}>
              <PlusIcon weight="bold" />
              <span>Tambah Kolom</span>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-slate-400 text-sm">Buat section terlebih dahulu</div>
        )}
      </div>
      <Modal
        show={fmEditColumn.show}
        toHide={fmEditColumn.setShow}
        title={`${(typeof fmEditColumn.values?._index === 'number') ? 'Edit' : 'Tambah'} Kolom Input`}
      >
        <Form
          onSubmit={() => {
            const newValues = { ...(fm.values ?? {}) };
            const fields = [...(newValues.sections[IndexSectionActive].fields ?? [])];
            if (typeof fmEditColumn?.values?._index !== 'number') fields.push(fmEditColumn.values);
            else fields[fmEditColumn.values._index] = fmEditColumn.values;
            newValues.sections[IndexSectionActive].fields = fields;
            onSubmit(newValues).then((res) => {
              if (res.status == 200) {
                fmEditColumn.setValues({});
                fmEditColumn.setShow(false);
              }
            });
          }}
          className='pt-2 px-4 pb-8'
          fm={fmEditColumn}
          fields={[
            { name: "label" },
            {
              name: "type", label: "tipe input", type: "select", noUnset: true,
              options: [
                "text",
                "textarea",
                "select",
                "number",
                "search",
                "hidden",
                "color",
                "button",
                "checkbox",
                "date",
                "datetime-local",
                "email",
                "file",
                "image",
                "month",
                "password",
                "radio",
                "range",
                "reset",
                "submit",
                "tel",
                "time",
                "url",
                "week"
              ],
              parentProps: { className: "col-span-5" }
            },
            { name: "variable", parentProps: { className: "col-span-7" } },
            { name: "placeholder" },
            {
              name: "grid", type: "select", noUnset: true,
              options: [...Array(12).keys().map((n) => 12 - n)]
            },
          ]}
        />
      </Modal>
      <Confirm
        show={ConfirmDelete != null}
        isLoading={fm.statusCode == 202}
        onApproved={() => {
          // onSubmit({
          //   ...(fm.values ?? {}),
          //   sections: (fm.values?.sections as any[])?.map((section, index) => (index != IndexSectionActive) ? section : ({
          //     ...(section ?? {}),
          //     fields: (section?.fields as any[])?.filter((_, i) => i != ConfirmDelete)
          //   }))
          // }).then((res) => { if (res.status == 200) setConfirmDelete(null); });
          const newValues = { ...(fm.values ?? {}) };
          newValues.sections[IndexSectionActive].fields = (newValues.sections[IndexSectionActive].fields as any[])?.filter((_, i) => i != ConfirmDelete);
          onSubmit(newValues).then((res) => { if (res.status == 200) setConfirmDelete(null); });
        }}
        toHide={() => setConfirmDelete(null)}
      />
    </>
  )
}
