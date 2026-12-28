Q=[]
def drain(dt):
    if Q:
        if Q[0](dt): Q.pop(0)
        return False
    return True
def queue(f):
    if not Q: TICKS.append(drain)
    Q.append(f)
def then(g):
    def f(dt): g(); return True
    queue(f)
def capshot(name,cam,w,h,frames,pt=True,rot=None):
    st={'n':0}
    def f(dt):
        st['n']+=1
        if st['n']==1:
            look(*cam); CAPA.set_actor_location(CAM.get_actor_location(),False,False); CAPA.set_actor_rotation(rot or CAM.get_actor_rotation(),False); CAP.set_editor_property('fov_angle',float(cam[3]))
            st['rt']=RL_.create_render_target2d(UES.get_editor_world(),w,h,unreal.TextureRenderTargetFormat.RTF_RGBA8_SRGB); CAP.set_editor_property('texture_target',st['rt']); capsettings(); flags(pt); st['t']=time.time(); return False
        if st['n']==2: unreal.AutomationLibrary.finish_loading_before_screenshot()
        if st['n']<frames: CAP.capture_scene(); return False
        RL_.export_render_target(UES.get_editor_world(),st['rt'],OUT,name+'.png'); CAP.set_editor_property('texture_target',None); say('SHOT',name,'frames',st['n'],'seconds',round(time.time()-st['t'])); return True
    f.label=name; queue(f)

def mood(n):
    if n=='day':
        SL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SL.set_editor_property('light_source_angle',.7); SK.set_intensity(2.6); post(auto_exposure_bias=2.55); [lamps(g,0) for g in LAMPS]
    else:
        SL.set_intensity(.22); SL.set_editor_property('temperature',9500.); SL.set_editor_property('light_source_angle',60.); SK.set_intensity(2.6); post(auto_exposure_bias=2.75); [lamps(g,1) for g in LAMPS]
tint([69],Col=(2.0,1.76,1.70)); tint(range(45,50),Col=(1.12,1.08,1.08))
post(bloom_intensity=0.,lens_flare_intensity=0.,vignette_intensity=0.)
ptset(48)
DOWN,UP=unreal.Rotator(roll=0,pitch=-90,yaw=90),unreal.Rotator(roll=0,pitch=90,yaw=90)
capshot('eyeA',((3.6,1.6,8.8),38,-6,80),1280,800,52,True)
capshot('eyeB',((-2.6,1.6,7.9),-40,-6,80),1280,800,52,True)
capshot('down',((.3,1.6,8.6),0,0,90),640,640,52,True,DOWN)
then(lambda: mood('lamps'))
capshot('duskA',((3.6,1.6,8.8),38,-6,80),1280,800,52,True)
capshot('duskP',PHOTO,620,800,52,True)
then(lambda: mood('day'))
