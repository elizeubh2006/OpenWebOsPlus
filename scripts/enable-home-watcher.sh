#!/bin/sh
# Enable Open WebOS Plus Home button watcher (run as root via hbchannel exec).
# Packaged next to home-watcher.sh in the app directory.
# Hardened for webOS 4.x (setsid may be missing; boot must wait for LS2).

WATCH="/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/home-watcher.sh"
ACTIVITIES="/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/activities.sh"
PIDF="/tmp/open-webos-plus-watcher.pid"
LOG="/tmp/open-webos-plus-watcher.log"
INITD="/var/lib/webosbrew/init.d/40-open-webos-plus-watcher"
# Alternate hook and watcher paths.
OLD_INITD="/var/lib/webosbrew/init.d/40-openwebosplus-home"
OLD_PIDF="/tmp/openwebosplus-home-watcher.pid"
OLD_LOG="/tmp/openwebosplus-home-watcher.log"

if [ ! -f "$WATCH" ]; then
  echo missing_watcher
  exit 1
fi

chmod 755 "$WATCH"
mkdir -p /var/lib/webosbrew/init.d
rm -f "$OLD_INITD"

# Boot hook — detach with setsid when available, else nohup, else plain &.
# Wait for applicationManager so we do not exit/fail on cold boot (webOS 4).
cat >"$INITD" <<EOF
#!/bin/sh
LOG="$LOG"
WATCH="$WATCH"
i=0
while [ "\$i" -lt 60 ]; do
  if luna-send -n 1 -f 'luna://com.webos.applicationManager/getForegroundAppInfo' '{"subscribe":true}' >/dev/null 2>&1 \\
     || luna-send -i -n 1 -f 'luna://com.webos.applicationManager/getForegroundAppInfo' '{"subscribe":true}' >/dev/null 2>&1; then
    break
  fi
  i=\$((i + 1))
  sleep 2
done
if command -v setsid >/dev/null 2>&1; then
  setsid nohup "\$WATCH" >>"\$LOG" 2>&1 </dev/null &
elif command -v nohup >/dev/null 2>&1; then
  nohup "\$WATCH" >>"\$LOG" 2>&1 </dev/null &
else
  "\$WATCH" >>"\$LOG" 2>&1 </dev/null &
fi
exit 0
EOF
chmod 755 "$INITD"

# webOS's own scheduler opens Open WebOS Plus when LG's Home comes up, with
# nothing of ours running and even where init.d doesn't run (activities.sh).
# The watcher below still covers what it can't: other Home app ids, and TVs
# where Home is an overlay (webOS 5).
sh "$ACTIVITIES" arm home 2>/dev/null || true

# The watcher and everything it started (its Home key readers too).
sh "$WATCH" --stop 2>/dev/null || true
# Stop prior instances (new + legacy pidfiles).
for pf in "$PIDF" "$OLD_PIDF"; do
  if [ -f "$pf" ]; then
    old=$(cat "$pf" 2>/dev/null)
    if [ -n "$old" ]; then
      kill "$old" 2>/dev/null || true
    fi
  fi
done
killall home-watcher.sh 2>/dev/null || true
# Also stop a watcher run as `sh .../home-watcher.sh` (killall only sees the
# script name). Match its whole command line: a bare
# `pkill -f home-watcher.sh` also matched this script (enable-home-watcher.sh)
# and the shell that ran it, so it killed itself before starting the watcher.
pkill -f "^sh $WATCH\$" 2>/dev/null || true
pkill -f "^/bin/sh $WATCH\$" 2>/dev/null || true
rm -f "$PIDF" "$OLD_PIDF"
sleep 1

start_watcher() {
  if command -v setsid >/dev/null 2>&1; then
    setsid nohup "$WATCH" >>"$LOG" 2>&1 </dev/null &
  elif command -v nohup >/dev/null 2>&1; then
    nohup "$WATCH" >>"$LOG" 2>&1 </dev/null &
  else
    "$WATCH" >>"$LOG" 2>&1 </dev/null &
  fi
}

start_watcher
sleep 1

i=0
while [ "$i" -lt 8 ]; do
  if [ -f "$PIDF" ]; then
    pid=$(cat "$PIDF" 2>/dev/null)
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      echo enabled pid=$pid
      exit 0
    fi
  fi
  if [ "$i" -eq 3 ]; then
    start_watcher
  fi
  i=$((i + 1))
  sleep 1
done

echo start_failed
echo ---log---
tail -20 "$LOG" 2>/dev/null || true
tail -20 "$OLD_LOG" 2>/dev/null || true
exit 1
