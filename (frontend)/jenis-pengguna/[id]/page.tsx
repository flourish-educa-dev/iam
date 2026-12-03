'use client'

import { useParams } from "next/navigation";
import Loading from "@/externals/components/Loading";
import { useFormManager } from "@/externals/utils/client";
import { UsersThreeIcon } from "@phosphor-icons/react";
import { api } from "@/externals/utils/fe";
import { useEffect, useState } from "react";
import TitleField from "./_partials/TitleField";
import SectionField from "./_partials/SectionField";
import DynamicField from "./_partials/DynamicField";
import { toast } from "react-toastify";
import ModalListUser from "./_partials/ModalListUser";
import { useContextGlobal } from "@/externals/components/ContextGlobal";
import HeaderApp from "../../_layouts/HeaderApp";
import { useContextApp } from "../../template";



export interface typeFormUserType {
  name?: string;
  sections?: Array<{
    name?: string;
    fields?: Array<{
      variable?: string;
      label?: string;
      type?: string;
      placeholder?: string;
      grid?: string;
    }>
  }>;
}



export default function Page() {
  const { setStatusCode } = useContextGlobal();
  const { ca, rules, currentMenu } = useContextApp();
  const idParam = (useParams())?.id as string;
  const fm = useFormManager({} as typeFormUserType);
  const [IndexSectionActive, setIndexSectionActive] = useState(0);
  const [ShowListUser, setShowListUser] = useState(false);



  /**
   * Default RBAC
   */
  const isCanAccess = ca(rules);
  const isFullAccess = Boolean(ca(rules ? Object.fromEntries(Object.keys(rules).map((k) => [k, ['write', 'create', 'update', 'delete', '2', '3']])) : {}));



  /**
   * Function helper
   */
  async function onSubmit(newValues: any) {
    fm.setStatusCode(202);
    const response = await api({ url: `/iam/api/user-type/${idParam}`, method: "PATCH", body: newValues });
    fm.setStatusCode(response.status);
    if (response.status == 200) fm.setValues(newValues);
    else toast.error("Gagal menyimpan data!");
    return response;
  }


  /**
   * Use effect
   */
  useEffect(() => {
    api({ url: `/iam/api/user-type?filters=["ut.id","=",${idParam}]` }).then(async (res) => {
      if (res.status == 200) {
        const data = (await res.json())?.data?.[0];
        if (data) fm.setValues(data);
        else setStatusCode(404);
      } else setStatusCode(res.status);
    });
  }, [idParam]);



  /**
   * Render JSX
   */
  if (!isCanAccess) return (<Loading statusCode={isCanAccess === '' ? 403 : undefined} />);
  return (
    <main className='app-container'>
      <HeaderApp
        className="[&_.x-menu-title]:text-xl"
        subMenus={currentMenu?.subMenus}
        breadcumbs={[
          { label: "home", url: "/iam" },
          { label: "pengguna", url: "/iam/pengguna" },
          { label: "jenis pengguna", url: "/iam/jenis-pengguna" },
          { label: `${idParam ? "Detail" : "Buat"} jenis pengguna`, url: "" },
        ]}
      />

      <section className="sm:mt-2">
        <div className="flex items-center">
          <TitleField fm={fm} onSubmit={onSubmit} />
          <div
            className="ml-auto flex items-center pb-0.5 border-b border-black cursor-pointer"
            onClick={() => setShowListUser(true)}
          >
            <UsersThreeIcon weight="bold" className="text-lg" />
            <div className="ml-1 text-xs">Lihat Pengguna</div>
          </div>
        </div>
        <ModalListUser show={ShowListUser} toHide={setShowListUser} />
      </section>

      <section className="mt-4">
        <SectionField fm={fm} onSubmit={onSubmit} stateIndexSectionActive={[IndexSectionActive, setIndexSectionActive]} />
      </section>

      <section className="mt-4 mb-20">
        <DynamicField fm={fm} onSubmit={onSubmit} stateIndexSectionActive={[IndexSectionActive, setIndexSectionActive]} />
      </section>
    </main>
  );
}
