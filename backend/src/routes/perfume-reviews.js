const express = require('express');
const { getPool } = require('../db');
const { requireAuth } = require('../auth/middleware');
const { parsePerfumeId } = require('../shelf/shelf-state');
const { parseReviewListParams, parseReview } = require('../reviews/review-input');
const router = express.Router();

router.use(requireAuth);

const ORDER_BY = {
    newest: 'r.created_at DESC, r.review_id DESC',
    oldest: 'r.created_at ASC, r.review_id ASC',
};

const REVIEW_SELECT = `SELECT r.review_id, r.rating, r.longevity, r.projection, r.body,
                              r.created_at, r.updated_at,
                              r.user_id AS author_id, up.display_name AS author_display_name
                       FROM perfume_reviews r
                       JOIN user_profiles up ON up.user_id = r.user_id`;

function toReview(row) {
    return {
        id: row.review_id,
        rating: row.rating,
        longevity: row.longevity,
        projection: row.projection,
        body: row.body,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        author: {
            id: row.author_id,
            displayName: row.author_display_name,
        },
    };
}

router.get('/:perfumeId/reviews', async (req, res) => {
    const perfumeId = parsePerfumeId(req.params.perfumeId);
    if (perfumeId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator perfum.' });
    }
    const { params, error } = parseReviewListParams(req.query);
    if (error) {
        return res.status(400).json({ status: 'error', message: error });
    }

    try {
        const pool = getPool();
        const perfume = await pool.query('SELECT 1 FROM perfumes WHERE perfume_id = $1', [perfumeId]);
        if (perfume.rows.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Nie znaleziono perfum.' });
        }

        const userId = req.user.userId;
        const [mine, others, count] = await Promise.all([
            pool.query(`${REVIEW_SELECT} WHERE r.perfume_id = $1 AND r.user_id = $2`, [perfumeId, userId]),
            pool.query(
                `${REVIEW_SELECT}
                 WHERE r.perfume_id = $1 AND r.user_id <> $2
                 ORDER BY ${ORDER_BY[params.sort]}
                 LIMIT $3 OFFSET $4`,
                [perfumeId, userId, params.limit, params.offset]
            ),
            pool.query(
                'SELECT COUNT(*) AS total FROM perfume_reviews WHERE perfume_id = $1 AND user_id <> $2',
                [perfumeId, userId]
            ),
        ]);

        return res.json({
            items: others.rows.map(toReview),
            total: Number(count.rows[0].total),
            limit: params.limit,
            offset: params.offset,
            myReview: mine.rows.length === 0 ? null : toReview(mine.rows[0]),
        });
    } catch (err) {
        console.error('Błąd pobierania recenzji:', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się pobrać recenzji.' });
    }
});

router.put('/:perfumeId/reviews/me', async (req, res) => {
    const perfumeId = parsePerfumeId(req.params.perfumeId);
    if (perfumeId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator perfum.' });
    }
    const { review, error } = parseReview(req.body);
    if (error) {
        return res.status(400).json({ status: 'error', message: error });
    }

    try {
        const pool = getPool();
        const saved = await pool.query(
            `INSERT INTO perfume_reviews (user_id, perfume_id, rating, longevity, projection, body)
             SELECT $1::uuid, p.perfume_id, $3::smallint, $4::smallint, $5::smallint, $6::text
             FROM perfumes p
             WHERE p.perfume_id = $2
             ON CONFLICT (user_id, perfume_id) DO UPDATE
             SET rating = EXCLUDED.rating,
                 longevity = EXCLUDED.longevity,
                 projection = EXCLUDED.projection,
                 body = EXCLUDED.body,
                 updated_at = now()
             RETURNING review_id`,
            [req.user.userId, perfumeId, review.rating, review.longevity, review.projection, review.body]
        );
        if (saved.rows.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Nie znaleziono perfum.' });
        }

        const result = await pool.query(`${REVIEW_SELECT} WHERE r.review_id = $1`, [saved.rows[0].review_id]);
        return res.json({ review: toReview(result.rows[0]) });
    } catch (err) {
        console.error('Błąd zapisu recenzji:', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się zapisać recenzji.' });
    }
});

router.delete('/:perfumeId/reviews/me', async (req, res) => {
    const perfumeId = parsePerfumeId(req.params.perfumeId);
    if (perfumeId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator perfum.' });
    }

    try {
        await getPool().query(
            'DELETE FROM perfume_reviews WHERE user_id = $1 AND perfume_id = $2',
            [req.user.userId, perfumeId]
        );
        return res.status(204).end();
    } catch (err) {
        console.error('Błąd usuwania recenzji:', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się usunąć recenzji.' });
    }
});

module.exports = router;