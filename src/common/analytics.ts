import {
  getAnalytics,
  logEvent,
  logScreenView,
} from '@react-native-firebase/analytics';

const analytics = getAnalytics();

export const Analytics = {
  trackScreen: async (screenName: string) => {
    try {
      await logScreenView(analytics, {
        screen_name: screenName,
        screen_class: screenName,
      });
    } catch (e) {
      if (__DEV__) console.warn('Analytics screen log failed:', e);
    }
  },

  trackGameStart: (mode: 'GAME' | 'FIDGET') => {
    try {
      logEvent(analytics, 'game_start', { game_mode: mode });
    } catch (e) {
      if (__DEV__) console.warn('Analytics event failed:', e);
    }
  },

  trackGameOver: (params: {
    cause: 'WALL' | 'SELF';
    score: number;
    mode: 'GAME' | 'FIDGET';
    isNewRecord: boolean;
  }) => {
    try {
      logEvent(analytics, 'game_over', {
        collision_cause: params.cause,
        final_score: params.score,
        game_mode: params.mode,
        is_new_record: params.isNewRecord ? 1 : 0,
      });
    } catch (e) {
      if (__DEV__) console.warn('Analytics event failed:', e);
    }
  },

  trackSettingChanged: (settingName: string, enabled: boolean) => {
    try {
      logEvent(analytics, 'setting_toggled', {
        setting: settingName,
        enabled: enabled ? 1 : 0,
      });
    } catch (e) {
      if (__DEV__) console.warn('Analytics event failed:', e);
    }
  },
};
