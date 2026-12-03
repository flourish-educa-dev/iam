'use client'

import HeaderApp from '../_layouts/HeaderApp'
import Table, { typeDataTable } from '@/externals/components/tables/Table'
import { Fragment, useEffect, useState } from 'react'
import { DownloadSimpleIcon, NotePencilIcon, PlusIcon, UploadSimpleIcon } from '@phosphor-icons/react'
import client, { useFormManager } from '@/externals/utils/client'
import { api, cn } from '@/externals/utils/fe'
import Modal from '@/externals/components/popups/Modal'
import { toast } from 'react-toastify'
import InputFileDropZone from '../_components/InputFileDropZone'
import Button from '@/externals/components/Button'
import { useRouter } from 'next/navigation'
import SearchField from '@/externals/components/SearchField'
import ModalFormUser from './_components/ModalFormUser'
import Link from 'next/link'
import { useContextApp } from '../template'

export default function Page() {
  const ScreenWidth = client.getScreenWidth();
  const { ca, rules, currentMenu } = useContextApp();
  const router = useRouter();
  const [DataTable, setDataTable] = useState<typeDataTable>({});
  const [UserTypes, setUserTypes] = useState<{ id: number; name: string; count_user?: number | string }[]>([]);
  const fmParams = useFormManager();
  const fmExport = useFormManager();
  const fmImport = useFormManager();
  const fmCreate = useFormManager();



  /**
   * Default RBAC
   */
  const isFullAccess = Boolean(ca(rules ? Object.fromEntries(Object.keys(rules).map((k) => [k, ['write', 'create', 'update', 'delete', '2', '3']])) : {}));
  const activeUserType = (fmParams.getValue('filters') ?? []).find((f: any) => Array.isArray(f) && f[0] === 'user_type')?.[2];



  /**
   * Use effect
   */
  useEffect(() => {
    api({ url: '/iam/api/user-type', objParams: { per_page: 'all' } }).then(async (res) => {
      if (res.status == 200) {
        const { data } = await res.json();
        setUserTypes(data ?? []);
      }
    });
  }, []);



  /**
   * Function handler
   */
  function handleSelectUserType(userTypeName?: string) {
    fmParams.setValues((prev: any) => {
      const otherFilters = (prev?.filters ?? []).filter((f: any) => !Array.isArray(f) || f[0] !== 'user_type');
      return {
        ...(prev ?? {}),
        page: 1,
        filters: userTypeName ? [...otherFilters, ['user_type', '=', userTypeName]] : otherFilters,
      };
    });
  }



  /**
   * Function handler
   */
  function onExport(isMaster?: boolean) {
    fmExport.setStatusCode(202);
    api({
      url: '/tatib/api/rule-school-category/excel/export',
      objParams: { ...(fmParams.values), ...(fmExport.values), isMaster }
    }).then(async (res) => {
      fmExport.setStatusCode(res.status);
      // if (res.status == 200) downloadFile(await res.blob(), `kategori peraturan.xlsx`);
      alert('Silakan handle download dari hasil fetch ke backend!')
    });
  }



  /**
   * Render JSX
   */
  return (
    <main className='app-container'>
      <HeaderApp
        rightElements={[
          {
            icon: <DownloadSimpleIcon weight='bold' className='text-base mb-px' />,
            label: 'export excel',
            onClick: () => fmExport.setShow(true)
          },
          {
            icon: <UploadSimpleIcon weight='bold' className='text-base mb-px' />,
            label: 'import excel',
            onClick: () => fmImport.setShow(true),
            visibility: isFullAccess ? 'dropdown-only' : 'hide'
          },
        ]}
        subMenus={currentMenu?.subMenus}
      />
      <section className="sm:mt-2">
        <div className="card">
          <div className='card-body py-2'>
            <div className="pb-2 lg:flex gap-2">
              <Fragment>
                <div onClick={() => fmCreate.setShow(true)} className='btn btn-auto-floating'>
                  <PlusIcon weight='bold' className='text-lg sm:text-sm' />
                  <span>data baru</span>
                </div>
                <ModalFormUser fm={fmCreate} onSuccess={(json) => router.push(`/iam/pengguna/${json?.data?.id}`)} />
              </Fragment>
              <div className='lg:ml-1 max-lg:mt-2'>
                <SearchField stateDataTable={[DataTable, setDataTable]} fmParams={fmParams} />
              </div>
            </div>
            <div className='pb-6 mt-1 flex items-center gap-2 overflow-auto text-xs'>
              <Link href={`/iam/jenis-pengguna`} className='flex border-r border-gray-300 py-1.5 px-2 hover:text-secondary shrink-0'>
                <NotePencilIcon className='text-base' weight='bold' />
                <span className='ml-1 font-semibold'>Tipe Pengguna</span>
              </Link>
              <div
                onClick={() => handleSelectUserType()}
                className={cn(
                  'border rounded-full flex gap-2 items-center px-4 py-1.5 cursor-pointer shrink-0 transition-colors',
                  !activeUserType ? 'border-green-200 text-green-600 bg-green-50 font-medium' : 'hover:bg-slate-50'
                )}
              >
                <div>Semua</div>
              </div>
              {UserTypes.map((ut) => (
                <div
                  key={ut.id}
                  onClick={() => handleSelectUserType(ut.name)}
                  className={cn(
                    'border rounded-full flex gap-2 items-center px-4 py-1.5 cursor-pointer shrink-0 transition-colors',
                    activeUserType === ut.name ? 'border-green-200 text-green-600 bg-green-50 font-medium' : 'hover:bg-slate-50'
                  )}
                >
                  <span>{ut.name}</span>
                </div>
              ))}
            </div>
            <Table
              url='/iam/api/user'
              stateDataTable={[DataTable, setDataTable]}
              actionsSingle={[
                { label: 'pilih', hide: !isFullAccess },
                {
                  label: 'detail',
                  onClick: (dataRow) => router.push(`/iam/pengguna/${dataRow.id}`)
                },
                { label: 'hapus', hide: !isFullAccess }
              ]}
              actionsBulk={[
                { label: 'hapus', hide: !isFullAccess }
              ]}
              fmParams={fmParams}
              trProps={{
                className: 'cursor-pointer',
                onClick: (e, dataRow) => {
                  if ((e.target as HTMLElement)?.closest?.('.prevent-show')) return;
                  router.push(`/iam/pengguna/${dataRow.id}`);
                }
              }}
              prototypeTable={[
                { name: '#numRow' },
                {
                  label: "nama", name: 'name', td: { className: 'max-sm:px-1' }, utility: { name: 'name', label: 'Nama' },
                  render: (data) => {
                    if (ScreenWidth >= 640) return <span>{data.name}</span>;
                    return (
                      <div className='max-w-[calc(100vw-3rem)] *:truncate'>
                        <div className='text-base font-medium'>{data.name}</div>
                        <div className='mt-2 text-xs text-right'>username: {data.username}</div>
                      </div>
                    )
                  }
                },
                { label: "username", name: 'username', hide: ScreenWidth < 640 },
                { label: "tipe pengguna", name: 'user_type', hide: ScreenWidth < 640 },
                { label: "tanggal registrasi", name: 'created_at', hide: ScreenWidth < 640 },
                { name: '#actions' },
              ]}
            />
          </div>
        </div>
        <Modal show={fmImport.show} toHide={fmImport.setShow} className='max-w-xl'>
          <form className='p-4' onSubmit={(e) => {
            client.onSubmitOrdinary({
              url: '/sample/api/crud/excel/import', afterSubmit: (data) => {
                DataTable?.loadDataTable?.();
                fmImport.setShow(false);
                toast.success(data.message);
              }
            }, fmImport, e)
          }}>
            <InputFileDropZone
              fm={fmImport} name='file' accept=".xlsx, .xls, .csv"
              className='sm:p-0 border-none sm:shadow-none'
              label={<>
                <div className='mb-1'>import sample</div>
                <div className='text-sm font-normal text-gray-800 normal-case'>
                  <span>File harus sesuai dengan format excel berikut</span>
                  <a className='native-link ml-1' onClick={() => onExport(true)}>master import sample.xlsx</a>
                </div>
              </>}
            />
            {!!fmImport.values?.file && (<Button className='btn-lg w-full mt-6' isLoading={fmImport.statusCode == 202}>Kirim</Button>)}
          </form>
        </Modal>
        <Modal show={fmExport.show} toHide={fmExport.setShow} className='max-w-xl'>
          <div className='p-4'>
            <div>
              <div className='text-lg font-semibold mb-1 capitalize'>export sample</div>
              <div className='text-sm font-normal text-gray-800'>
                Filter table yang aktif saat ini akan otomatis diterapkan.
                {/* Gunakan filter dibawah ini jika perlu penyesuaian filter lanjutan */}
                {/* Jika perlu filter data lebih lanjut, anda bisa sesuaikan dari filter tambahan dibawah ini */}
              </div>
            </div>
            <Button className='btn btn-lg w-full mt-6' onClick={() => onExport()} isLoading={fmExport.statusCode == 202}>export excel</Button>
          </div>
        </Modal>
      </section>
    </main>
  )
}