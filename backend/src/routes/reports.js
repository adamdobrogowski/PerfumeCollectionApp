const express = require('express');
const { getPool } = require('../db');
const { requireAuth } = require('../auth/middleware');
const { reportLimiter } = require('../auth/rate-limit');
const { validateReportCreate } = require('../reports/report-input');

const router = express.Router();

const UNIQUE_VIOLATION_CODE = '23505';
const FOREIGN_KEY_VIOLATION_CODE = '23503';

const TARGET_COLUMNS = { review: 'review_id', post: 'post_id', comment: 'comment_id' };
const NOT_FOUND_MESSAGES = {
    review: 'Nie znaleziono recenzji.',
    post: 'Nie znaleziono posta.',
    comment: 'Nie znaleziono komentarza.',
};

router.use(requireAuth);

async function findTargetAuthorId(db, targetType, targetId, viewerId) {
    let result;
    if (targetType === 'review') {
        result = await db.query(
            'SELECT user_id AS author_id FROM perfume_reviews WHERE review_id = $1',
            [targetId]
        );
    } else if (targetType === 'post') {
        result = await db.query(
            `SELECT author_id
             FROM posts
             WHERE post_id = $1 AND can_view_posts_of($2::uuid, author_id)`,
            [targetId, viewerId]
        );
    } else {
        result = await db.query(
            `SELECT c.author_id
             FROM post_comments c
             JOIN posts p ON p.post_id = c.post_id
             WHERE c.comment_id = $1 AND can_view_posts_of($2::uuid, p.author_id)`,
            [targetId, viewerId]
        );
    }
    return result.rows[0]?.author_id ?? null;
}

router.post('/', reportLimiter, async (req, res) => {
    const { errors, value } = validateReportCreate(req.body);
    if (errors) {
        return res.status(400).json({
            status: 'error',
            message: 'Dane zgłoszenia są nieprawidłowe.',
            fields: errors,
        });
    }

    const { targetType, targetId, reason, details } = value;

    try {
        const pool = getPool();
        const authorId = await findTargetAuthorId(pool, targetType, targetId, req.user.userId);
        if (authorId === null) {
            return res.status(404).json({ status: 'error', message: NOT_FOUND_MESSAGES[targetType] });
        }
        if (authorId === req.user.userId) {
            return res.status(403).json({ status: 'error', message: 'Nie możesz zgłosić własnej treści.' });
        }

        const column = TARGET_COLUMNS[targetType];
        const result = await pool.query(
            `INSERT INTO content_reports (reporter_id, ${column}, reason, details)
             VALUES ($1, $2, $3, $4)
             RETURNING report_id, created_at`,
            [req.user.userId, targetId, reason, details]
        );
        const row = result.rows[0];

        return res.status(201).json({
            id: row.report_id,
            targetType,
            targetId,
            reason,
            createdAt: row.created_at,
        });
    } catch (err) {
        if (err.code === UNIQUE_VIOLATION_CODE) {
            return res.status(409).json({ status: 'error', message: 'Ta treść została już przez Ciebie zgłoszona.' });
        }
        if (err.code === FOREIGN_KEY_VIOLATION_CODE) {
            return res.status(404).json({ status: 'error', message: NOT_FOUND_MESSAGES[targetType] });
        }
        console.error('Błąd zapisu zgłoszenia:', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się zapisać zgłoszenia.' });
    }
});

module.exports = router;