import { toast } from 'react-toastify';
import handleError, { genericError } from './handleError';
import { getAccessToken, getRefreshToken, needsRefresh, refreshSession, saveSession } from './session';

/**
 * fetch with the access token. Refreshes it first when it is about to run
 * out, and once more if the API still answers 401, then retries.
 */
async function authedFetch(url, init) {
    const canRefresh = !url.startsWith('api/auth/');
    if (canRefresh && getRefreshToken() && needsRefresh()) {
        await refreshSession();
    }
    const send = () => fetch(`${process.env.REACT_APP_API_BASE_URL}/${url}`, {
        ...init,
        headers: { ...init.headers, Authorization: `Bearer ${getAccessToken()}` },
    });
    let response = await send();
    if (response.status === 401 && canRefresh && getRefreshToken()) {
        if (await refreshSession()) {
            response = await send();
        }
    }
    return response;
}

/** An error the API answered with; `status` tells a 404 from a 500. */
function ServerError(message, status) {
    const error = new Error(message);
    error.name = 'SERVER_ERROR';
    error.status = status;
    return error;
}

async function post(url = '', data = {}, isHaveFile = false, method = 'POST') {
    try {
        const requestConfigs = {
            method,
            cache: 'no-cache',
            credentials: 'same-origin',
            headers: {},
            redirect: 'follow',
            referrerPolicy: 'no-referrer',
            body: isHaveFile ? data : JSON.stringify(data)
        };
        if (!isHaveFile) {
            requestConfigs.headers['Content-Type'] = 'application/json';
        }
        const response = await authedFetch(url, requestConfigs);
        const dataRes = await response.json();

        if (!dataRes.meta.ok) {
            handleError(response, dataRes.meta.message);
            throw ServerError(dataRes.meta.message, response.status);
        }

        return dataRes.data;
    } catch (err) {
        if (err.name !== 'SERVER_ERROR') {
            toast.error(genericError());
        }
        throw err;
    }
}

/**
 * @param {string} url
 * @param {{ quiet?: boolean }} [opts] quiet: no toast on failure, for
 *   decorative data the page can do without
 */
async function get(url = '', { quiet = false } = {}) {
    try {
        const response = await authedFetch(url, {
            headers: { 'Content-Type': 'application/json' },
        });
        const dataRes = await response.json();

        if (!dataRes.meta.ok) {
            if (!quiet) {
                handleError(response, dataRes.meta.message);
            }
            throw ServerError(dataRes.meta.message, response.status);
        }

        return dataRes.data;
    } catch (err) {
        if (err.name !== 'SERVER_ERROR' && !quiet) {
            toast.error(genericError());
        }
        throw err;
    }
}

/**
 * @param {{ quiet?: boolean }} [opts] quiet: no toast on failure, for callers
 *   that say themselves what went wrong (and retry)
 */
async function send(method, url = '', data, { quiet = false } = {}) {
    try {
        const requestConfigs = {
            method,
            headers: { 'Content-Type': 'application/json' },
        };
        if (data !== undefined) {
            requestConfigs.body = JSON.stringify(data);
        }
        const response = await authedFetch(url, requestConfigs);
        const dataRes = await response.json();

        if (!dataRes.meta.ok) {
            if (!quiet) {
                handleError(response, dataRes.meta.message);
            }
            throw ServerError(dataRes.meta.message, response.status);
        }

        return dataRes.data;
    } catch (err) {
        if (err.name !== 'SERVER_ERROR' && !quiet) {
            toast.error(genericError());
        }
        throw err;
    }
}

const put = (url, data = {}, opts) => send('PUT', url, data, opts);
// Multipart PUT, e.g. to replace a blog's thumbnail
const putForm = (url, formData) => post(url, formData, true, 'PUT');
const del = (url) => send('DELETE', url);
// JSON POST that can stay quiet on failure (the caller says what went wrong)
const postJson = (url, data = {}, opts) => send('POST', url, data, opts);

async function authenticate(route, data) {
    const response = await post(route, data);
    const token = response.token;
    if (!token) {
        toast.error(genericError());
        return null;
    }

    return saveSession(response);
}

export const authRouteList = {
    'facebook': 'api/auth/facebook',
    'google': 'api/auth/google',
    'local': 'api/auth/local',
    'default': 'api/auth/local'
}

export const request = { get, post, postJson, put, putForm, del, authenticate };