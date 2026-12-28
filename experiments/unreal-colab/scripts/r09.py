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
view('back','side')
open('/content/j09.py','w').write("mood_=mood\ndef mood(n):\n    mood_(n)\n    if n!='day': SL.set_intensity(4.5); post(auto_exposure_bias=-3.25)\nSTATES=['day','lamps']\n# Job: all six directions from every spot. Pictures already made are skipped, so it can be started again.\nPS=[('photo', (4.26, 5.75, 12.02)), ('frontR', (3.3, 1.62, 8.5)), ('front', (0.95, 1.62, 8.35)), ('frontL', (-2.7, 1.62, 8.3)), ('table', (1.62, 1.62, 6.35)), ('entry', (0.4, 1.62, 10.6)), ('seatB', (0.1, 1.17, 2.1)), ('left', (-3.45, 1.62, 5.0)), ('right', (4.05, 1.62, 4.6)), ('gallery', (0.3, 5.75, 12.45)), ('seatL', (-1.85, 1.17, 4.35)), ('seatR', (2.45, 1.17, 4.5)), ('seatC', (-0.55, 1.15, 6.92)), ('leftB', (-3.35, 1.62, 1.75)), ('rightB', (3.75, 1.62, 1.55))]\nos.makedirs(OUT+'/pano',exist_ok=True)\nRR=lambda p,y: unreal.Rotator(roll=0,pitch=p,yaw=y)\nFACE=[('nz',RR(0,-90)),('px',RR(0,0)),('nx',RR(0,180)),('pz',RR(0,90)),('ny',RR(-90,90)),('py',RR(90,90))]\nSPP=72\nthen(lambda: ptset(SPP))\nfor st_ in STATES:\n    then(lambda n=st_: mood(n))\n    for id_,p_ in PS:\n        for f_,r_ in FACE:\n            nm=f'pano/{st_}_{id_}_{f_}'\n            if os.path.exists(f'{OUT}/{nm}.png'): continue\n            w_=640 if f_[1]=='y' else 1280\n            capshot(nm,(p_,0,0,90),w_,w_,SPP+4,True,r_)\n")
run('j09.py',limit=400)
