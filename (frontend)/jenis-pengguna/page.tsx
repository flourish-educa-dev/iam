'use client'

import HeaderApp from '../_layouts/HeaderApp'
import Table from '@/externals/components/tables/Table'
import { PlusIcon } from '@phosphor-icons/react'
import { useRouter } from 'next/navigation'
import { useFormManager } from '@/externals/utils/client'
import Modal from '@/externals/components/popups/Modal'
import Form from '@/externals/components/Form'
import { toast } from 'react-toastify'
import { useContextApp } from '../template'

export default function Page() {
  const { ca, rules, currentMenu } = useContextApp();
  const fm = useFormManager();
  const router = useRouter();



  /**
   * Default RBAC
   */
  const isFullAccess = Boolean(ca(rules ? Object.fromEntries(Object.keys(rules).map((k) => [k, ['write', 'create', 'update', 'delete', '2', '3']])) : {}));



  /**
   * Render JSX
   */
  return (
    <main className='app-container'>
      <HeaderApp
        subMenus={currentMenu?.subMenus}
        breadcumbs={[
          { label: "home", url: "/iam" },
          { label: "pengguna", url: "/iam/pengguna" },
          { label: "jenis pengguna", url: "" },
        ]}
      />
      <section className="sm:mt-2 max-w-6xl">
        <div className="card">
          <div className='card-body py-2'>
            <div className="pb-8 lg:flex gap-2">
              <div onClick={() => fm.setShow(true)} className='btn btn-auto-floating'>
                <PlusIcon weight='bold' className='text-lg sm:text-sm' />
                <span>data baru</span>
              </div>
            </div>
            <Table
              url='/iam/api/user-type'
              actionsSingle={[
                { label: 'pilih', hide: !isFullAccess },
                { label: 'hapus', hide: !isFullAccess },
              ]}
              actionsBulk={[
                { label: 'hapus', hide: !isFullAccess },
              ]}
              trProps={{
                className: 'cursor-pointer',
                onClick: (e, dataRow) => {
                  if ((e.target as HTMLElement)?.closest?.('.prevent-show')) return;
                  router.push(`/iam/jenis-pengguna/${dataRow.id}`);
                }
              }}
              prototypeTable={[
                { label: "jenis", name: 'name' },
                { label: "jumlah pengguna", name: 'count_user' },
                { name: '#actions' },
              ]}
            />
          </div>
        </div>
        <Modal show={fm.show} toHide={fm.setShow} title={<div className='mr-auto capitalize'>tambah jenis pengguna</div>}>
          <Form
            className='pt-2 px-4 pb-8'
            actionApi={{
              url: '/iam/api/user-type',
              afterSubmit: (data) => {
                toast.success(data.message);
                router.push(`/iam/jenis-pengguna/${data.data?.id}`);
              }
            }}
            fm={fm}
            fields={[
              { label: 'nama tipe pengguna', name: 'name' },
            ]}
          />
        </Modal>
      </section>
    </main>
  )
}