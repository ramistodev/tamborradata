import type { MouseEvent } from 'react';

/** What already does something when it is touched. An answered question does nothing any more. */
const INTERACTIVE = 'button:not([aria-disabled="true"]), a, input:enabled, [role="slider"]';

/** Whether a click landed on a part of the scene with nothing else to do. */
export const isTapToContinue = ({ target }: MouseEvent): boolean =>
  target instanceof Element && target.closest(INTERACTIVE) === null;
