import { getAvailabilityForDate } from "./getAvailabilityForDate";
import { getAppointmentsForDate } from "./getAppointmentsForDate";
import { getAvailableSlots } from "./getAvailableSlots";
import { getDayRange } from "./getDayRange";

export async function getAvailableSlotsForDate(
  businessId: string,
  date: string,
  durationMinutes: number,
  timezone: string
): Promise<string[]> {
  const { startOfDay, endOfDay } = getDayRange(
    date,
    timezone
  );

  const dateParts = date.split("-").map(Number);

  const localDate = new Date(
    dateParts[0],
    dateParts[1] - 1,
    dateParts[2]
  );

  const [availability, appointments] = await Promise.all([
    getAvailabilityForDate(businessId, localDate),
    getAppointmentsForDate(
      businessId,
      startOfDay,
      endOfDay
    ),
  ]);

  const slots: string[] = [];

  for (const block of availability) {
    const blockSlots = getAvailableSlots(
      block.start_time,
      block.end_time,
      durationMinutes,
      appointments
    );

    slots.push(...blockSlots);
  }

  return slots;
}