const {
    REASONS_ACCORD_KNOWN_MIN_LIKED,
    REASONS_MAX_ACCORDS,
    REASONS_GENDER_MIN_LIKED,
    REASONS_GENDER_MAX_SHARE,
} = require('../config');

function buildAccordReasons(accords) {
    const known = accords
        .filter((accord) => accord.likedCount >= REASONS_ACCORD_KNOWN_MIN_LIKED)
        .sort((a, b) => b.likedCount - a.likedCount || a.rank - b.rank || a.id - b.id)
        .slice(0, REASONS_MAX_ACCORDS)
        .map(({ id, name, namePl, likedCount }) => ({ id, name, namePl, likedCount }));
    const unfamiliar = accords
        .filter((accord) => accord.likedCount === 0)
        .sort((a, b) => a.rank - b.rank || a.id - b.id)
        .slice(0, REASONS_MAX_ACCORDS)
        .map(({ id, name, namePl }) => ({ id, name, namePl }));
    return { known, unfamiliar };
}

function buildGenderReason(candidateGender, likedGenders) {
    if (!candidateGender || candidateGender === 'unisex') {
        return null;
    }
    const likedTotal = Object.values(likedGenders).reduce((sum, count) => sum + count, 0);
    if (likedTotal < REASONS_GENDER_MIN_LIKED) {
        return null;
    }
    const sameGenderCount = likedGenders[candidateGender] ?? 0;
    if (sameGenderCount / likedTotal > REASONS_GENDER_MAX_SHARE) {
        return null;
    }
    return { candidateGender, sameGenderCount, likedTotal };
}

function buildReasons({ accords, candidateGender, likedGenders }) {
    return {
        accords: buildAccordReasons(accords),
        gender: buildGenderReason(candidateGender, likedGenders),
    };
}

module.exports = { buildReasons };