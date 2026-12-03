'use client'

import { useParams } from "next/navigation";
import UserProfile from "./_partials/UserProfile";
import { useEffect, useState } from "react";
import { api } from "@/externals/utils/fe";
import { useContextGlobal } from "@/externals/components/ContextGlobal";
import { useContextApp } from "../../template";
import HeaderApp from "../../_layouts/HeaderApp";

export default function Page() {
  const { setStatusCode } = useContextGlobal();
  const { currentMenu } = useContextApp();
  const { id } = useParams();
  const [User, setUser] = useState<any>({});



  /**
   * Default RBAC
   */
  // const isFullAccess = ca(featureCodes?.map((fc) => `${fc}>=2`));



  /**
   * Function handler
   */
  function getUser() {
    api({ url: `/iam/api/user?filters=["id","=","${id}"]` }).then(async (res) => {
      if (res.status == 200) {
        const newUser = (await res.json())?.data?.[0];
        if (newUser) {
          if (newUser?.user_type) {
            const resUserType = await api({ url: `/iam/api/user-type`, objParams: { filters: ["ut.name", "=", newUser?.user_type] } });
            if (resUserType.status == 200) newUser.sections = (await resUserType.json())?.data?.[0]?.sections;
          }
          setUser(newUser);
        }
        else setStatusCode(404);
      } else setStatusCode(res.status);
    });
  }



  /**
   * Use effect
   */
  useEffect(() => {
    if (id) getUser();
  }, [id]);



  /**
   * Render JSX
   */
  return (
    <main className='app-container'>
      <HeaderApp
        subMenus={currentMenu?.subMenus}
        breadcumbs={[
          { label: 'Home', url: '/iam' },
          { label: 'Pengguna', url: '/iam/pengguna' },
          { label: 'Detail Pengguna', url: '#' }
        ]}
      />
      <section className="sm:mt-2 grid grid-cols-12 gap-8">
        {/* User Profile Card */}
        <div className="col-span-12 lg:col-span-6">
          <UserProfile getUser={getUser} User={User} />
        </div>
      </section>
    </main>
  )
}
