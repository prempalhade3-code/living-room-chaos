date +%T; tail -n 3 /home/ue/jobs/log.txt; ls /home/ue/out
ps aux --sort=-%cpu | awk 'NR>1&&NR<6{n=split($11,a,"/");print $2,$3,$4,$8,$10,a[n]}'; nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader
P=$(pgrep -u ue -f "UnrealEditor.*uproject" | tail -1); for t in /proc/$P/task/*; do echo $(cat $t/comm) $(awk '{print $3,$14}' $t/stat); done | sort -k3 -n -r | head -6
grep -vE "EGL|gl_|viz_|UObjectHash" /home/ue/run.log | tail -n 14 | cut -c12-260
