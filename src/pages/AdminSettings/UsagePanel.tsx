import { Link } from "react-router";

import { Ledger, LedgerRow } from "@/components/molecules/Ledger/Ledger";
import { ADMIN_QUEUE_PAGE_PATH } from "@/constants/admin";
import { USAGE_HEADING } from "@/constants/pageHeadings";
import { type AdminSettings } from "@/models/settings/AdminSettings";
import { type AdminUsage } from "@/models/settings/AdminUsage";
import { formatStorage, isStorageNearlyFull } from "@/utils/view/storage";

type UsagePanelProps = { usage: AdminUsage; settings: AdminSettings };

/**
 * What has been used against the saved limits. Pending finds and open reports link to the queue
 * where they are cleared.
 */
export const UsagePanel = ({ usage, settings }: UsagePanelProps) => (
  <section aria-labelledby="usage-heading">
    <h2 id="usage-heading">{USAGE_HEADING}</h2>
    <Ledger>
      <LedgerRow label="Storage">
        {formatStorage(usage.storageBytes, settings.storageCapBytes)}
        {isStorageNearlyFull(usage.storageBytes, settings.storageCapBytes) && (
          <p role="alert">Storage is nearly full. Finds pause once it is.</p>
        )}
      </LedgerRow>
      <LedgerRow label="Image transformations this month">
        {usage.transformationsThisMonth} of {settings.limitTransformationsMonth}
      </LedgerRow>
      <LedgerRow label="Finds today">
        {usage.findsToday} of {settings.limitGlobalDay}
      </LedgerRow>
      <LedgerRow label="Pending finds">
        <Link to={ADMIN_QUEUE_PAGE_PATH}>{usage.pendingFinds}</Link>
      </LedgerRow>
      <LedgerRow label="Open reports">
        <Link to={ADMIN_QUEUE_PAGE_PATH}>{usage.openReports}</Link>
      </LedgerRow>
    </Ledger>
  </section>
);
