#!/bin/sh
# Wrangler's --file reports import metadata, so use --command for result rows.
set -eu
cd "$(dirname "$0")"
exec npx --yes wrangler@4.174.0 d1 execute rally852-clicks --remote --command "$(cat report.sql)"
