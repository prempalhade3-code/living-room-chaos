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
open('/content/j08.py','w').write("def mood(n):\n    if n=='day':\n        SL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SL.set_editor_property('light_source_angle',.7); SK.set_intensity(2.6); post(auto_exposure_bias=2.55,white_temp=6500.); [lamps(g,0) for g in LAMPS]\n    else:\n        SL.set_intensity(2.2); SL.set_editor_property('temperature',12000.); SL.set_editor_property('light_source_angle',60.); SK.set_intensity(3.); post(auto_exposure_bias=-2.9,white_temp=4600.); [lamps(g,1) for g in LAMPS]\nptset(48)\ncapshot('back',((.6,1.6,4.2),180,2,95),640,400,52,True)\ncapshot('side',((-3.3,1.6,8.4),-110,2,95),640,400,52,True)\ncapshot('up',((.3,1.6,7.0),0,0,90),400,400,52,True,UP)\nthen(lambda: mood('lamps')); capshot('dusk3',((3.6,1.6,8.8),38,-6,80),640,400,52,True)\ncapshot('dusk4',PHOTO,400,517,52,True)\nthen(lambda: mood('day'))\n")
run('j08.py')
view('back','side','dusk3','dusk4','up')
