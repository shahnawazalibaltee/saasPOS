/**
 * Centralized API utility to handle authenticated requests.
 * Automatically injects the Authorization header from localStorage.
 */
export const authFetch = async (url, options = {}) => {
    const token = localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        // Optional: Redirect to login or handle session expiry
        console.warn('Session expired or unauthorized');
    }

    return response;
};
