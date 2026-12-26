import { createContext } from 'react';

/** Where a read-only rating stands: on its own, or as a line of a review or a product card,
 *  where the board draws small stars with nothing over them. */
export const RatingPlace = createContext<'own' | 'line'>('own');
