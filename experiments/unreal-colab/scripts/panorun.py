mood_=mood
def mood(n):
    mood_(n)
    if n!='day': SL.set_intensity(4.5); post(auto_exposure_bias=-3.25)
STATES=['day','lamps']
# Job: all six directions from every spot. Pictures already made are skipped, so it can be started again.
PS=[('photo', (4.26, 5.75, 12.02)), ('frontR', (3.3, 1.62, 8.5)), ('front', (0.95, 1.62, 8.35)), ('frontL', (-2.7, 1.62, 8.3)), ('table', (1.62, 1.62, 6.35)), ('entry', (0.4, 1.62, 10.6)), ('seatB', (0.1, 1.17, 2.1)), ('left', (-3.45, 1.62, 5.0)), ('right', (4.05, 1.62, 4.6)), ('gallery', (0.3, 5.75, 12.45)), ('seatL', (-1.85, 1.17, 4.35)), ('seatR', (2.45, 1.17, 4.5)), ('seatC', (-0.55, 1.15, 6.92)), ('leftB', (-3.35, 1.62, 1.75)), ('rightB', (3.75, 1.62, 1.55))]
os.makedirs(OUT+'/pano',exist_ok=True)
RR=lambda p,y: unreal.Rotator(roll=0,pitch=p,yaw=y)
FACE=[('nz',RR(0,-90)),('px',RR(0,0)),('nx',RR(0,180)),('pz',RR(0,90)),('ny',RR(-90,90)),('py',RR(90,90))]
SPP=72
then(lambda: ptset(SPP))
for st_ in STATES:
    then(lambda n=st_: mood(n))
    for id_,p_ in PS:
        for f_,r_ in FACE:
            nm=f'pano/{st_}_{id_}_{f_}'
            if os.path.exists(f'{OUT}/{nm}.png'): continue
            w_=640 if f_[1]=='y' else 1280
            capshot(nm,(p_,0,0,90),w_,w_,SPP+4,True,r_)
