import Button from '@/externals/components/Button';
import Input from '@/externals/components/inputs/Input';
import Modal from '@/externals/components/popups/Modal';
import client, { useFormManager } from '@/externals/utils/client';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';



export default function ModalFormUser({ fm, onSuccess }: {
  fm: ReturnType<typeof useFormManager>;
  onSuccess?: (json: Record<string, any>) => any;
}) {
  const [DynamicFields, setDynamicFields] = useState<{ name: string; fields: any[] }[]>([]);



  /**
   * Use effect
   */
  useEffect(() => {
    if (fm.values?.sections && !DynamicFields.length) setDynamicFields(fm.values?.sections);
  }, [fm.values?.sections]);



  /**
   * Render JSX
   */
  return (
    <Modal show={fm.show} toHide={fm.setShow} title={`${fm.values?.id ? 'Edit' : 'Tambah'} Pengguna`}>
      <form onSubmit={(e) => {
        e.preventDefault();
        client.onSubmitOrdinary({
          url: `/iam/api/user`,
          primaryKeyValue: fm.values?.id,
          afterSubmit: (json) => {
            toast.success(json.message);
            onSuccess?.(json);
          }
        }, fm, e)
      }} className='pt-2 px-4 pb-8'>
        <div className='grid grid-cols-12 gap-x-2 sm:gap-x-4'>
          {/* <div className='col-span-full'>
            <Input name="avatar" type='file' />
          </div> */}
          <div className={`col-span-12 ${!fm.values?.id ? 'sm:col-span-6' : ''}`}>
            <Input fm={fm} name="username" />
          </div>
          {!fm.values?.id && (
            <div className='sm:col-span-6 col-span-12'>
              <Input fm={fm} name="password" />
            </div>
          )}
          <div className='col-span-full'>
            <Input fm={fm} name="name" label="Nama" />
          </div>
          <div className='col-span-full'>
            <Input fm={fm} name="uuid" label="UUID" />
          </div>
          <div className='col-span-full'>
            {/* !!! HERE !!! */}
            <Input fm={fm} name="role_ids" label="role" type='select' isBulk />
          </div>
          <div className='col-span-full'>
            <Input fm={fm}
              name="user_type" label="Tipe User" type="select"
              optionFromApi={{
                url: '/iam/api/user-type',
                render: (data) => data.map((item) => ({ label: item.name, value: item.name, sections: item?.sections }))
              }}
              onChange={(_, selectedUserType) => setTimeout(() => setDynamicFields(selectedUserType?.sections ?? []), 50)}
            />
          </div>
        </div>
        {DynamicFields?.map((dynamicField, indexDynamicField) => (
          <div key={indexDynamicField}>
            <div className='mt-8 text-sm font-medium'>{dynamicField.name}</div>
            <div className='grid grid-cols-12 gap-x-2 sm:gap-x-4'>
              {dynamicField.fields?.map(({ grid, variable, label, placeholder, type }, indexField) => (
                <div key={indexField} style={{ gridColumn: `span ${grid} / span 12` }}>
                  <Input fm={fm} label={label} placeholder={placeholder} type={type} name={`others[${variable}]`} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className='flex gap-2 mt-6 pt-4 border-t'>
          <Button type='submit' isLoading={fm.statusCode == 202}>Simpan</Button>
        </div>
      </form>
    </Modal>
  )
}
