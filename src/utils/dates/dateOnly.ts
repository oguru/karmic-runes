const DATE_ONLY_LENGTH = 10;

export const secondsFromDateOnly = (dateOnly: string) => Date.parse(`${dateOnly}T00:00:00Z`) / 1000;

export const dateOnlyFromSeconds = (seconds: number) =>
  new Date(seconds * 1000).toISOString().slice(0, DATE_ONLY_LENGTH);
