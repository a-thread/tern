import { HealthAccess } from './models/healthAccess';
import { askToRead, readAccess, type HealthConnect } from './healthConnect';

/** A Health Connect that grants what it's asked for, if `grants`. */
function fake({ sdk = 3, grants = true } = {}) {
  let granted: { accessType: string; recordType: string }[] = [];
  const hc: HealthConnect = {
    SdkAvailabilityStatus: { SDK_AVAILABLE: 3 },
    getSdkStatus: async () => sdk,
    initialize: async () => true,
    getGrantedPermissions: async () => granted,
    requestPermission: jest.fn(async (asked: typeof granted) => {
      if (grants) granted = [...granted, ...asked];
      return granted;
    }),
  };
  return hc;
}

describe('Health Connect access', () => {
  it('reads one record type’s permission, whatever else is granted', async () => {
    const hc = fake();
    await askToRead(hc, 'Steps');
    expect(await readAccess(hc, 'Steps')).toBe(HealthAccess.Connected);
    expect(await readAccess(hc, 'SleepSession')).toBe(
      HealthAccess.NeedsPermission,
    );
  });

  it('asks only while permission is missing', async () => {
    const hc = fake();
    await askToRead(hc, 'SleepSession');
    await askToRead(hc, 'SleepSession');
    expect(hc.requestPermission).toHaveBeenCalledTimes(1);
    expect(hc.requestPermission).toHaveBeenCalledWith([
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'ReadHealthDataHistory' },
    ]);
  });

  it('asks for the type alone when this Health Connect refuses the history permission', async () => {
    const hc = fake();
    hc.requestPermission.mockImplementationOnce(async () => {
      throw new Error('unknown permission');
    });
    expect(await askToRead(hc, 'SleepSession')).toBe(HealthAccess.Connected);
    expect(hc.requestPermission).toHaveBeenLastCalledWith([
      { accessType: 'read', recordType: 'SleepSession' },
    ]);
  });

  it('says so when refused, and is unavailable without the SDK', async () => {
    expect(await askToRead(fake({ grants: false }), 'Steps')).toBe(
      HealthAccess.NeedsPermission,
    );
    const missing = fake({ sdk: 1 });
    expect(await askToRead(missing, 'Steps')).toBe(HealthAccess.Unavailable);
    expect(missing.requestPermission).not.toHaveBeenCalled();
  });
});
