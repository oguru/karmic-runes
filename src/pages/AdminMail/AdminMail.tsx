import { Link, useLoaderData } from "react-router";

import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { LoadMore } from "@/components/molecules/LoadMore/LoadMore";
import { ADMIN_MAIL_PAGE_PATH, ADMIN_MAIL_PATH, ADMIN_NEW_MAIL_PAGE_PATH } from "@/constants/admin";
import { MAIL_DIRECTION_LABELS } from "@/constants/mail";
import { MAIL_HEADING } from "@/constants/pageHeadings";
import { MAIL_RETENTION_DAYS } from "@/constants/retention";
import { useLoadMore } from "@/hooks/useLoadMore";
import { classNames } from "@/utils/view/classNames";
import { dateFromSeconds, formatDateTime } from "@/utils/view/dates";
import { getCorrespondentName, getMailTags } from "@/utils/view/mail";

import styles from "./AdminMail.module.css";
import { type adminMailLoader } from "./adminMailLoader";

export const AdminMail = () => {
  const firstPage = useLoaderData<Awaited<ReturnType<typeof adminMailLoader>>>();
  const { items, hasMore, status, loadMore } = useLoadMore(firstPage, ADMIN_MAIL_PATH);

  return (
    <>
      <h1>{MAIL_HEADING}</h1>
      <p>
        <ButtonLink to={ADMIN_NEW_MAIL_PAGE_PATH}>Write an email</ButtonLink>
      </p>
      <p>
        Mail sent to the site&rsquo;s address, notes from the contact page and what you send from
        here are kept for {MAIL_RETENTION_DAYS} days.
      </p>
      {items.length === 0 && <p>There is no mail yet.</p>}
      <ul className={styles.list}>
        {items.map((message) => {
          const sentAt = dateFromSeconds(message.createdAt);
          const tags = getMailTags(message);

          return (
            <li key={message.id}>
              <Link
                className={classNames(styles.row, message.unread && styles.unread)}
                to={`${ADMIN_MAIL_PAGE_PATH}/${message.id}`}
              >
                <span className={styles.who}>
                  {MAIL_DIRECTION_LABELS[message.direction]} {getCorrespondentName(message)}
                </span>
                <span>{message.subject}</span>
                <span className={styles.meta}>
                  <time dateTime={sentAt.toISOString()}>{formatDateTime(sentAt)}</time>
                  {tags && <span>{tags}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <LoadMore label="Show more" hasMore={hasMore} status={status} onLoadMore={loadMore} />
    </>
  );
};
