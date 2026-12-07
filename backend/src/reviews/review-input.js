const SORTS = ['newest', 'oldest'];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;
const MAX_OFFSET = 100000;
const BODY_MAX_LENGTH = 2000;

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

function parseReviewListParams(query) {
    const sort = query.sort === undefined ? 'newest' : query.sort;
    if (!SORTS.includes(sort)) {
        return { error: 'Sortowanie musi mieć wartość newest albo oldest.' };
    }
    const limit = parseIntegerParam(query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT, 'Limit');
    if (limit.error) {
        return { error: limit.error };
    }
    const offset = parseIntegerParam(query.offset, 0, 0, MAX_OFFSET, 'Offset');
    if (offset.error) {
        return { error: offset.error };
    }
    return { params: { sort, limit: limit.value, offset: offset.value } };
}

function parseRating(value, label, required) {
    if (value === undefined || value === null) {
        return required ? { error: `${label} jest wymagana.` } : { value: null };
    }
    if (!(Number.isInteger(value) && value >= 1 && value <= 5)) {
        return { error: `${label} musi być liczbą całkowitą od 1 do 5.` };
    }
    return { value };
}

function parseReview(body) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return { error: 'Podaj recenzję: rating, longevity, projection i body.' };
    }

    const rating = parseRating(body.rating, 'Ocena', true);
    if (rating.error) {
        return { error: rating.error };
    }
    const longevity = parseRating(body.longevity, 'Trwałość', false);
    if (longevity.error) {
        return { error: longevity.error };
    }
    const projection = parseRating(body.projection, 'Projekcja', false);
    if (projection.error) {
        return { error: projection.error };
    }

    if (typeof body.body !== 'string') {
        return { error: 'Podaj treść recenzji.' };
    }
    const text = body.body.trim();
    if (text.length === 0) {
        return { error: 'Treść recenzji nie może być pusta.' };
    }
    if (Array.from(text).length > BODY_MAX_LENGTH) {
        return { error: `Recenzja może mieć najwyżej ${BODY_MAX_LENGTH} znaków.` };
    }

    return {
        review: { rating: rating.value, longevity: longevity.value, projection: projection.value, body: text },
    };
}

module.exports = { parseReviewListParams, parseReview };