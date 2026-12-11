-- 18_post_images_access.sql
-- Zamkniecie dostepu przez Data API Supabase dla post_images, tak jak w 10_feed.sql i 16_reviews.sql.
ALTER TABLE post_images ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE post_images FROM anon, authenticated;