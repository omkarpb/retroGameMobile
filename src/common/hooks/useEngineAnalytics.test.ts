import { renderHook } from '@testing-library/react-native';
import { SnakeEngine } from '../../engine/SnakeEngine';
import { GameState, type EngineEvent, type EventListener } from '../../engine/types';
import { Analytics } from '../analytics';
import { useEngineAnalytics } from './useEngineAnalytics';

const mockIsNewRecord = jest.fn(() => true);

jest.mock('./useHighScore', () => ({
  useHighScore: () => ({ isNewRecord: mockIsNewRecord() }),
}));

jest.mock('../analytics', () => ({
  Analytics: {
    trackGameStart: jest.fn(),
    trackGameOver: jest.fn(),
  },
}));

const createEngine = () => {
  let listener: EventListener | undefined;
  const unsubscribe = jest.fn();
  const engine = {
    getState: jest.fn(() => GameState.IDLE),
    getScore: jest.fn(() => 17),
    subscribe: jest.fn((callback: EventListener) => {
      listener = callback;
      return unsubscribe;
    }),
    emit: (event: EngineEvent) => listener?.(event),
  };

  return { engine: engine as unknown as SnakeEngine, emit: engine.emit, unsubscribe };
};

describe('useEngineAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('tracks state changes and GAME collisions, then unsubscribes', async () => {
    const { engine, emit, unsubscribe } = createEngine();
    const { unmount } = await renderHook(() => useEngineAnalytics(engine));

    emit({ type: 'STATE_CHANGED', state: GameState.RUNNING });
    emit({ type: 'COLLISION', cause: 'SELF' });

    expect(Analytics.trackGameStart).toHaveBeenCalledWith('GAME');
    expect(Analytics.trackGameOver).toHaveBeenCalledWith({
      cause: 'SELF',
      score: 17,
      mode: 'GAME',
      isNewRecord: true,
    });

    await unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it('does not track collisions in FIDGET mode', async () => {
    const { engine, emit } = createEngine();
    await renderHook(() => useEngineAnalytics(engine, 'FIDGET'));

    emit({ type: 'COLLISION', cause: 'SELF' });

    expect(Analytics.trackGameOver).not.toHaveBeenCalled();
  });
});
