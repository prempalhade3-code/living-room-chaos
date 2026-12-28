for i in $(seq 100); do grep -q "OK.*assets.py" /home/ue/jobs/log.txt && break; sleep 3; done; tail -n 5 /home/ue/jobs/log.txt | cut -c1-500; bash /content/sj.sh mats.py
