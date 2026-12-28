L=/home/ue/run.log
grep -vE "hotfix|Hotfix" $L | tail -n 2 | cut -c30-180
date +%T; ls -la --time-sync $L 2>/dev/null; stat -c '%y' $L | cut -c12-19
D=/home/ue/.config/Epic/UnrealEngine/Common/DerivedDataCache
du -sm $D | cut -f1; find $D -type f | wc -l; find $D -type f -mmin -1 | wc -l
free -m | awk 'NR==2{print "ram",$3,"of",$2}'
nvidia-smi --query-gpu=memory.used --format=csv,noheader
pgrep -fc ShaderCompileWorker; grep -c "" $L
ps aux --sort=-%cpu | awk 'NR>1&&NR<7{n=split($11,a,"/");print $3,$10,a[n]}'
