-- 19_content_reports.sql
-- Zgloszenia tresci: recenzje, posty i komentarze zglaszane przez uzytkownikow do rozpatrzenia przez administratora.
-- Wymaga plikow 04_users.sql, 10_feed.sql i 16_reviews.sql (tabele users, posts, post_comments, perfume_reviews).
BEGIN;

SET LOCAL search_path = public;

-- Powod zgloszenia wybierany z listy; szczegoly zglaszajacy moze dopisac w polu details.
CREATE TYPE report_reason_t AS ENUM ('spam', 'offensive', 'privacy', 'misleading', 'other');

-- Zgloszenie jest otwarte do czasu odrzucenia przez administratora. Usuniecie tresci kasuje jej zgloszenia (kaskada).
CREATE TYPE report_status_t AS ENUM ('open', 'dismissed');

CREATE TABLE content_reports (
    report_id   integer          GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- Usuniecie konta zglaszajacego usuwa tez jego zgloszenia.
    reporter_id uuid             NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    -- Zgloszona tresc: dokladnie jedna z trzech kolumn jest wypelniona (patrz content_reports_target_chk).
    review_id   integer          NULL REFERENCES perfume_reviews (review_id) ON DELETE CASCADE,
    post_id     integer          NULL REFERENCES posts (post_id)             ON DELETE CASCADE,
    comment_id  integer          NULL REFERENCES post_comments (comment_id)  ON DELETE CASCADE,
    reason      report_reason_t  NOT NULL,
    details     text             NULL,
    status      report_status_t  NOT NULL DEFAULT 'open',
    created_at  timestamptz      NOT NULL DEFAULT now(),
    -- Ustawiane przez aplikacje przy odrzuceniu zgloszenia; resolved_by znika razem z kontem administratora.
    resolved_at timestamptz      NULL,
    resolved_by uuid             NULL REFERENCES users (user_id) ON DELETE SET NULL,
    CONSTRAINT content_reports_target_chk  CHECK (num_nonnulls(review_id, post_id, comment_id) = 1),
    CONSTRAINT content_reports_details_chk CHECK (details IS NULL OR (btrim(details) <> '' AND char_length(details) <= 300)),
    CONSTRAINT content_reports_resolved_chk CHECK ((status = 'open' AND resolved_at IS NULL) OR (status = 'dismissed' AND resolved_at IS NOT NULL)),
    -- Jeden uzytkownik zglasza dana tresc raz (NULL w pozostalych kolumnach nie koliduje, bo NULL nie jest rowny NULL).
    CONSTRAINT content_reports_reporter_review_key  UNIQUE (reporter_id, review_id),
    CONSTRAINT content_reports_reporter_post_key    UNIQUE (reporter_id, post_id),
    CONSTRAINT content_reports_reporter_comment_key UNIQUE (reporter_id, comment_id)
);

-- Lista otwartych zgloszen w panelu administratora (najnowsze na gorze).
CREATE INDEX content_reports_open_idx ON content_reports (report_id DESC) WHERE status = 'open';

-- Usuniecie recenzji, posta lub komentarza szuka jego zgloszen po kluczu obcym.
CREATE INDEX content_reports_review_idx  ON content_reports (review_id)  WHERE review_id  IS NOT NULL;
CREATE INDEX content_reports_post_idx    ON content_reports (post_id)    WHERE post_id    IS NOT NULL;
CREATE INDEX content_reports_comment_idx ON content_reports (comment_id) WHERE comment_id IS NOT NULL;

-- Jak przy pozostalych tabelach uzytkownika: zamykamy dostep przez Data API Supabase.
ALTER TABLE content_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE content_reports FROM anon, authenticated;

COMMIT;