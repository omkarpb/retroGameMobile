import { createMMKV } from 'react-native-mmkv';
import { storage, StorageKeys } from './Storage';

jest.mock('react-native-mmkv', () => ({
  createMMKV: jest.fn(() => ({ getString: jest.fn() })),
}));

it('creates the application storage and exposes stable storage keys', () => {
  expect(createMMKV).toHaveBeenCalledWith({ id: 'pocket-brick-storage' });
  expect(storage).toBeDefined();
  expect(StorageKeys).toMatchObject({
    IS_MUTED: 'settings.is_muted',
    HIGH_SCORE: 'game.high_score',
    SNAPSHOT_STORAGE: 'game.board_snapshot',
  });
});
