# Job: put the room together with sun, sky, lamps and the photo camera.
import math
ACT=unreal.get_editor_subsystem(unreal.EditorActorSubsystem); LVL=unreal.get_editor_subsystem(unreal.LevelEditorSubsystem); UES=unreal.get_editor_subsystem(unreal.UnrealEditorSubsystem)
say('empty level',LVL.new_level('/Game/Living%d'%int(time.time())),[a.get_class().get_name() for a in ACT.get_all_level_actors()][:12]); V,ROT=unreal.Vector,unreal.Rotator; MOV=unreal.ComponentMobility.MOVABLE
U3=lambda p: V(p[0]*100,p[2]*100,p[1]*100)
AC={}
for q in S['meshes']:
    s=MS.get(q['id'])
    if not s: say('no mesh',q['id'],q['name']); continue
    a=ACT.spawn_actor_from_class(unreal.StaticMeshActor,V(0,0,0)); c=a.static_mesh_component; c.set_mobility(MOV); c.set_static_mesh(s); c.set_material(0,q['mi']); a.set_actor_label(q['id']+' '+q['name']); AC[q['id']]=a
    if S['mats'][q['mat']]['glass']: c.set_editor_property('cast_shadow',False)
def spawn(cls,p=(0,0,0),r=None):
    a=ACT.spawn_actor_from_class(cls,U3(p))
    if r: a.set_actor_rotation(r,False)
    return a
sd=(-.30,1.0,-1.45) # sun travel direction in Unreal axes
SUN=spawn(unreal.DirectionalLight,(0,20,0)); SUN.set_actor_rotation(unreal.MathLibrary.make_rot_from_x(V(*sd)),False); SL=SUN.light_component; SL.set_mobility(MOV); SL.set_intensity(9.); SL.set_editor_property('light_source_angle',.7); SL.set_editor_property('atmosphere_sun_light',True)
SL.set_editor_property('use_temperature',True); SL.set_editor_property('temperature',5600.)
spawn(unreal.SkyAtmosphere); SKY=spawn(unreal.SkyLight,(0,12,0)); SK=SKY.light_component; SK.set_mobility(MOV); SK.set_editor_property('real_time_capture',True); SK.set_intensity(1.4)
LAMPS={'lamp':[],'chandelier':[],'sconces':[]}
def point(g,p,lm,k,r=3.,src=2.):
    a=spawn(unreal.PointLight,p); c=a.point_light_component; c.set_mobility(MOV); c.set_editor_property('intensity_units',unreal.LightUnits.LUMENS); c.set_intensity(lm); c.set_editor_property('use_temperature',True); c.set_editor_property('temperature',k); c.set_editor_property('source_radius',src); c.set_editor_property('attenuation_radius',1600.); c.set_visibility(False); LAMPS[g].append(c)
point('lamp',(2.35,1.14,1.9),700,2700)
for p in((-1.22,1.72,.62),(1.24,1.72,.62),(-4.2,1.72,3.95),(4.64,1.72,4.02)): point('sconces',p,280,2700)
for y,d in((5.69,1.2),(4.75,2.15),(4.46,1.22),(4.15,2.15)):
    for i in range(6): a=i*math.pi/3; point('chandelier',(.28+math.cos(a)*(d/2-.05),y-.05,4.2+math.sin(a)*(d/2-.05)),180,3000,src=3.)
GLOW={'lamp':[(56,(1.,.62,.34),3.),(57,(1.,.7,.42),14.),(54,(.5,.2,.04),.12)],'chandelier':[(21,(1.,.80,.58),7.),(14,(1.,.8,.58),5.)],'sconces':[(19,(1.,.74,.46),2.)]}
def lamps(g,on):
    for c in LAMPS[g]: c.set_visibility(on)
    for m,col,k in GLOW[g]:
        for key,mi in MI.items():
            if key[0]==m: MEL.set_material_instance_vector_parameter_value(mi,'Glow',lc([x*k*on for x in col]))
PP=spawn(unreal.PostProcessVolume); PP.set_editor_property('unbound',True)
def post(**kw):
    s=PP.get_editor_property('settings')
    for k,v in kw.items(): s.set_editor_property('override_'+k,True); s.set_editor_property(k,v)
    PP.set_editor_property('settings',s)
post(auto_exposure_method=unreal.AutoExposureMethod.AEM_MANUAL,auto_exposure_apply_physical_camera_exposure=False,auto_exposure_bias=1.6,vignette_intensity=0.,bloom_intensity=.15,motion_blur_amount=0.,lumen_scene_lighting_quality=2.,lumen_final_gather_quality=4.,lumen_reflection_quality=2.,lumen_scene_detail=2.,lumen_scene_view_distance=6000.,lumen_max_trace_distance=6000.)
CAM=spawn(unreal.CameraActor); CC=CAM.camera_component; CC.set_editor_property('constrain_aspect_ratio',False)
def look(p,yaw,pitch,hf):  # yaw/pitch as in the room's own axes, degrees
    y,t=math.radians(yaw),math.radians(pitch); f=V(-math.sin(y)*math.cos(t),-math.cos(y)*math.cos(t),math.sin(t))
    CAM.set_actor_location(U3(p),False,False); CAM.set_actor_rotation(unreal.MathLibrary.make_rot_from_x(f),False); CC.set_field_of_view(hf); UES.set_level_viewport_camera_info(CAM.get_actor_location(),CAM.get_actor_rotation())
PHOTO=((4.26,5.75,12.02),25.84,-23.25,38.87)
con=lambda c: unreal.SystemLibrary.execute_console_command(UES.get_editor_world(),c)
OUT='/home/ue/out'; os.makedirs(OUT,exist_ok=True)
def shoot(name,cam,w,h,settle=120):
    st={'n':0,'t':None}
    def f(dt):
        st['n']+=1
        if st['n']==1: look(*cam); return False
        if st['n']<settle: return False
        if st['t'] is None: st['t']=unreal.AutomationLibrary.take_high_res_screenshot(w,h,f'{OUT}/{name}.png',CAM); return False
        if st['t'].is_task_done(): say('SHOT',name); return True
        return False
    TICKS.append(f)
LVL.save_current_level(); unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True,True)
say('scene ready',len(AC),round(time.time()-T0))
