import { describe, expect, it, vi } from 'vitest';
import { warnDeprecatedPreset } from './deprecatedPresets.js';

/* R-61: Mirage is only the family's name. The old preset names still play
   (core keeps them as aliases) and warn once each with the 4.0 name. */
describe('warnDeprecatedPreset', () => {
  it('warns once per old name, with the name to use, and never for a current one', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnDeprecatedPreset('overlay');
    warnDeprecatedPreset(null);
    expect(warn).not.toHaveBeenCalled();
    warnDeprecatedPreset('mirage');
    warnDeprecatedPreset('mirage');
    warnDeprecatedPreset('mirage-out');
    expect(warn).toHaveBeenCalledTimes(2);
    expect(warn.mock.calls[0]?.[0]).toMatch(/"mirage".*"overlay"/);
    expect(warn.mock.calls[1]?.[0]).toMatch(/"mirage-out".*"overlay-out"/);
    warn.mockRestore();
  });
});
