/** Whether a dashboard variable is switched on: anything except empty, unset or `0`. */
export const isFlagSet = (value: string | undefined) => Boolean(value) && value !== "0";
