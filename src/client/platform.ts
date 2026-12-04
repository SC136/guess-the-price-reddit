import {
  navigateTo,
  requestExpandedMode,
  showLoginPrompt,
  showToast,
} from '@devvit/web/client';
import type {
  AnswerRequest,
  AnswerResponse,
  InitResponse,
  LeaderboardResponse,
  LeaderboardScope,
  Mode,
  ShareResponse,
} from '../shared/api';

// ---------- Server calls ----------

const request = async <T>(path: string, body?: unknown): Promise<T> => {
  const response = await fetch(
    path,
    body === undefined
      ? undefined
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      typeof data?.message === 'string' ? data.message : 'Something went wrong.'
    );
  }
  return data;
};

export const fetchInit = (): Promise<InitResponse> => request('/api/init');

export const sendAnswer = (answer: AnswerRequest): Promise<AnswerResponse> =>
  request('/api/answer', answer);

export const fetchLeaderboard = (
  scope: LeaderboardScope,
  mode: Mode
): Promise<LeaderboardResponse> =>
  request(`/api/leaderboard?scope=${scope}&mode=${mode}`);

export const sendShare = (mode: Mode): Promise<ShareResponse> =>
  request('/api/share', { mode });

// ---------- Reddit client effects ----------
// Each is wrapped so the UI still works in a plain browser tab (local preview).

export const openLink = (url: string): void => {
  try {
    navigateTo(url);
  } catch {
    window.open(url, '_blank', 'noopener');
  }
};

export const toast = (text: string): void => {
  try {
    showToast(text);
  } catch {
    console.info(text);
  }
};

export const promptLogin = (): void => {
  try {
    showLoginPrompt();
  } catch {
    console.info('Login prompt is only available on Reddit.');
  }
};

export const openGame = (event: MouseEvent): void => {
  try {
    requestExpandedMode(event, 'game');
  } catch {
    window.location.assign('game.html');
  }
};
