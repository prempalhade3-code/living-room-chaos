date; ps aux --sort=-%cpu | head -6 | awk '{print $3,$4,$10,$11}' | sed 's#/opt/ue/Engine/Binaries/Linux/##' | cut -c1-60
free -m | head -2 | cut -c1-60
nvidia-smi --query-gpu=memory.used,utilization.gpu --format=csv,noheader
du -sh /home/ue/.config/Epic/UnrealEngine/Common/DerivedDataCache
grep -v Hotfix /home/ue/run.log | tail -n 4 | cut -c1-200
grep -iE "ray ?tracing|shaders left|compiling" /home/ue/run.log | tail -n 6 | cut -c1-220
