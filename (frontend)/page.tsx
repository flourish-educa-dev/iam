'use client'

import { useState } from "react";
import Button from "@/externals/components/Button";
import Confirm from "@/externals/components/popups/Confirm";
import { onLogout } from "@/internals/utils/auth";
import { SignOutIcon, UserCircleIcon } from "@phosphor-icons/react";
import HeaderApp from "./_layouts/HeaderApp";
import { useContextApp } from "./template";

export default function Page() {
  const { userAuthed } = useContextApp();
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);
  const avatar = (userAuthed as any)?.avatar;

  return (
    <main className="app-container">
      <HeaderApp
        breadcumbs={[
          { label: "Home", url: "/" },
          { label: "IAM", url: "/iam" },
        ]}
      />
      <section className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4">
        <div className="card w-full max-w-sm text-center">
          <div className="card-body flex flex-col items-center py-8 px-6">
            <div className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center bg-primary/10 text-primary mb-4">
              {avatar ? (
                <img
                  src={avatar}
                  alt={userAuthed?.name || "Avatar"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserCircleIcon weight="fill" className="text-7xl" />
              )}
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              {userAuthed?.name || "-"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {userAuthed?.username || "-"}
            </p>
            <Button
              type="button"
              onClick={() => setShowConfirmLogout(true)}
              className="mt-6 bg-danger text-white px-5"
            >
              <SignOutIcon weight="bold" className="text-base" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
        <Confirm
          show={showConfirmLogout}
          toHide={setShowConfirmLogout}
          question="Anda yakin ingin logout?"
          onApproved={() => onLogout()}
        />
      </section>
    </main>
  );
}
