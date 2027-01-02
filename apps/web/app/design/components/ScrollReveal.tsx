import { useEffect } from 'react';
import { installScrollReveal } from '../utils/scrollReveal';

/** Existing layout elements opt in through data-scroll-reveal, without wrappers. */
export function ScrollReveal() {
  useEffect(() => installScrollReveal(), []);
  return null;
}
