# Job: reuse the materials that are already saved, instead of building them again.
lc=lambda v,a=1.: unreal.LinearColor(float(v[0]),float(v[1]),float(v[2]),float(a))
MI={}
inst=lambda i,ms: unreal.load_asset('/Game/Mat/I%03d_%s'%(i,ms['id']))
OPM=set(range(45,50))|{54,63,67,84,88,92,94,97,110,112}
for q in S['meshes']:
    k=(q['mat'],q['id'] if q['mat'] in OPM else 0)
    if k not in MI: MI[k]=inst(q['mat'],q)
    q['mi']=MI[k]
say('materials',len(MI),round(time.time()-T0))
say('missing materials',[k for k,v in MI.items() if not v])
