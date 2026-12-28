grep -nE "PathTrac|RayTracing|Ray tracing|SceneCapture|Warning.*[Rr]ay" /home/ue/run.log | cut -c1-230 | tail -n 14
grep -n "^\[2026" /home/ue/run.log | tail -n 6 | cut -c14-230
grep -rn "bUseRayTracingIfEnabled" /opt/ue/Engine/Source/Runtime --include=*.h --include=*.cpp 2>/dev/null | cut -c1-230 | head
