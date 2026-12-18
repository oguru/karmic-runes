import { Link, useNavigate } from "react-router";

import { MailComposeForm } from "@/components/organisms/MailComposeForm/MailComposeForm";
import { ADMIN_MAIL_PAGE_PATH } from "@/constants/admin";
import { BACK_TO_MAIL_LABEL } from "@/constants/mail";
import { CONTACT_EMAIL } from "@/constants/site";

export const AdminMailNew = () => {
  const navigate = useNavigate();

  return (
    <>
      <p>
        <Link to={ADMIN_MAIL_PAGE_PATH}>{BACK_TO_MAIL_LABEL}</Link>
      </p>
      <h1>Write an email</h1>
      <p>It is sent from {CONTACT_EMAIL}, and a copy is kept here with any replies.</p>
      <MailComposeForm
        submitLabel="Send email"
        onSent={(id) => navigate(`${ADMIN_MAIL_PAGE_PATH}/${id}`)}
      />
    </>
  );
};
