#!/usr/bin/env bash
set -euo pipefail

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

if [ -z "${NOTION_TOKEN:-}" ] || [ -z "${NOTION_PAGE_ID:-}" ]; then
  echo "NOTION_TOKEN or NOTION_PAGE_ID is missing"
  exit 1
fi

response=$(curl -sS -X GET "https://api.notion.com/v1/pages/${NOTION_PAGE_ID}" \
  -H "Authorization: Bearer ${NOTION_TOKEN}" \
  -H "Notion-Version: 2022-06-28" \
  -H "Content-Type: application/json")

if echo "$response" | rg -q '"object":"page"'; then
  echo "Notion connection OK"
  echo "$response" | rg -o '"id":"[^"]+"|"url":"[^"]+"' || true
else
  echo "Notion connection FAILED"
  echo "$response"
  exit 1
fi
