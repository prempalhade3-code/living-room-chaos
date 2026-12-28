LVL.editor_set_viewport_realtime(True); con('r.PathTracing.ProgressDisplay 1')
CAP.set_editor_property('capture_every_frame',False)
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
    TICKS.append(f)
say('ray switch',CAP.get_editor_property('use_ray_tracing_if_enabled'))
capshot('pt3',PHOTO,900,1163,64,True)
