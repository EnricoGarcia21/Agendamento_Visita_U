const configuredBaseUrl = document.querySelector('meta[name="api-base-url"]')?.content?.trim();
const API_BASE_URL = configuredBaseUrl || (
    window.location.protocol.startsWith('http')
        ? '/api/visitas'
        : 'http://localhost:3000/api/visitas'
);

function getAuthToken() {
    return sessionStorage.getItem('apiToken');
}

function buildHeaders(customHeaders = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...customHeaders,
    };

    const token = getAuthToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}

async function tryAuthenticateAndRetry(url, options) {
    const providedToken = window.prompt('Informe o token de acesso da API.');

    if (!providedToken) {
        throw new Error('Token de acesso nao informado.');
    }

    sessionStorage.setItem('apiToken', providedToken.trim());
    return fetchAPI(url, options, false);
}

async function fetchAPI(url, options = {}, allowAuthRetry = true) {
    const headers = buildHeaders(options.headers);

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401 && allowAuthRetry) {
        return tryAuthenticateAndRetry(url, options);
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Erro desconhecido na API.' }));
        throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export function getVisitas() {
    return fetchAPI(API_BASE_URL);
}

export function getVisita(id) {
    return fetchAPI(`${API_BASE_URL}/${id}`);
}

export function createVisita(visitaData) {
    return fetchAPI(API_BASE_URL, {
        method: 'POST',
        body: JSON.stringify(visitaData),
    });
}

export function updateVisita(id, visitaData) {
    return fetchAPI(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(visitaData),
    });
}

export function deleteVisita(id) {
    return fetchAPI(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
    });
}
