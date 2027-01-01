const mockGetAnalytics = jest.fn(() => 'analytics');
const mockLogEvent = jest.fn();
const mockLogScreenView = jest.fn();

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: () => mockGetAnalytics(),
  logEvent: (...args: unknown[]) => mockLogEvent(...args),
  logScreenView: (...args: unknown[]) => mockLogScreenView(...args),
}));

const { Analytics } = require('./analytics') as typeof import('./analytics');

describe('Analytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('logs screen views with the screen name and class', async () => {
    await Analytics.trackScreen('Snake');

    expect(mockLogScreenView).toHaveBeenCalledWith('analytics', {
      screen_name: 'Snake',
      screen_class: 'Snake',
    });
  });

  it('logs game starts and game-over details', () => {
    Analytics.trackGameStart('FIDGET');
    Analytics.trackGameOver({
      cause: 'SELF',
      score: 12,
      mode: 'GAME',
      isNewRecord: true,
    });
    Analytics.trackGameOver({
      cause: 'WALL',
      score: 0,
      mode: 'FIDGET',
      isNewRecord: false,
    });

    expect(mockLogEvent).toHaveBeenNthCalledWith(1, 'analytics', 'game_start', {
      game_mode: 'FIDGET',
    });
    expect(mockLogEvent).toHaveBeenNthCalledWith(2, 'analytics', 'game_over', {
      collision_cause: 'SELF',
      final_score: 12,
      game_mode: 'GAME',
      is_new_record: 1,
    });
    expect(mockLogEvent).toHaveBeenNthCalledWith(3, 'analytics', 'game_over', {
      collision_cause: 'WALL',
      final_score: 0,
      game_mode: 'FIDGET',
      is_new_record: 0,
    });
  });

  it('logs setting changes and handles analytics failures', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    Analytics.trackSettingChanged('sound', false);
    Analytics.trackSettingChanged('haptics', true);
    mockLogScreenView.mockRejectedValueOnce(new Error('analytics unavailable'));
    await Analytics.trackScreen('Snake');

    expect(mockLogEvent).toHaveBeenNthCalledWith(1, 'analytics', 'setting_toggled', {
      setting: 'sound',
      enabled: 0,
    });
    expect(mockLogEvent).toHaveBeenNthCalledWith(2, 'analytics', 'setting_toggled', {
      setting: 'haptics',
      enabled: 1,
    });
    mockLogEvent.mockImplementation(() => {
      throw new Error('analytics unavailable');
    });
    Analytics.trackGameStart('GAME');
    Analytics.trackGameOver({
      cause: 'SELF',
      score: 1,
      mode: 'GAME',
      isNewRecord: false,
    });
    Analytics.trackSettingChanged('sound', true);

    expect(warn).toHaveBeenCalledTimes(4);
    warn.mockRestore();
  });

  it('does not warn about failures outside development', async () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, '__DEV__');
    Object.defineProperty(globalThis, '__DEV__', {
      configurable: true,
      value: false,
    });
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      mockLogEvent.mockImplementation(() => {
        throw new Error('analytics unavailable');
      });
      mockLogScreenView.mockRejectedValueOnce(new Error('analytics unavailable'));

      Analytics.trackGameStart('GAME');
      Analytics.trackGameOver({
        cause: 'SELF',
        score: 1,
        mode: 'GAME',
        isNewRecord: false,
      });
      Analytics.trackSettingChanged('sound', false);
      await Analytics.trackScreen('Snake');

      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
      if (descriptor) {
        Object.defineProperty(globalThis, '__DEV__', descriptor);
      } else {
        Reflect.deleteProperty(globalThis, '__DEV__');
      }
    }
  });
});
