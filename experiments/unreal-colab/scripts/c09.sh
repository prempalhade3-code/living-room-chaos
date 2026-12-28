cd /opt/ue/Engine/Shaders/Private
grep -rnE "WSDemote|WSHackToFloat" --include=*.ush . | grep -iE "define|float3 WS|inline|^./(LargeWorld|WorldSpace|DoubleFloat)[^:]*:[0-9]+:(float|F|#)" | head -8 | cut -c1-150
grep -rlE "WSDemote" --include=*.ush . | head -8
grep -rhoE 'r\.PathTracing\.[A-Za-z.]+' /opt/ue/Engine/Config /opt/ue/Engine/Shaders/Private/PathTracing | sort | uniq | head -20 | tr '\n' ' '
strings -n 12 /opt/ue/Engine/Binaries/Linux/libUnrealEditor-Renderer.so | grep -c PathTracing
grep -E "Missing cached|Error|Fatal" /home/ue/run.log | tail -4 | cut -c30-170
