date; ps aux --sort=-%cpu | head -7 | awk '{print $1,$3,$4,$10,$11}' | cut -c1-70
free -m | head -2 | cut -c1-60; df -h / | tail -1
nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader
wc /home/ue/run.log; tail -n 6 /home/ue/run.log | cut -c1-240
