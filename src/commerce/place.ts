'use client';

/* Whether a commerce card stands on the page, and so brings its own frame, or lies in a
 * frame already, as a strip of recently viewed products does. Haze never stands without a
 * frame and a frame never holds another, so the holder says which it is. */
import { createContext } from 'react';

export const CommercePlace = createContext<'page' | 'frame'>('page');
