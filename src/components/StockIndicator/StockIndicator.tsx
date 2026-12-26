/* StockIndicator. Availability, in words.
 *
 * "Words carry the state; status colour reinforces it." That is
 * a status's contract, so this is a `StatusLine` with the availability
 * vocabulary in front of it rather than a second badge that draws the same well
 * slightly differently.
 *
 * The mapping from availability to status is in `commerce/availability.ts`,
 * shared with the variant selector's unavailable options. Backorder is `info`
 * rather than `attention`, because the item can be bought and arrives later.
 * The attention colour would report a problem where there is an ordinary
 * outcome.
 *
 * The wording is overridable and the default is a fallback. The catalogue puts
 * "thresholds and wording" on the product, because "Only 2 left" is a
 * merchandising decision. The library ensures that whatever words arrive are
 * what a reader is told, rather than a colour they have to interpret.
 */
import { forwardRef, type ReactNode } from 'react';
import { StatusLine, type StatusLineProps } from '../../feedback/StatusLine.js';
import { AVAILABILITY_LABEL, AVAILABILITY_STATUS, type Availability } from '../../commerce/availability.js';

export interface StockIndicatorProps extends Omit<StatusLineProps, 'status' | 'isPending' | 'children'> {
  availability: Availability;
  /** The words. Defaults to Prismata React's fallback wording for the state. */
  children?: ReactNode;
}

export const StockIndicator = forwardRef<HTMLSpanElement, StockIndicatorProps>(
  function StockIndicator({ availability, children, ...props }, ref) {
    return (
      /* Out of stock is no signal: it is the absence of one, in the quiet ink. */
      <StatusLine {...props} ref={ref} status={availability === 'out-of-stock' ? undefined : AVAILABILITY_STATUS[availability]}>
        {children ?? AVAILABILITY_LABEL[availability]}
      </StatusLine>
    );
  },
);
