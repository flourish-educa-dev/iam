import Form from "@/externals/components/Form";
import Modal from "@/externals/components/popups/Modal";
import { useFormManager } from "@/externals/utils/client";
import { toast } from "react-toastify";

export default function ModalUpdatePassword({ fm, onSuccess }: {
  fm: ReturnType<typeof useFormManager>;
  onSuccess?: (json: Record<string, any>) => any;
}) {
  return (
    <Modal show={fm.show} toHide={fm.setShow} title={`Ubah Sandi Pengguna`}>
      <Form
        fm={fm}
        actionApi={{
          url: `/iam/api/update-password/${fm.values?.user_id}`,
          afterSubmit: (data) => {
            toast.success(data?.message);
            onSuccess?.(data);
          },
          method: 'PATCH',
        }}
        className='pt-2 px-4 pb-8'
        fields={[
          { label: "password baru", name: "new_password", type: "password" },
          { label: "konfirmasi password", name: "password_confirmation", type: "password" },
        ]}
      />
    </Modal>
  )
}
