date +%T; grep -E "local workers|Ray tracing|Error:|Fatal" /home/ue/run.log | cut -c1-170 | tail -6
ps aux --sort=-%cpu | awk 'NR>1&&NR<5{n=split($11,a,"/");print $3,$10,a[n]}'
for F in $(ls -t /home/ue/Room/Intermediate/Shaders/tmp/*/*/WorkerInputOnly.in 2>/dev/null | head -2); do cp $F /tmp/in.bin; strings -n 8 /tmp/in.bin | grep -oE "/Engine/[A-Za-z/]+\.us[fh]" | grep usf | sort | uniq -c | sort -rn | head -4; done
grep Missing /home/ue/run.log | tail -2 | cut -c1-130
