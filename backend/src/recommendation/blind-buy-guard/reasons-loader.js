const { getPool } = require('../../db');
const { REASONS_ACCORD_MAX_RANK } = require('../config');

async function loadCandidateAccords(userId, perfumeId) {
    const { rows } = await getPool().query(
        `SELECT a.accord_id, a.name, a.name_pl, pa.accord_rank,
                (SELECT count(*)::int
                   FROM shelf_entries s
                   JOIN perfume_accords la ON la.perfume_id = s.perfume_id
                  WHERE s.user_id = $2
                    AND s.opinion = 'liked'
                    AND la.accord_id = pa.accord_id
                    AND la.accord_rank <= $3) AS liked_count
           FROM perfume_accords pa
           JOIN accords a ON a.accord_id = pa.accord_id
          WHERE pa.perfume_id = $1
            AND pa.accord_rank <= $3
          ORDER BY pa.accord_rank, a.accord_id`,
        [perfumeId, userId, REASONS_ACCORD_MAX_RANK]
    );
    return rows.map((row) => ({
        id: row.accord_id,
        name: row.name,
        namePl: row.name_pl,
        rank: row.accord_rank,
        likedCount: row.liked_count,
    }));
}

async function loadLikedGenders(userId) {
    const { rows } = await getPool().query(
        `SELECT p.gender, count(*)::int AS total
           FROM shelf_entries s
           JOIN perfumes p ON p.perfume_id = s.perfume_id
          WHERE s.user_id = $1
            AND s.opinion = 'liked'
            AND p.gender IS NOT NULL
          GROUP BY p.gender`,
        [userId]
    );
    return Object.fromEntries(rows.map((row) => [row.gender, row.total]));
}

module.exports = { loadCandidateAccords, loadLikedGenders };