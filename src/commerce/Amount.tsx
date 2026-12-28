/* An amount of money inside a line that has its own size, weight and ink: a total, a card's
 * price, an option's. `Price` is the same amount standing on its own. */
import type { ReactNode } from 'react';
import { useNumberFormatter } from 'react-aria';
import { moneyFormat, type CurrencyDisplay, type Money } from './money.js';

export interface AmountProps {
  value: Money;
  currencyDisplay?: CurrencyDisplay | undefined;
}

export function Amount({ value, currencyDisplay }: AmountProps): ReactNode {
  return useNumberFormatter(moneyFormat(value, currencyDisplay)).format(value.amount);
}
