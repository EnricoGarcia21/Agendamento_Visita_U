const API_BASE_URL = 'http://localhost:3000/api/visitas';

async function fetchAPI(url, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Erro desconhecido na API' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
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
