bash /content/sj.sh shot1.py
for i in $(seq 200); do [ -f /home/ue/out/eye.png ] && break; sleep 3; done; sleep 3; tail -n 4 /home/ue/jobs/log.txt; ls -la /home/ue/out
cd /home/ue/out; for f in *.png; do python3 -c "
import sys;from PIL import Image
i=Image.open('$f').convert('RGB');print('$f',i.size,[sum(x)/len(x) for x in zip(*list(i.resize((40,40)).getdata()))]);i.thumbnail((1100,1100));i.save('/content/'+'$f'[:-4]+'.jpg',quality=88)"; done
