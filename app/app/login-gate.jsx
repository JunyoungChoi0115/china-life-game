
'use client';

import { useEffect, useState } from 'react';

const SUPABASE_URL = 'https://vyiqgjambsvgxjswtamk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_qpbAmAZpjIGm8FU7NnvSrg_KdTpwluJ';
const AUTH_KEY = 'cnlife_auth_v1';

export default function LoginGate({ children }) {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [message, setMessage] = useState('로그인 상태를 확인하고 있어요.');

  async function saveSession(tokens) {
    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    if (!response.ok) throw new Error('계정 정보를 확인하지 못했어요.');

    const user = await response.json();

    localStorage.setItem(AUTH_KEY, JSON.stringify({
      access: tokens.access_token,
      refresh: tokens.refresh_token,
      exp: Date.now() + Number(tokens.expires_in || 3600) * 1000,
      uid: user.id,
      email: user.email,
    }));

    setLoggedIn(true);
    setMessage('');
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const hash = new URLSearchParams(window.location.hash.slice(1));

        if (hash.get('error')) {
          throw new Error(hash.get('error_description') || 'Google 로그인에 실패했어요.');
        }

        if (hash.get('access_token')) {
          const tokens = {
            access_token: hash.get('access_token'),
            refresh_token: hash.get('refresh_token'),
            expires_in: hash.get('expires_in'),
          };

          await saveSession(tokens);
          history.replaceState(null, '', window.location.pathname + window.location.search);
        } else {
          let saved = null;

          try {
            saved = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
          } catch {}

          if (saved?.access && saved?.refresh) {
            let access = saved.access;

            if (!saved.exp || saved.exp - Date.now() < 60000) {
              const refreshed = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
                method: 'POST',
                headers: {
                  apikey: SUPABASE_KEY,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refresh_token: saved.refresh }),
              });

              if (!refreshed.ok) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');

              const tokens = await refreshed.json();
              await saveSession(tokens);
              access = tokens.access_token;
            } else {
              const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
                headers: {
                  apikey: SUPABASE_KEY,
                  Authorization: `Bearer ${access}`,
                },
              });

              if (!response.ok) throw new Error('로그인 상태를 확인할 수 없어요.');

              const user = await response.json();
              localStorage.setItem(AUTH_KEY, JSON.stringify({
                ...saved,
                uid: user.id,
                email: user.email,
              }));
              setLoggedIn(true);
            }
          }
        }

        const settings = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
          headers: { apikey: SUPABASE_KEY },
        });

        if (settings.ok) {
          const data = await settings.json();
          if (active) setGoogleEnabled(!!data?.external?.google);
        }
      } catch (error) {
        if (active) {
          setLoggedIn(false);
          setMessage(error.message || '로그인 상태를 확인하지 못했어요.');
        }
      } finally {
        if (active) setReady(true);
      }
    }

    initialize();

    return () => { active = false; };
  }, []);

  function loginWithGoogle() {
    const redirect = `${window.location.origin}/`;
    const params = new URLSearchParams({
      provider: 'google',
      redirect_to: redirect,
    });

    window.location.href = `${SUPABASE_URL}/auth/v1/authorize?${params}`;
  }

  if (!ready) {
    return (
      <main className="login-gate">
        <h1>中国人生游戏</h1>
        <p className="sub">{message}</p>
      </main>
    );
  }

  if (!loggedIn) {
    return (
      <main className="login-gate">
        <h1>中国人生游戏</h1>
        <p className="sub">선택 하나하나가 인생을 바꾸는 중국 배경 인생 게임</p>

        <section className="login-panel">
          <h2>게임을 시작하려면 로그인해 주세요</h2>
          <p>Google 계정으로 로그인하면 완료한 인생 기록을 계정에 보관할 수 있어요.</p>

          <button
            type="button"
            className="google-login"
            onClick={loginWithGoogle}
            disabled={!googleEnabled}
          >
            Google로 계속하기
          </button>

          <p className="hint" role="status">
            {googleEnabled ? message : 'Google 로그인을 사용할 수 없어요. 잠시 후 다시 시도해 주세요.'}
          </p>
        </section>
      </main>
    );
  }

  return children;
}
