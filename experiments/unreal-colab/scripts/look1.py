# Job: colours and light tuned against the photograph. Safe to run again.
def tint(mats,**kw):
    for (m,_),mi in MI.items():
        if m in mats:
            for n,v in kw.items(): MEL.set_material_instance_vector_parameter_value(mi,n,lc(v))
tint([69],Col=(1.85,1.68,1.72)); tint([38,39,41,42],Col=(.84,.79,.69)); tint([43,44,80],Col=(.87,.84,.77)); tint([73],Col=(.84,.79,.69)); tint([74],Col=(.85,.81,.74))
tint([0],Col=(.86,.85,.80)); tint([1],Col=(.88,.87,.84)); tint([3],Col=(1.14,1.15,1.17)); tint([8],Col=(1.12,1.13,1.14))
tint([70],Col=(.86,.82,.74),Through=(.50,.465,.395)); tint([20],Col=(.74,.65,.48)); tint([63],Col=(1.35,1.3,1.35)); tint(range(45,50),Col=(1.3,1.25,1.25)); tint(range(75,84),Col=(1.2,1.2,1.2)); tint([71,72],Col=(1.2,1.2,1.2)); tint([61],Col=(1.15,1.15,1.15))
SL.set_intensity(6.5); SL.set_editor_property('temperature',6000.); SK.set_intensity(2.6)
post(auto_exposure_bias=2.55,film_toe=.42,film_slope=.80,film_shoulder=.30,color_saturation=unreal.Vector4(.90,.90,.90,1.),bloom_intensity=.1)
def ptset(spp): con(f'r.PathTracing.SamplesPerPixel {spp}'); con('r.PathTracing.Denoiser 1'); con('r.PathTracing.MaxPathIntensity 40'); con('r.PathTracing.ProgressDisplay 0')
ptset(160)
capshot('look1',PHOTO,900,1163,164,True)
