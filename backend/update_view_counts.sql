-- Update view counts to reflect actual unique user views
UPDATE community_posts 
SET view_count = (
  SELECT COUNT(DISTINCT user_id) 
  FROM community_post_views 
  WHERE post_id = community_posts.id
);

-- Show the updated view counts
SELECT 
  cp.id,
  cp.title,
  cp.view_count,
  COUNT(DISTINCT cpv.user_id) as actual_unique_views
FROM community_posts cp
LEFT JOIN community_post_views cpv ON cp.id = cpv.post_id
GROUP BY cp.id, cp.title, cp.view_count
ORDER BY cp.id; 