D=$(find /home/ue/.config/Epic -maxdepth 4 -type d | head -20); du -sm $D | sort -n | tail -6
pkill -u ue; sleep 3; ls /content | head -40 | tr '\n' ' '
