# sj.sh name.py : hand one job to Unreal and wait for its answer
J=/home/ue/jobs; n=$(date +%s)_$1; b=$(wc -c < $J/log.txt)
cp /content/$1 $J/$n.tmp; chown ue $J/$n.tmp; mv $J/$n.tmp $J/$n
for i in $(seq 1 ${2:-280}); do sleep 3; tail -c +$((b+1)) $J/log.txt | grep -qE "^(OK|ERROR) $n" && break; pgrep -u ue UnrealEditor >/dev/null || { echo STOPPED; tail -n 25 /home/ue/run.log | cut -c1-220; break; }; done
tail -c +$((b+1)) $J/log.txt; grep -E "Error" /home/ue/run.log | grep -vE "LogZen|Hotfix" | tail -n 8 | cut -c30-330
