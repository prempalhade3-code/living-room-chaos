try:
    s=unreal.get_default_object(unreal.EditorPerformanceSettings); s.set_editor_property('throttle_cpu_when_not_foreground',False)
except Exception as e: say('throttle setting',e)
LVL.editor_set_viewport_realtime(False)
for x in('viewmode unlit','r.Lumen.DiffuseIndirect.Allow 0','r.Lumen.Reflections.Allow 0'): con(x)
con('t.MaxFPS 0'); con('t.IdleWhenNotForeground 0')
# Job: path-traced capture through a render target. ptshot(name, camera, w, h, samples)
RL_=unreal.RenderingLibrary
CAPA=spawn(unreal.SceneCapture2D); CAP=CAPA.capture_component2d
CAP.set_editor_property('capture_every_frame',True); CAP.set_editor_property('capture_on_movement',False); CAP.set_editor_property('always_persist_rendering_state',True)
CAP.set_editor_property('capture_source',unreal.SceneCaptureSource.SCS_FINAL_COLOR_LDR)
def flags(pt):
    f=[]
    for n,v in(('PathTracing',pt),('AntiAliasing',True),('TemporalAA',True),('Lighting',True),('GlobalIllumination',True)):
        s=unreal.EngineShowFlagsSetting(); s.set_editor_property('show_flag_name',n); s.set_editor_property('enabled',v); f.append(s)
    CAP.set_editor_property('show_flag_settings',f)
def capsettings():
    CAP.set_editor_property('post_process_settings',PP.get_editor_property('settings')); CAP.set_editor_property('post_process_blend_weight',1.)
def capshot(name,cam,w,h,frames,pt=True):
    st={'n':0}
    def f(dt):
        st['n']+=1
        if st['n']==2: unreal.AutomationLibrary.finish_loading_before_screenshot(); say('shaders finished',name)
        if st['n']==1:
            look(*cam); CAPA.set_actor_location(CAM.get_actor_location(),False,False); CAPA.set_actor_rotation(CAM.get_actor_rotation(),False); CAP.set_editor_property('fov_angle',float(cam[3]))
            st['rt']=RL_.create_render_target2d(UES.get_editor_world(),w,h,unreal.TextureRenderTargetFormat.RTF_RGBA8_SRGB); CAP.set_editor_property('texture_target',st['rt']); capsettings(); flags(pt); return False
        if st['n']<frames: return False
        RL_.export_render_target(UES.get_editor_world(),st['rt'],OUT,name+'.png'); CAP.set_editor_property('texture_target',None); say('SHOT',name,'frames',st['n']); return True
    TICKS.append(f)

con('r.PathTracing.SamplesPerPixel 4096'); con('r.PathTracing.MaxBounces 12')
post(auto_exposure_bias=2.6)
capshot('pt_photo',PHOTO,900,1163,150,True)
