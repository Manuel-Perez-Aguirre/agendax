import { fromZonedTime } from "date-fns-tz";

export function getDayRange(
  date: string,
  timezone: string
) {
  const startOfDay = fromZonedTime(
    `${date}T00:00:00`,
    timezone
  );

  const endOfDay = fromZonedTime(
    `${date}T23:59:59.999`,
    timezone
  );

  return {
    startOfDay: startOfDay.toISOString(),
    endOfDay: endOfDay.toISOString(),
  };
}