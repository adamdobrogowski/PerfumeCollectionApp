CREATE TABLE IF NOT EXISTS post_images (
    image_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    post_id     INTEGER NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    position    SMALLINT NOT NULL CHECK (position BETWEEN 1 AND 4),
    storage_key TEXT NOT NULL UNIQUE,
    mime_type   TEXT NOT NULL CHECK (mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
    byte_size   INTEGER NOT NULL CHECK (byte_size > 0 AND byte_size <= 5242880),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (post_id, position)
);

CREATE INDEX IF NOT EXISTS idx_post_images_post_id
    ON post_images (post_id, position);