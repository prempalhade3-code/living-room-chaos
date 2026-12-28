# Job: import geometry and textures, build the materials.
import json, os, time
R='/home/ue/room'; S=json.load(open(R+'/scene.json')); T0=time.time()
AT=unreal.AssetToolsHelpers.get_asset_tools(); MEL=unreal.MaterialEditingLibrary; EAL=unreal.EditorAssetLibrary
def imp(files,dst):
    ts=[]
    for f in files:
        t=unreal.AssetImportTask(); t.filename=f; t.destination_path=dst; t.automated=True; t.replace_existing=True; t.save=False; ts.append(t)
    AT.import_asset_tasks(ts)
tex=sorted(f for f in os.listdir(R) if f[-4:] in('.png','.jpg')); HAVE=EAL.does_directory_exist('/Game/Room') and len(EAL.list_assets('/Game/Room',True,False))>200
if not HAVE: imp([f'{R}/{f}' for f in tex],'/Game/Tex')
TX={}
for f in tex:
    n=f[:-4]; t=unreal.load_asset(f'/Game/Tex/{n}'); TX[n]=t
    if not t: say('missing texture',n); continue
    lin=n.startswith('tex_'); t.set_editor_property('srgb',not lin)
    if lin: t.set_editor_property('compression_settings',unreal.TextureCompressionSettings.TC_DEFAULT)
say('textures',len(TX),round(time.time()-T0))
if not HAVE: imp([R+'/room.glb'],'/Game/Room')
MS={}
for p in EAL.list_assets('/Game/Room',True,False):
    a=unreal.load_asset(p)
    if isinstance(a,unreal.StaticMesh): MS[a.get_name()]=a
say('meshes',len(MS),list(MS)[:3],round(time.time()-T0))
if MS:
    k=sorted(MS)[0]; b=MS[k].get_bounding_box(); say('bounds',k,b.min,b.max,[m for m in S['meshes'] if m['id']==k])

if not HAVE: say('saved',EAL.save_directory('/Game',False,True),round(time.time()-T0))
