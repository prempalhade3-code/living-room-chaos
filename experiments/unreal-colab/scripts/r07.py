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
open('/content/j07.py','w').write("def mood(n,ev=None):\n    if n=='day':\n        SL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SL.set_editor_property('light_source_angle',.7); SK.set_intensity(2.6); post(auto_exposure_bias=2.55); [lamps(g,0) for g in LAMPS]\n    else:\n        SL.set_intensity(.55); SL.set_editor_property('temperature',9500.); SL.set_editor_property('light_source_angle',60.); SK.set_intensity(3.2); post(auto_exposure_bias=ev); [lamps(g,1) for g in LAMPS]\nptset(48)\nthen(lambda: mood('lamps',-.6)); capshot('dusk1',((3.6,1.6,8.8),38,-6,80),640,400,52,True)\nthen(lambda: mood('lamps',-1.8)); capshot('dusk2',((3.6,1.6,8.8),38,-6,80),640,400,52,True)\nthen(lambda: mood('day'))\n")
run('j07.py')
view('eyeA','eyeB','dusk1','dusk2','down')
