from IPython.display import Image as I_,display,clear_output
from PIL import Image as P_
def view(*names,h=900):
    for n in names:
        i=P_.open('/home/ue/out/%s.png'%n).convert('RGB'); print(n,i.size,i.resize((1,1),P_.BOX).getpixel((0,0)))
        i.thumbnail((1250,h)); i.save('/content/_%s.jpg'%n,quality=92); display(I_('/content/_%s.jpg'%n))
open('/content/j05.py','w').write("# Job: colours and light tuned against the photograph. Safe to run again.\ndef tint(mats,**kw):\n    for (m,_),mi in MI.items():\n        if m in mats:\n            for n,v in kw.items(): MEL.set_material_instance_vector_parameter_value(mi,n,lc(v))\ntint([69],Col=(1.85,1.68,1.72)); tint([38,39,41,42],Col=(.84,.79,.69)); tint([43,44,80],Col=(.87,.84,.77)); tint([73],Col=(.84,.79,.69)); tint([74],Col=(.85,.81,.74))\ntint([0],Col=(.86,.85,.80)); tint([1],Col=(.88,.87,.84)); tint([3],Col=(1.14,1.15,1.17)); tint([8],Col=(1.12,1.13,1.14))\ntint([70],Col=(.86,.82,.74),Through=(.50,.465,.395)); tint([20],Col=(.74,.65,.48)); tint([63],Col=(1.35,1.3,1.35)); tint(range(45,50),Col=(1.3,1.25,1.25)); tint(range(75,84),Col=(1.2,1.2,1.2)); tint([71,72],Col=(1.2,1.2,1.2)); tint([61],Col=(1.15,1.15,1.15))\nSL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SK.set_intensity(2.6)\npost(auto_exposure_bias=2.55,film_toe=.42,film_slope=.80,film_shoulder=.30,color_saturation=unreal.Vector4(.90,.90,.90,1.),bloom_intensity=.1)\ndef ptset(spp): con(f'r.PathTracing.SamplesPerPixel {spp}'); con('r.PathTracing.Denoiser 1'); con('r.PathTracing.MaxPathIntensity 40'); con('r.PathTracing.ProgressDisplay 0')\nptset(160)\ncapshot('look1',PHOTO,900,1163,164,True)\n")
run('j05.py')
view('look1')
