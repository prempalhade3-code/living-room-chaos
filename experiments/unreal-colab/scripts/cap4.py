try: CAP.set_editor_property('use_ray_tracing_if_enabled',True); say('capture ray tracing on')
except Exception as e: say('no such switch',e,[x for x in dir(CAP) if 'ray' in x.lower() or 'trac' in x.lower()])
con('r.RayTracing.SceneCaptures 1'); con('r.PathTracing.ProgressDisplay 0')
capshot('pt2',PHOTO,900,1163,150,True)
