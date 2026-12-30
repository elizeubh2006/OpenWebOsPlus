#!/bin/sh
# Disable Open WebOS Plus Home button watcher (run as root via hbchannel exec).

WATCH="/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/home-watcher.sh"
ACTIVITIES="/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/activities.sh"
PIDF="/tmp/open-webos-plus-watcher.pid"
OLD_PIDF="/tmp/openwebosplus-home-watcher.pid"
INITD="/var/lib/webosbrew/init.d/40-open-webos-plus-watcher"
OLD_INITD="/var/lib/webosbrew/init.d/40-openwebosplus-home"

# The watcher and everything it started (its Home key readers too).
sh "$WATCH" --stop 2>/dev/null || true
for pf in "$PIDF" "$OLD_PIDF"; do
  if [ -f "$pf" ]; then
    old=$(cat "$pf" 2>/dev/null)
    if [ -n "$old" ]; then
      kill "$old" 2>/dev/null || true
    fi
  fi
done
killall home-watcher.sh 2>/dev/null || true
# Whole command line only: a bare `pkill -f home-watcher.sh` also matched this
# script (disable-home-watcher.sh), so it died before removing the boot hook.
pkill -f "^sh $WATCH\$" 2>/dev/null || true
pkill -f "^/bin/sh $WATCH\$" 2>/dev/null || true
rm -f "$PIDF" "$OLD_PIDF" "$INITD" "$OLD_INITD"
sh "$ACTIVITIES" disarm home 2>/dev/null || true
echo disabled
exit 0
