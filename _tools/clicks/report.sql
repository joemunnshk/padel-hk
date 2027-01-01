-- Run from _tools/clicks with wrangler d1 execute rally852-clicks --remote --file report.sql
SELECT destination, item, SUM(total) AS clicks
FROM clicks WHERE day >= date('now', '+8 hours', '-29 days')
GROUP BY destination, item ORDER BY clicks DESC;
