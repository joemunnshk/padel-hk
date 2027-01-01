SELECT destination, item, SUM(total) AS clicks
FROM clicks WHERE day >= date('now', '+8 hours', '-29 days')
GROUP BY destination, item ORDER BY clicks DESC;
