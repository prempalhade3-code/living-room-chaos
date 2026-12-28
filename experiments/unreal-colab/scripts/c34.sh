mkdir -p /content/pano; cat > /content/conv.py <<'P'
import glob,os,time
from PIL import Image
while 1:
    for f in sorted(glob.glob('/home/ue/out/pano/*.png')):
        s,i,k=os.path.basename(f)[:-4].split('_'); o=f'/content/pano/{s}/{i}_{k}.jpg'
        if os.path.exists(o) or time.time()-os.path.getmtime(f)<4: continue
        os.makedirs(os.path.dirname(o),exist_ok=True); Image.open(f).convert('RGB').save(o+'.tmp','JPEG',quality=90,subsampling=0,optimize=True); os.rename(o+'.tmp',o)
    time.sleep(20)
P
nohup nice -n 10 python3 /content/conv.py > /content/conv.log 2>&1 &
sleep 12; du -sh /content/pano; ls -la /content/pano/day; cp /content/pano/day/photo_nz.jpg /content/_a1.jpg; python3 -c "
from PIL import Image
o=Image.new('RGB',(1536,1024))
for n,(k,x,y) in enumerate((('nx',0,0),('nz',512,0),('px',1024,0),('pz',0,512),('ny',512,512))): o.paste(Image.open('/content/pano/day/photo_%s.jpg'%k).resize((512,512)),(x,y))
o.save('/content/_a2.jpg')"
