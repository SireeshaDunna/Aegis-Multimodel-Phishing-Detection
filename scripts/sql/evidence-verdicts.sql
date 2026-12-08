-- Run before deploying v2. Existing scores with primary evidence retain their recorded policy.
ALTER TYPE label ADD VALUE IF NOT EXISTS 'insufficient_evidence';
-- Commit the enum change before using its new value (run this script with psql autocommit).
BEGIN;
ALTER TABLE reports ALTER COLUMN score DROP NOT NULL;
UPDATE reports r
SET score = NULL, label = 'insufficient_evidence', weights_version = 'v2',
    explanation = 'No primary analysis stream produced a usable score.'
WHERE r.weights_version = 'v1' AND NOT EXISTS (
  SELECT 1 FROM signals s WHERE s.analysis_id = r.analysis_id
    AND s.stream IN ('linguistic', 'infrastructure', 'visual')
    AND s.score IS NOT NULL AND COALESCE(s.unavailable, '') = ''
);
COMMIT;
