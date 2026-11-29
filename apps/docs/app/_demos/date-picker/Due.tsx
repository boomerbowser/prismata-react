'use client';
/* Demo: Date picker with a minimum and unavailable weekends. */
import { getLocalTimeZone, isWeekend, today } from '@internationalized/date';
import { DatePicker } from '@prismata/react';

export default function Due() {
  return (
    <DatePicker
      label="Delivery date"
      description="Weekdays only."
      minValue={today(getLocalTimeZone())}
      isDateUnavailable={(date) => isWeekend(date, 'en-GB')}
    />
  );
}
