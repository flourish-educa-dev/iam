import Modal from '@/externals/components/popups/Modal'
import SearchField from '@/externals/components/SearchField';
import Table, { typeDataTable } from '@/externals/components/tables/Table';
import { useFormManager } from '@/externals/utils/client';
import { XIcon } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ModalListUser({ show, toHide }: {
  show: boolean;
  toHide: (isShow?: any) => any;
}) {
  const router = useRouter();
  const [DataTable, setDataTable] = useState<typeDataTable>({});
  const fmParams = useFormManager();
  return (
    <Modal show={show} toHide={toHide}>
      <div className='px-4'>
        <div className='flex items-center mb-8'>
          <div className='text-xl font-medium'>Pengguna Terkait</div>
          <div className='ml-auto mr-2 cursor-pointer' onClick={() => toHide(false)}>
            <XIcon className='text-lg' />
          </div>
        </div>
        <div className='mb-4 max-w-sm'>
          <SearchField stateDataTable={[DataTable, setDataTable]} fmParams={fmParams} noFilter />
        </div>
        <Table
          url='/sample/api/crud'
          stateDataTable={[DataTable, setDataTable]}
          fmParams={fmParams}
          prototypeTable={[
            { label: "nama", name: 'name' }
          ]}
          trProps={{
            className: 'cursor-pointer',
            onClick: (_e, dataRow) => router.push(`/iam/pengguna/${dataRow.id}`)
          }}
        />
      </div>
    </Modal>
  )
}
