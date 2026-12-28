date +%T; tail -n 3 /home/ue/jobs/log.txt; ls -la /home/ue/out
ps aux --sort=-%cpu | awk 'NR>1&&NR<5{n=split($11,a,"/");print $2,$3,$4,$8,$10,a[n]}'; nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader
grep "^\[2026" /home/ue/run.log | grep -v UObjectHash | tail -n 4 | cut -c12-330
