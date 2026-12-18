const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC"
});

export const formatDate = (date: Date) => formatter.format(date);

export const dateFromSeconds = (seconds: number) => new Date(seconds * 1000);

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});

/** A date and time in the reader's own time zone. */
export const formatDateTime = (date: Date) => dateTimeFormatter.format(date);
