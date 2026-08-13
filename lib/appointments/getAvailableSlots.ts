type ExistingAppointment = {
  start_at: string;
  end_at: string;
};

export function getAvailableSlots(
  startTime: string,
  endTime: string,
  durationMinutes: number,
  existingAppointments: ExistingAppointment[] = []
): string[] {
  const slots: string[] = [];

  const [startHour, startMinute] = startTime
    .slice(0, 5)
    .split(":")
    .map(Number);

  const [endHour, endMinute] = endTime
    .slice(0, 5)
    .split(":")
    .map(Number);

  let currentMinutes = startHour * 60 + startMinute;
  const endMinutes = endHour * 60 + endMinute;

  while (currentMinutes + durationMinutes <= endMinutes) {
    const slotStartMinutes = currentMinutes;
    const slotEndMinutes = currentMinutes + durationMinutes;

    const overlaps = existingAppointments.some((appointment) => {
      const appointmentStart = new Date(appointment.start_at);
      const appointmentEnd = new Date(appointment.end_at);

      const appointmentStartMinutes =
        appointmentStart.getHours() * 60 +
        appointmentStart.getMinutes();

      const appointmentEndMinutes =
        appointmentEnd.getHours() * 60 +
        appointmentEnd.getMinutes();

      return (
        slotStartMinutes < appointmentEndMinutes &&
        slotEndMinutes > appointmentStartMinutes
      );
    });

    if (!overlaps) {
      const hour = Math.floor(currentMinutes / 60);
      const minute = currentMinutes % 60;

      slots.push(
        `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
      );
    }

    currentMinutes += durationMinutes;
  }

  return slots;
}