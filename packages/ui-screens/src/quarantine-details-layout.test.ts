import { describe, expect, it } from 'vitest';
import { shouldShowQuarantineSidebar } from './quarantine-details-layout';

describe('Quarantine Details responsive sidebar', () => {
  it('hides the fixed desktop sidebar below the compact breakpoint', () => {
    expect(shouldShowQuarantineSidebar(320)).toBe(false);
    expect(shouldShowQuarantineSidebar(390)).toBe(false);
    expect(shouldShowQuarantineSidebar(768)).toBe(false);
    expect(shouldShowQuarantineSidebar(899)).toBe(false);
  });

  it('keeps the desktop sidebar at and above the desktop breakpoint', () => {
    expect(shouldShowQuarantineSidebar(900)).toBe(true);
    expect(shouldShowQuarantineSidebar(1440)).toBe(true);
    expect(shouldShowQuarantineSidebar(1920)).toBe(true);
  });
});
