cd /opt/ue/Engine
strings -el Binaries/Linux/libUnrealEditor-Engine.so | grep -iE "ShaderCompilingThreads|MaxShaderWorker|ShaderWorker|noshaderworker|UseVirtualCores|NumShader.*Workers" | sort -u | head -20
strings -e L Binaries/Linux/libUnrealEditor-Engine.so 2>/dev/null | grep -iE "ShaderCompilingThreads|ShaderWorker" | sort -u | head
grep -niE "ShaderCompilingThreads|ShaderWorker|bAllowCompilingThroughWorkers|bAllowAsynch|MaxShaderJob" Config/BaseEngine.ini Config/Linux/*.ini | head
grep -iE "worker" /home/ue/run.log | head -5 | cut -c1-200
