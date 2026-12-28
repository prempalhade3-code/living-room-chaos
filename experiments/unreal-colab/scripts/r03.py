from IPython.display import Image as I_,display,clear_output
from PIL import Image as P_
def view(*names,h=900):
    for n in names:
        i=P_.open('/home/ue/out/%s.png'%n).convert('RGB'); print(n,i.size,i.resize((1,1),P_.BOX).getpixel((0,0)))
        i.thumbnail((1250,h)); i.save('/content/_%s.jpg'%n,quality=92); display(I_('/content/_%s.jpg'%n))
open('/content/j03.py','w').write("try: CAP.set_editor_property('use_ray_tracing_if_enabled',True); say('capture ray tracing on')\nexcept Exception as e: say('no such switch',e,[x for x in dir(CAP) if 'ray' in x.lower() or 'trac' in x.lower()])\ncon('r.RayTracing.SceneCaptures 1'); con('r.PathTracing.ProgressDisplay 0')\ncapshot('pt2',PHOTO,900,1163,150,True)\n")
run('j03.py')
view('pt2')
