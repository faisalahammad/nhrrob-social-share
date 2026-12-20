#!/usr/bin/env bash
# Turns a new, throwaway WordPress into the sample site for the screenshots.
# Usage: docs/wporg/sample/setup.sh <wordpress folder> <plugin zip, or nhrrob-social-share for the WordPress.org release>
# The site answers as http://harbour-kitchen.example in capture.mjs only.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cd "$1"

wp plugin install "$2" --activate --force
wp option update blogname 'Harbour Kitchen'
wp option update home 'http://harbour-kitchen.example'
wp option update siteurl 'http://harbour-kitchen.example'
wp rewrite structure '/%postname%/'
wp eval-file "$here/content.php"
