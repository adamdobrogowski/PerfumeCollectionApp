-- 16_reviews.sql
-- Recenzje perfum: publiczne wpisy powiazane z karta perfum (jedna recenzja na pare uzytkownik-perfumy).
-- Wymaga plikow 04_users.sql i 01_schema.sql (tabele users i perfumes).
BEGIN;

SET LOCAL search_path = public;

CREATE TABLE perfume_reviews (
    review_id  integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- Usuniecie konta lub perfum usuwa tez recenzje (kaskada); decyzja dla kont do potwierdzenia przy ustaleniach o usuwaniu konta.
    user_id    uuid         NOT NULL REFERENCES users (user_id)       ON DELETE CASCADE,
    perfume_id integer      NOT NULL REFERENCES perfumes (perfume_id) ON DELETE CASCADE,
    -- Ogolna ocena w gwiazdkach (obowiazkowa), niezalezna od oceny 1-3 w Lubianych.
    rating     smallint     NOT NULL,
    longevity  smallint     NULL,
    projection smallint     NULL,
    body       text         NOT NULL,
    created_at timestamptz  NOT NULL DEFAULT now(),
    -- Ustawiane przez aplikacje przy kazdym UPDATE (bez triggera).
    updated_at timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT perfume_reviews_user_perfume_key UNIQUE (user_id, perfume_id),
    CONSTRAINT perfume_reviews_rating_chk       CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT perfume_reviews_longevity_chk    CHECK (longevity IS NULL OR longevity BETWEEN 1 AND 5),
    CONSTRAINT perfume_reviews_projection_chk   CHECK (projection IS NULL OR projection BETWEEN 1 AND 5),
    CONSTRAINT perfume_reviews_body_chk         CHECK (btrim(body) <> '' AND char_length(body) <= 2000)
);

-- Lista recenzji na karcie perfum (najnowsze albo najstarsze); review_id rozstrzyga remisy.
CREATE INDEX perfume_reviews_perfume_idx ON perfume_reviews (perfume_id, created_at DESC, review_id DESC);

-- Recenzje jednego autora (przyszla os czasu na profilu).
CREATE INDEX perfume_reviews_user_idx ON perfume_reviews (user_id, created_at DESC, review_id DESC);

-- Jak przy pozostalych tabelach uzytkownika: zamykamy dostep przez Data API Supabase.
ALTER TABLE perfume_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE perfume_reviews FROM anon, authenticated;

COMMIT;