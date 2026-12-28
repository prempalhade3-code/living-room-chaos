python3 -c "
from PIL import Image
i=Image.open('/content/pano/day/frontR_nz.jpg');j=Image.open('/content/pano/day/photo_nz.jpg');k=Image.open('/content/pano/day/frontR_nx.jpg')
i.save('/content/_b1.jpg')
o=Image.new('RGB',(1000,1500)); o.paste(i.crop((0,500,1000,1000)),(0,0)); o.paste(j.crop((200,780,1200,1280)),(0,500)); o.paste(k.crop((200,500,1200,1000)),(0,1000)); o.save('/content/_b2.jpg',quality=95)"; ls /content/pano/day | wc -l
