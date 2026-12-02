#!/usr/bin/env bash
# Prints a short fingerprint of what the blog shows from WordPress: every
# published post (id, slug, last edit, categories, cover image) and every
# category name. When anything changes in WordPress, the fingerprint changes.
# Used by .github/workflows/deploy.yml (saved as wp-version.txt on the site)
# and by .github/workflows/watch-wordpress.yml (compares it with the live site).
set -euo pipefail
shopt -s inherit_errexit

api="${WORDPRESS_API_URL:?WORDPRESS_API_URL is not set}"

# Same rule as wpUrl() in src/lib/blog.ts: with ?rest_route= the query joins with "&".
wp_url() {
  local route="${1%%\?*}" query=""
  [[ "$1" == *\?* ]] && query="${1#*\?}"
  if [[ "$api" == *rest_route=* ]]; then
    echo "${api}${route}${query:+&${query}}"
  else
    echo "${api}${route}${query:+?${query}}"
  fi
}

auth=()
[[ -n "${WORDPRESS_AUTH:-}" ]] && auth=(-u "$WORDPRESS_AUTH")

fetch_all() {
  local path="$1" page=1 out="[]" chunk
  while :; do
    chunk=$(curl -fsSL --max-time 20 "${auth[@]}" "$(wp_url "${path}&per_page=100&page=${page}")")
    out=$(jq -s 'add' <(echo "$out") <(echo "$chunk"))
    [[ $(jq 'length' <<<"$chunk") -lt 100 ]] && break
    page=$((page + 1))
    [[ $page -gt 50 ]] && { echo "Too many pages from WordPress" >&2; exit 1; }
  done
  echo "$out"
}

posts=$(fetch_all "/wp/v2/posts?status=publish&_fields=id,slug,modified_gmt,categories,featured_media")
cats=$(fetch_all "/wp/v2/categories?_fields=id,slug,name")

jq -cSs '{posts: (.[0] | sort_by(.id)), cats: (.[1] | sort_by(.id))}' <(echo "$posts") <(echo "$cats") \
  | sha256sum | cut -c1-16
