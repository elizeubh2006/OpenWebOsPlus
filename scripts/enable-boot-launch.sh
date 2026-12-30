#!/bin/sh
# Enable Open WebOS Plus boot-on-start via Homebrew init.d (run as root via hbchannel exec).

LAUNCH="/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/boot-launch.sh"
ACTIVITIES="/media/developer/apps/usr/palm/applications/io.github.elizeubh2006.openwebosplus/activities.sh"
LOG="/tmp/open-webos-plus-boot.log"
INITD="/var/lib/webosbrew/init.d/50-open-webos-plus-boot"
# Alternate boot hook path.
OLD_INITD="/var/lib/webosbrew/init.d/50-openwebosplus-boot"

if [ ! -f "$LAUNCH" ]; then
  echo missing_boot_script
  exit 1
fi

chmod 755 "$LAUNCH"
mkdir -p /var/lib/webosbrew/init.d
rm -f "$OLD_INITD"

cat >"$INITD" <<EOF
#!/bin/sh
LOG="$LOG"
LAUNCH="$LAUNCH"
if command -v setsid >/dev/null 2>&1; then
  setsid nohup "\$LAUNCH" >>"\$LOG" 2>&1 </dev/null &
elif command -v nohup >/dev/null 2>&1; then
  nohup "\$LAUNCH" >>"\$LOG" 2>&1 </dev/null &
else
  "\$LAUNCH" >>"\$LOG" 2>&1 </dev/null &
fi
exit 0
EOF
chmod 755 "$INITD"

# webOS's own scheduler also opens Open WebOS Plus at boot, even on TVs where
# init.d doesn't run (activities.sh). Whichever comes first wins; the other
# finds Open WebOS Plus already in front.
sh "$ACTIVITIES" arm boot 2>/dev/null || true

# Start the wake watcher now so Quick Start+ wakes are handled before the next
# reboot. boot-launch.sh exits at once if an instance is already running.
if command -v setsid >/dev/null 2>&1; then
  setsid nohup "$LAUNCH" --wake-only >>"$LOG" 2>&1 </dev/null &
elif command -v nohup >/dev/null 2>&1; then
  nohup "$LAUNCH" --wake-only >>"$LOG" 2>&1 </dev/null &
else
  "$LAUNCH" --wake-only >>"$LOG" 2>&1 </dev/null &
fi

echo enabled boot=$INITD
exit 0
