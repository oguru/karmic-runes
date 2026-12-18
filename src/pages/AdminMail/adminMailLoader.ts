import { ADMIN_MAIL_PATH } from "@/constants/admin";
import { type ApiPage } from "@/models/api/ApiPage";
import { type MailSummary } from "@/models/mail/MailSummary";
import { fetchJson } from "@/utils/api/fetchJson";

export const adminMailLoader = () => fetchJson<ApiPage<MailSummary>>(ADMIN_MAIL_PATH);
