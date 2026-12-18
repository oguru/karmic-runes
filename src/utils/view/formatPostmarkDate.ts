/** A day and short month in capitals, as a postmark prints them: `18 DEC`. */
export const formatPostmarkDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }).toUpperCase();
