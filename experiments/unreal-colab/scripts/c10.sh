date +%T; ps aux --sort=-%cpu | awk 'NR>1&&NR<8{n=split($11,a,"/");print $2,$3,$8,$10,a[n]}'
top -b -n1 -d1 | sed -n 1,14p | cut -c1-90
find /home/ue/Room/Intermediate/Shaders -type f -printf '%TT %s %p\n' | sort | tail -5 | cut -c1-130
W=$(pgrep ShaderCompile | head -1); ls -la /proc/$W/fd 2>/dev/null | wc -l; cat /proc/$W/status 2>/dev/null | grep -E "State|Threads"
tail -n 3 /home/ue/run.log | cut -c1-200; du -sm /home/ue/.config/Epic/UnrealEngine/Common/Zen
