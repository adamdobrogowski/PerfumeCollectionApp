const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const MAX_OFFSET = 100000;
const MAX_QUERY_LENGTH = 50;
const USER_STATUSES = ['all', 'active', 'blocked'];

function escapeLikePattern(text) {
    return text.replace(/[\\%_]/g, '\\$&');
}

function parseIntegerParam(value, fallback, min, max, label) {
    if (value === undefined) {
        return { value: fallback };
    }
    if (typeof value !== 'string' || !/^\d{1,6}$/.test(value)) {
        return { error: `${label} musi być liczbą całkowitą.` };
    }
    const number = Number(value);
    if (number < min || number > max) {
        return { error: `${label} musi mieścić się w zakresie od ${min} do ${max}.` };
    }
    return { value: number };
}

function parseUserListParams(query) {
    const rawQuery = query.q === undefined ? '' : query.q;
    if (typeof rawQuery !== 'string') {
        return { error: 'Fraza wyszukiwania musi być tekstem.' };
    }
    const q = rawQuery.trim();
    if (Array.from(q).length > MAX_QUERY_LENGTH) {
        return { error: `Fraza wyszukiwania może mieć maksymalnie ${MAX_QUERY_LENGTH} znaków.` };
    }

    const status = query.status === undefined ? 'all' : query.status;
    if (!USER_STATUSES.includes(status)) {
        return { error: 'Status musi mieć wartość all, active albo blocked.' };
    }

    const limit = parseIntegerParam(query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT, 'Limit');
    if (limit.error) {
        return { error: limit.error };
    }
    const offset = parseIntegerParam(query.offset, 0, 0, MAX_OFFSET, 'Offset');
    if (offset.error) {
        return { error: offset.error };
    }

    return { params: { q, status, limit: limit.value, offset: offset.value } };
}

function parseReviewListParams(query) {
    const rawQuery = query.q === undefined ? '' : query.q;
    if (typeof rawQuery !== 'string') {
        return { error: 'Fraza wyszukiwania musi być tekstem.' };
    }
    const q = rawQuery.trim();
    if (Array.from(q).length > MAX_QUERY_LENGTH) {
        return { error: `Fraza wyszukiwania może mieć maksymalnie ${MAX_QUERY_LENGTH} znaków.` };
    }

    const limit = parseIntegerParam(query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT, 'Limit');
    if (limit.error) {
        return { error: limit.error };
    }
    const offset = parseIntegerParam(query.offset, 0, 0, MAX_OFFSET, 'Offset');
    if (offset.error) {
        return { error: offset.error };
    }

    return { params: { q, limit: limit.value, offset: offset.value } };
}

function parseReportListParams(query) {
    const limit = parseIntegerParam(query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT, 'Limit');
    if (limit.error) {
        return { error: limit.error };
    }
    const offset = parseIntegerParam(query.offset, 0, 0, MAX_OFFSET, 'Offset');
    if (offset.error) {
        return { error: offset.error };
    }

    return { params: { limit: limit.value, offset: offset.value } };
}

module.exports = { escapeLikePattern, parseUserListParams, parseReviewListParams, parseReportListParams };