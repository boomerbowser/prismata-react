'use client';
/* Demo: Calendar and range calendar standing on their own. */
import { getLocalTimeZone, today } from '@internationalized/date';
import { Calendar, Group, RangeCalendar } from '@prismata/react';

export default function Standalone() {
  const now = today(getLocalTimeZone());
  return (
    <Group gap="xl" align="start">
      <Calendar label="Appointment" minValue={now} />
      <RangeCalendar label="Holiday" />
    </Group>
  );
}
