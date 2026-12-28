from IPython.display import Image as I_,display,clear_output
from PIL import Image as P_
def view(*names,cols=2,w=630):
    ims=[P_.open('/home/ue/out/%s.png'%n).convert('RGB') for n in names]
    if not ims: return
    ims=[i.resize((w,round(i.height*w/i.width)),P_.LANCZOS) for i in ims]; rows=[ims[k:k+cols] for k in range(0,len(ims),cols)]
    H=[max(i.height for i in r) for r in rows]; o=P_.new('RGB',(w*min(cols,len(ims)),sum(H)),(40,40,40)); y=0
    for r,h in zip(rows,H):
        for k,i in enumerate(r): o.paste(i,(k*w,y))
        y+=h
    clear_output(); print(names,o.size); o.save('/content/_view.jpg',quality=92); display(I_('/content/_view.jpg'))
