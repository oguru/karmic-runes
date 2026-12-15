const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC"
});

export const formatDate = (date: Date) => formatter.format(date);

export const dateFromSeconds = (seconds: number) => new Date(seconds * 1000);
