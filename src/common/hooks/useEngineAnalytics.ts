import { useEffect, useRef } from 'react';
import { SnakeEngine } from '../../engine/SnakeEngine';
import { Analytics } from '../analytics';
import { useHighScore } from './useHighScore';
import { GameState } from '../../engine/types';

export const useEngineAnalytics = (
  engine: SnakeEngine,
  gameMode: 'GAME' | 'FIDGET' = 'GAME',
) => {
  const prevStateRef = useRef<GameState>(engine.getState());
  const { isNewRecord } = useHighScore(engine);

  useEffect(() => {
    const unsubscribe = engine.subscribe(event => {
      if (event.type === 'STATE_CHANGED') {
        // Log game_start only on fresh runs from IDLE (not unpausing from PAUSED)
        // if (event.state === GameState.RUNNING && prevStateRef.current === GameState.IDLE) {
        //     Analytics.trackGameStart(gameMode);
        // }
        Analytics.trackGameStart(gameMode);
        prevStateRef.current = event.state;
      }

      if (event.type === 'COLLISION') {
        const finalScore = engine.getScore();
        if (gameMode === 'GAME') {
          Analytics.trackGameOver({
            cause: event.cause,
            score: finalScore,
            mode: gameMode,
            isNewRecord,
          });
        }
      }
    });

    return () => unsubscribe();
  }, [engine, gameMode, isNewRecord]);
};
