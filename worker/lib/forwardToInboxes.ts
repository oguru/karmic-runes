import { readInboxes } from "./readInboxes";

/**
 * Forwards each message sent to the site's own address to every inbox in `CONTACT_INBOX`, which a
 * single Email Routing rule cannot do. Succeeds if at least one forward does. When all fail the
 * error is thrown, so the sending server tries again later. Returns `false` when the message was
 * refused because no inbox is set.
 */
export const forwardToInboxes = async (
  message: ForwardableEmailMessage,
  { CONTACT_INBOX }: Pick<Env, "CONTACT_INBOX">
): Promise<boolean> => {
  const inboxes = readInboxes(CONTACT_INBOX);

  if (inboxes.length === 0) {
    message.setReject("This address is not receiving mail right now.");

    return false;
  }

  const results = await Promise.allSettled(inboxes.map((address) => message.forward(address)));
  const failures = results.filter(
    (result): result is PromiseRejectedResult => result.status === "rejected"
  );

  if (failures.length === 0) return true;

  console.error(`Forwarding failed for ${failures.length} of ${results.length} inboxes`);

  if (failures.length === results.length) throw failures[0].reason;

  return true;
};
