const { parsePositiveId } = require('../feed/validation');

const TARGET_TYPES = ['review', 'post', 'comment'];
const REPORT_REASONS = ['spam', 'offensive', 'privacy', 'misleading', 'other'];
const DETAILS_MAX_LENGTH = 300;

function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateReportCreate(body) {
    const input = isPlainObject(body) ? body : {};
    const errors = {};

    if (!TARGET_TYPES.includes(input.targetType)) {
        errors.targetType = 'Nieprawidłowy rodzaj zgłaszanej treści.';
    }

    const targetId = parsePositiveId(input.targetId);
    if (targetId === null) {
        errors.targetId = 'Nieprawidłowy identyfikator zgłaszanej treści.';
    }

    if (!REPORT_REASONS.includes(input.reason)) {
        errors.reason = 'Wybierz powód zgłoszenia.';
    }

    let details = null;
    if (input.details !== undefined && input.details !== null) {
        if (typeof input.details !== 'string') {
            errors.details = 'Opis zgłoszenia musi być tekstem.';
        } else {
            const trimmed = input.details.trim();
            if (Array.from(trimmed).length > DETAILS_MAX_LENGTH) {
                errors.details = `Opis zgłoszenia może mieć maksymalnie ${DETAILS_MAX_LENGTH} znaków.`;
            } else if (trimmed !== '') {
                details = trimmed;
            }
        }
    }

    if (Object.keys(errors).length > 0) {
        return { errors };
    }
    return { value: { targetType: input.targetType, targetId, reason: input.reason, details } };
}

module.exports = { REPORT_REASONS, DETAILS_MAX_LENGTH, validateReportCreate };