
import { useFormManager } from "@/externals/utils/client";
import { KeyIcon, NotePencilIcon, UserCircleIcon } from "@phosphor-icons/react";
import { Fragment, useState } from "react";
import ModalFormUser from "../../_components/ModalFormUser";
import Modal from "@/externals/components/popups/Modal";
import ModalUpdatePassword from "./ModalUpdatePassword";

export default function UserProfile({ getUser, User }: {
  getUser: () => any;
  User: any;
}) {
  const [showAllDetails, setShowAllDetails] = useState(false);
  const fmEdit = useFormManager();
  const fmAvatar = useFormManager();
  const fmPassword = useFormManager();


  const clsLabel = 'text-2xs text-slate-500 uppercase tracking-wide';
  return (
    <>
      <div className="card">
        <div className="card-body font-medium">
          {/* Profile Section */}
          <div className="flex flex-col sm:flex-row gap-12 mb-6">
            {/* Avatar */}
            <Fragment>
              <div
                onClick={() => fmAvatar.setShow(true)}
                className="cursor-pointer w-24 h-24 rounded-full bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center"
              >
                <UserCircleIcon weight="fill" className="text-white text-6xl" />
              </div>
              <Modal show={fmAvatar.show} toHide={fmAvatar.setShow}>
                <div>
                  {/* !!! HERE !!! */}
                  <div>update avatar</div>
                </div>
              </Modal>
            </Fragment>

            {/* Basic Info */}
            <div className="grow">
              <div className="flex items-center border-b mb-4 pb-1">
                <div className="text-xs text-slate-500 font-bold tracking-wider mt-1">Profil Pengguna</div>
                <div className="ml-auto flex items-center mt-1 text-2xs">
                  <Fragment>
                    <div
                      className="whitespace-nowrap flex items-center cursor-pointer hover:bg-slate-100 rounded-md px-2 py-1 text-slate-400 hover:text-sky-500"
                      onClick={() => {
                        fmPassword.setValue('user_id', User.id)
                        fmPassword.setShow(true);
                      }}
                    >
                      <KeyIcon weight="fill" className="text-sm mr-0.5" />
                      <span>Ubah Sandi</span>
                    </div>
                    <ModalUpdatePassword
                      fm={fmPassword}
                      onSuccess={() => {
                        fmPassword.setShow(false);
                        getUser();
                      }}
                    />
                  </Fragment>
                  <Fragment>
                    <div
                      className="whitespace-nowrap flex items-center cursor-pointer hover:bg-slate-100 rounded-md px-2 py-1 text-slate-400 hover:text-sky-500"
                      onClick={() => {
                        fmEdit.setShow(true);
                        if (!fmEdit.values?.id) fmEdit.setValues(User);
                      }}
                    >
                      <NotePencilIcon weight="bold" className="text-sm mr-0.5" />
                      <span>Edit Profile</span>
                    </div>
                    <ModalFormUser
                      fm={fmEdit}
                      onSuccess={() => {
                        fmEdit.setShow(false);
                        getUser();
                      }}
                    />
                  </Fragment>
                </div>
              </div>
              {/* <div className="flex items-start"> */}
              <div>
                <h3 className="text-2xl font-bold text-slate-900">{User.name}</h3>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="inline-flex items-center px-2 h-[1.25rem] rounded-full text-2xs font-medium text-primary bg-primary/10 cursor-pointer hover:bg-blue-100 duration-300">
                    Super Admin
                  </span>
                </div>
              </div>
              {/* </div> */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-800 mt-6">
                <div>
                  <p className={clsLabel}>uuid</p>
                  <p>{User.uuid}</p>
                </div>
                <div>
                  <p className={clsLabel}>username</p>
                  <p>{User.username}</p>
                </div>
                <div>
                  <p className={clsLabel}>tipe pengguna</p>
                  <p>{User.user_type}</p>
                </div>
                <div>
                  <p className={clsLabel}>tanggal registrasi</p>
                  <p>{User.created_at}</p>
                </div>
              </div>
              {showAllDetails && (
                (User?.sections as any[])?.map((section, indexSection) => (
                  <div key={indexSection} className="mt-4">
                    <div className="flex items-center pb-1">
                      <div className="mb-0.5 font-bold">{section?.name}</div>
                      {/* <div onClick={() => setShowAllDetails(false)} className="ml-1 cursor-pointer hover:bg-slate-100 rounded-full p-1">
                      <CaretUpIcon weight="bold" className="text-md" />
                    </div> */}
                    </div>
                    <table className="text-slate-800">
                      <tbody>
                        {(section?.fields as any[])?.map((field, indexField) => (
                          <tr key={indexField}>
                            <td className={`pr-1 pt-[2px] text-2xs text-slate-500 uppercase tracking-wide`}>{field.label}</td>
                            <td>: {User?.others?.[field?.variable ?? ''] ?? ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))
              )}
              <div
                className="mt-6 text-sm text-sky-500 hover:text-sky-600 inline-block cursor-pointer"
                onClick={() => setShowAllDetails((prev) => !prev)}
              >{showAllDetails ? "Sembunyikan Detail" : "Lihat Detail"}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
