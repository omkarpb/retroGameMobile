import * as hooks from './hooks';
import * as storage from './storage';

jest.mock('./hooks/useAppStateSnapshot', () => ({
  useAppStateSnapshot: jest.fn(),
}));
jest.mock('./analytics', () => ({
  Analytics: {
    trackGameStart: jest.fn(),
    trackGameOver: jest.fn(),
    trackScreen: jest.fn(),
    trackSettingChanged: jest.fn(),
  },
}));
jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.fn(() => ({})),
}));
jest.mock('react-native-reanimated', () => ({
  useFrameCallback: jest.fn(),
  useSharedValue: jest.fn(),
}));
jest.mock('react-native-worklets', () => ({
  scheduleOnRN: jest.fn(),
}));

it('exposes the public hook and storage modules', () => {
  expect(hooks.useEngineAnalytics).toBeDefined();
  expect(hooks.useSettings).toBeDefined();
  expect(storage.getHighScore).toBeDefined();
  expect(storage.getBoardSnapshot).toBeDefined();
  expect(storage.StorageKeys).toBeDefined();
});
