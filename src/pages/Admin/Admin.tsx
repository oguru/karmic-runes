import { useEffect } from "react";
import { useLoaderData } from "react-router";

import { Button } from "@/components/atoms/Button/Button";
import { SIGN_IN_PATH, SIGN_OUT_EVERYWHERE_PATH, SIGN_OUT_PATH } from "@/constants/auth";
import { type fetchAdminSession, signOut } from "@/utils/api/adminSession";

import styles from "./Admin.module.css";

export const Admin = () => {
  const session = useLoaderData<typeof fetchAdminSession>();

  useEffect(() => {
    if (!session) window.location.assign(SIGN_IN_PATH);
  }, [session]);

  if (!session) {
    return (
      <section className={styles.admin}>
        <h1>Taking you to sign in</h1>
      </section>
    );
  }

  return (
    <section className={styles.admin}>
      <h1>Admin</h1>
      <p>You are signed in.</p>
      <div className={styles.actions}>
        <Button onClick={() => signOut(SIGN_OUT_PATH, session)}>Sign out</Button>
        <Button onClick={() => signOut(SIGN_OUT_EVERYWHERE_PATH, session)}>
          Sign out everywhere
        </Button>
      </div>
    </section>
  );
};
