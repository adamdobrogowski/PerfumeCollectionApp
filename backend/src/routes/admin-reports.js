const express = require('express');
const { getPool } = require('../db');
const { requireAdmin } = require('../auth/middleware');
const { parsePositiveId } = require('../feed/validation');
const { parseReportListParams } = require('../admin/admin-input');

const router = express.Router();

router.use(requireAdmin);

const REPORT_SELECT = `SELECT cr.report_id, cr.reason, cr.details, cr.created_at,
                              cr.reporter_id, rep.display_name AS reporter_display_name,
                              cr.review_id, cr.post_id, cr.comment_id,
                              COALESCE(r.body, p.body, c.body) AS target_body,
                              COALESCE(r.user_id, p.author_id, c.author_id) AS author_id,
                              aup.display_name AS author_display_name,
                              (au.blocked_at IS NOT NULL) AS author_is_blocked,
                              r.rating, pf.perfume_id, pf.name AS perfume_name, b.name AS brand_name,
                              p.kind AS post_kind,
                              c.post_id AS comment_post_id
                       FROM content_reports cr
                       LEFT JOIN user_profiles rep ON rep.user_id = cr.reporter_id
                       LEFT JOIN perfume_reviews r ON r.review_id = cr.review_id
                       LEFT JOIN posts p ON p.post_id = cr.post_id
                       LEFT JOIN post_comments c ON c.comment_id = cr.comment_id
                       LEFT JOIN users au ON au.user_id = COALESCE(r.user_id, p.author_id, c.author_id)
                       LEFT JOIN user_profiles aup ON aup.user_id = au.user_id
                       LEFT JOIN perfumes pf ON pf.perfume_id = r.perfume_id
                       LEFT JOIN brands b ON b.brand_id = pf.brand_id`;

function toTarget(row) {
    const author = {
        id: row.author_id,
        displayName: row.author_display_name,
        isBlocked: row.author_is_blocked,
    };

    if (row.review_id !== null) {
        return {
            type: 'review',
            id: row.review_id,
            body: row.target_body,
            author,
            rating: row.rating,
            perfume: { id: row.perfume_id, name: row.perfume_name, brand: row.brand_name },
        };
    }
    if (row.post_id !== null) {
        return { type: 'post', id: row.post_id, postId: row.post_id, body: row.target_body, author, kind: row.post_kind };
    }
    return { type: 'comment', id: row.comment_id, postId: row.comment_post_id, body: row.target_body, author };
}

function toAdminReport(row) {
    return {
        id: row.report_id,
        reason: row.reason,
        details: row.details,
        createdAt: row.created_at,
        reporter: { id: row.reporter_id, displayName: row.reporter_display_name },
        target: toTarget(row),
    };
}

router.get('/', async (req, res) => {
    const { params, error } = parseReportListParams(req.query);
    if (error) {
        return res.status(400).json({ status: 'error', message: error });
    }

    try {
        const pool = getPool();
        const [items, count] = await Promise.all([
            pool.query(
                `${REPORT_SELECT}
                 WHERE cr.status = 'open'
                 ORDER BY cr.report_id DESC
                 LIMIT $1 OFFSET $2`,
                [params.limit, params.offset]
            ),
            pool.query("SELECT COUNT(*) AS total FROM content_reports WHERE status = 'open'"),
        ]);

        return res.json({
            items: items.rows.map(toAdminReport),
            total: Number(count.rows[0].total),
            limit: params.limit,
            offset: params.offset,
        });
    } catch (err) {
        console.error('Błąd pobierania listy zgłoszeń (admin):', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się pobrać listy zgłoszeń.' });
    }
});

router.post('/:reportId/dismiss', async (req, res) => {
    const reportId = parsePositiveId(req.params.reportId);
    if (reportId === null) {
        return res.status(400).json({ status: 'error', message: 'Nieprawidłowy identyfikator zgłoszenia.' });
    }

    try {
        const pool = getPool();
        const result = await pool.query(
            `UPDATE content_reports
             SET status = 'dismissed', resolved_at = now(), resolved_by = $2
             WHERE report_id = $1 AND status = 'open'
             RETURNING report_id`,
            [reportId, req.user.userId]
        );

        if (result.rows.length === 0) {
            const existing = await pool.query('SELECT 1 FROM content_reports WHERE report_id = $1', [reportId]);
            if (existing.rows.length === 0) {
                return res.status(404).json({ status: 'error', message: 'Nie znaleziono zgłoszenia.' });
            }
        }

        return res.json({ id: reportId, status: 'dismissed' });
    } catch (err) {
        console.error('Błąd odrzucania zgłoszenia (admin):', err.message);
        return res.status(500).json({ status: 'error', message: 'Nie udało się odrzucić zgłoszenia.' });
    }
});

module.exports = router;