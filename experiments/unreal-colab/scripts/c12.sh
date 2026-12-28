F=$(ls -t /home/ue/Room/Intermediate/Shaders/tmp/*/0/WorkerInputOnly.in 2>/dev/null | head -1); cp $F /tmp/in.bin; ls -la /tmp/in.bin | cut -c20-60
strings -n 8 /tmp/in.bin | grep -oE "F[A-Z][A-Za-z]*VertexFactory|T?[A-Z][A-Za-z]*(PS|VS|CS|CHS|RGS)[A-Za-z]*" | sort | uniq -c | sort -rn | head -14
strings -el -n 8 /tmp/in.bin | grep -oE "F[A-Z][A-Za-z]*VertexFactory|T?[A-Z][A-Za-z]*(PS|VS|CS|CHS|RGS)[A-Za-z]*" | sort | uniq -c | sort -rn | head -14
for i in 1 2 3 4 5 6 7 8; do find /home/ue/Room/Intermediate/Shaders/tmp -name 'WorkerIn*' -printf '%TT '; sleep 3; done
ls /home/ue/Room/Intermediate/Shaders /home/ue/Room/Saved/ | head -20 | tr '\n' ' '
