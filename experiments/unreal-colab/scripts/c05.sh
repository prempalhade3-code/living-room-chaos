cd /home/ue; du -sm .config/Epic/UnrealEngine/Common/* RoomTest/* 2>/dev/null | sort -n | tail -6
find / -xdev -type f -mmin -2 -size +20k -not -path '/proc/*' 2>/dev/null | head -5 | cut -c1-120
pgrep -fa zen | cut -c1-90 | head -2
grep -n "NumUnusedShader\|PercentageUnused\|WorkerProcessPriority\|JobCache" /opt/ue/Engine/Config/BaseEngine.ini | cut -c1-110
grep -iE "LogShaderCompilers|DerivedDataCache|LogZen" run.log | cut -c30-150 | tail -n 9
find RoomTest/Intermediate/Shaders -type f | wc -l
