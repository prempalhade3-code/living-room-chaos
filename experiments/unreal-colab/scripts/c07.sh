cd /opt/ue/Engine/Shaders/Private
grep -rnE "WSDemote\(FWSVector3|float3 WSDemote|GetWorldPosition\(FMaterialPixelParameters" --include=*.ush . | head -6 | cut -c1-140
grep -n "PathTracing.SamplesPerPixel\|PathTracing.MaxBounces\|PathTracing.Denoiser" -r . | head -3 | cut -c1-120
strings /opt/ue/Engine/Binaries/Linux/libUnrealEditor-Renderer.so | grep -E "^r\.PathTracing\.(Samples|Max|Denois|Enable|Progress|Compaction|Experimental)" | head -14
ls /opt/ue/Engine/Plugins/Experimental/PythonScriptPlugin >/dev/null && ls /opt/ue/Engine/Plugins/MovieScene | tr '\n' ' '
ls /opt/ue/Engine/Plugins/Interchange /opt/ue/Engine/Plugins/*/ | grep -iE "denois|oidn|glTF|interch" | tr '\n' ' '
ps aux --sort=-%cpu | awk 'NR>1&&NR<5{n=split($11,a,"/");print $3,$10,a[n]}'
