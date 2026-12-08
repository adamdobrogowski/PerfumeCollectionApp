const express = require('express');
const { getPool } = require('../db');
const { requireAdmin } = require('../auth/middleware');
const { parsePositiveId } = require('../feed/validation');
const { escapeLikePattern, parseReviewListParams } = require('../admin/admin-input');
const router = express.Router();

router.use(requireAdmin);

const REVIEW_SELECT = `SELECT r.review_id, r.rating, r.body, r.created_at, r.updated_at,
                              p.perfume_id, p.name AS perfume_name, b.name AS brand_name,
                              r.user_id AS author_id, up.display_name AS author_display_name,
                              (u.blocked_at IS NOT NULL) AS author_is_blocked
                       FROM perfume_reviews r
                       JOIN perfumes p ON p.perfume_id = r.perfume_id
                       JOIN brands b ON b.brand_id = p.brand_id
                       JOIN users u ON u.user_id = r.user_id
                       LEFT JOIN user_profiles up ON up.user_id = r.user_id`;

const REVIEW_COUNT = `SELECT COUNT(*) AS total
                      FROM perfume_reviews r
                      LEFT JOIN user_profiles up ON up.user_id = r.user_id`;

function toAdminReview(row) {
    return {
        id: row.review_id,
        rating: row.rating,
        body: row.body,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        perfume: {
            id: row.perfume_id,
            name: row.perfume_name,
            brand: row.brand_name,
        },
        author: {
            id: row.author_id,
            displayName: row.author_display_name,
            isBlocked: row.author_is_blocked,
        },
    };
}

router.get('/', async (req, res) => {
    const { params, error } = parseReviewListParams(req.query);
    if (error) {
        return res.status(400).json({ status: 'error', message: error });
    }

    try {
        const pool = getPool();
        const values = [];
        let where = '';
        if (params.q.length > 0) {
            values.push(`%${escapeLikePattern(params.q)}%`);
            where = `WHERE up.display_name ILIKE $1 ESCAPE '\\'`;
        }
        const limitParam = `$${values.length + 1}`;
        const offsetParam = `$${values.length + 2}`;

        const [items, count] = await Promise.all([
            pool.query(
                `${REVIEW_SELECT}
                 ${where}
                 ORDER BY r.created_at DESC, r.review_id DESC
                 LIMIT ${limitParam} OFFSET ${offsetParam}`,
                [...values, params.limit, params.offset]
            ),
            pool.query(`${REVIEW_COUNT} ${where}`, values),
        ]);

        return res.json({
            items: items.rows.map(toAdminReview),
            total: Number(count.rows[0].total),
            limit: params.limit,
            offset: params.offset,
        });
    } catch (err) {
        console.error('Błąd pobierania listy recenzji (admin):', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się pobrać listy recenzji.' });
    }
});

router.delete('/:reviewId', async (req, res) => {
    const reviewId = parsePositiveId(req.params.reviewId);
    if (reviewId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator recenzji.' });
    }

    try {
        const result = await getPool().query(
            'DELETE FROM perfume_reviews WHERE review_id = $1 RETURNING review_id',
            [reviewId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Nie znaleziono recenzji.' });
        }
        return res.status(204).end();
    } catch (err) {
        console.error('Błąd usuwania recenzji (admin):', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się usunąć recenzji.' });
    }
});

module.exports = router;