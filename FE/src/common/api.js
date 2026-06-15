let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => error ? prom.reject(error) : prom.resolve(token));
  failedQueue = [];
};

const baseURL = import.meta.env.VITE_BASE_URL || 'http://localhost:3000/';
const finalBaseURL = baseURL.endsWith('/') ? baseURL : baseURL + '/';

let _router = null;
async function getRouter() {
  if (!_router) {
    const mod = await import('@/routes/index.js');
    _router = mod.default;
  }
  return _router;
}

export default async function FetchTechNews(endpoint, option = {}) {
  const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
  const headers = { ...option.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const config = { ...option, headers };

  try {
    const res = await fetch(finalBaseURL + endpoint, config);

    if (res.status === 401) {
      const refreshToken = localStorage.getItem('refresh_token') || sessionStorage.getItem('refresh_token');

      if (!refreshToken) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_info');
        const router = await getRouter();
        router.push('/');
        throw new Error('Session expired. Please login again.');
      }

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshRes = await fetch(finalBaseURL + 'api/auth/refresh-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken })
          });

          if (!refreshRes.ok) throw new Error('Refresh token failed');

          const data = await refreshRes.json();
          localStorage.setItem('access_token', data.accessToken);
          if (data.refreshToken) localStorage.setItem('refresh_token', data.refreshToken);

          isRefreshing = false;
          processQueue(null, data.accessToken);

          headers['Authorization'] = `Bearer ${data.accessToken}`;
          const retryRes = await fetch(finalBaseURL + endpoint, { ...option, headers });
          if (!retryRes.ok) {
            const err = await retryRes.json().catch(() => ({}));
            throw new Error(err.message || retryRes.statusText);
          }
          return retryRes.json();
        } catch (refreshError) {
          isRefreshing = false;
          processQueue(refreshError, null);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user_info');
          const router = await getRouter();
          router.push('/');
          throw new Error('Session expired. Please login again.');
        }
      } else {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(newToken => {
          headers['Authorization'] = `Bearer ${newToken}`;
          return fetch(finalBaseURL + endpoint, { ...option, headers }).then(r => r.json());
        });
      }
    }

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || res.statusText);
    }

    return res.json();
  } catch (error) {
    throw error;
  }
}
