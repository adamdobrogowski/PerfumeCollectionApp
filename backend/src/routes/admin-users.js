const express = require('express');
const { getPool } = require('../db');
const { requireAdmin } = require('../auth/middleware');
const { parseUuid } = require('../profiles/validation');
const { escapeLikePattern, parseUserListParams } = require('../admin/admin-input');
const router = express.Router();

router.use(requireAdmin);

const USER_SELECT = `SELECT u.user_id, up.display_name, u.role, u.blocked_at, u.created_at,
                            (SELECT COUNT(*) FROM posts WHERE author_id = u.user_id) AS posts_count,
                            (SELECT COUNT(*) FROM post_comments WHERE author_id = u.user_id) AS comments_count,
                            (SELECT COUNT(*) FROM perfume_reviews WHERE user_id = u.user_id) AS reviews_count
                     FROM users u
                     LEFT JOIN user_profiles up ON up.user_id = u.user_id`;

const USER_COUNT = `SELECT COUNT(*) AS total
                    FROM users u
                    LEFT JOIN user_profiles up ON up.user_id = u.user_id`;

function toAdminUser(row, viewerId) {
    return {
        id: row.user_id,
        displayName: row.display_name,
        role: row.role,
        isBlocked: row.blocked_at !== null,
        blockedAt: row.blocked_at,
        createdAt: row.created_at,
        isSelf: row.user_id === viewerId,
        postsCount: Number(row.posts_count),
        commentsCount: Number(row.comments_count),
        reviewsCount: Number(row.reviews_count),
    };
}

function toBlockState(row) {
    return {
        id: row.user_id,
        isBlocked: row.blocked_at !== null,
        blockedAt: row.blocked_at,
    };
}

function buildUserFilter({ q, status }) {
    const conditions = [];
    const values = [];
    if (q.length > 0) {
        values.push(`%${escapeLikePattern(q)}%`);
        conditions.push(`up.display_name ILIKE $${values.length} ESCAPE '\\'`);
    }
    if (status === 'active') {
        conditions.push('u.blocked_at IS NULL');
    }
    if (status === 'blocked') {
        conditions.push('u.blocked_at IS NOT NULL');
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { where, values };
}

router.get('/', async (req, res) => {
    const { params, error } = parseUserListParams(req.query);
    if (error) {
        return res.status(400).json({ status: 'error', message: error });
    }

    try {
        const pool = getPool();
        const filter = buildUserFilter(params);
        const limitParam = `$${filter.values.length + 1}`;
        const offsetParam = `$${filter.values.length + 2}`;

        const [items, count] = await Promise.all([
            pool.query(
                `${USER_SELECT}
                 ${filter.where}
                 ORDER BY u.created_at DESC, u.user_id DESC
                 LIMIT ${limitParam} OFFSET ${offsetParam}`,
                [...filter.values, params.limit, params.offset]
            ),
            pool.query(`${USER_COUNT} ${filter.where}`, filter.values),
        ]);

        return res.json({
            items: items.rows.map((row) => toAdminUser(row, req.user.userId)),
            total: Number(count.rows[0].total),
            limit: params.limit,
            offset: params.offset,
        });
    } catch (err) {
        console.error('Błąd pobierania listy użytkowników (admin):', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się pobrać listy użytkowników.' });
    }
});

router.put('/:userId/block', async (req, res) => {
    const userId = parseUuid(req.params.userId);
    if (userId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator użytkownika.' });
    }
    if (userId === req.user.userId) {
        return res.status(403).json({ status: 'error', message: 'Nie możesz zablokować własnego konta.' });
    }

    try {
        const pool = getPool();
        const updated = await pool.query(
            `UPDATE users
             SET blocked_at = COALESCE(blocked_at, now()), updated_at = now()
             WHERE user_id = $1 AND role <> 'admin'
             RETURNING user_id, blocked_at`,
            [userId]
        );
        if (updated.rows.length > 0) {
            return res.json(toBlockState(updated.rows[0]));
        }

        const exists = await pool.query('SELECT 1 FROM users WHERE user_id = $1', [userId]);
        if (exists.rows.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Nie znaleziono użytkownika.' });
        }
        return res.status(403).json({ status: 'error', message: 'Nie można zablokować konta administratora.' });
    } catch (err) {
        console.error('Błąd blokowania użytkownika:', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się zablokować użytkownika.' });
    }
});

router.delete('/:userId/block', async (req, res) => {
    const userId = parseUuid(req.params.userId);
    if (userId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator użytkownika.' });
    }

    try {
        const updated = await getPool().query(
            `UPDATE users
             SET blocked_at = NULL, updated_at = now()
             WHERE user_id = $1
             RETURNING user_id, blocked_at`,
            [userId]
        );
        if (updated.rows.length === 0) {
            return res.status(404).json({ status: 'error', message: 'Nie znaleziono użytkownika.' });
        }
        return res.json(toBlockState(updated.rows[0]));
    } catch (err) {
        console.error('Błąd odblokowywania użytkownika:', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się odblokować użytkownika.' });
    }
});

module.exports = router;