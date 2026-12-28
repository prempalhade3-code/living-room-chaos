from IPython.display import Image as I_,display,clear_output
from PIL import Image as P_
def view(*names,h=900):
    for n in names:
        i=P_.open('/home/ue/out/%s.png'%n).convert('RGB'); print(n,i.size,i.resize((1,1),P_.BOX).getpixel((0,0)))
        i.thumbnail((1250,h)); i.save('/content/_%s.jpg'%n,quality=92); display(I_('/content/_%s.jpg'%n))
open('/content/j04.py','w').write("LVL.editor_set_viewport_realtime(True); con('r.PathTracing.ProgressDisplay 1')\nCAP.set_editor_property('capture_every_frame',False)\ndef capshot(name,cam,w,h,frames,pt=True,rot=None):\n    st={'n':0}\n    def f(dt):\n        st['n']+=1\n        if st['n']==1:\n            look(*cam); CAPA.set_actor_location(CAM.get_actor_location(),False,False); CAPA.set_actor_rotation(rot or CAM.get_actor_rotation(),False); CAP.set_editor_property('fov_angle',float(cam[3]))\n            st['rt']=RL_.create_render_target2d(UES.get_editor_world(),w,h,unreal.TextureRenderTargetFormat.RTF_RGBA8_SRGB); CAP.set_editor_property('texture_target',st['rt']); capsettings(); flags(pt); st['t']=time.time(); return False\n        if st['n']==2: unreal.AutomationLibrary.finish_loading_before_screenshot()\n        if st['n']<frames: CAP.capture_scene(); return False\n        RL_.export_render_target(UES.get_editor_world(),st['rt'],OUT,name+'.png'); CAP.set_editor_property('texture_target',None); say('SHOT',name,'frames',st['n'],'seconds',round(time.time()-st['t'])); return True\n    TICKS.append(f)\nsay('ray switch',CAP.get_editor_property('use_ray_tracing_if_enabled'))\ncapshot('pt3',PHOTO,900,1163,64,True)\n")
run('j04.py')
view('pt3')
