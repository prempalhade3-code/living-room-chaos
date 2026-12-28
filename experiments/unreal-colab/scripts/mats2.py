# Job: materials. One shared shader for solid things, plus glass, leaves, curtains, water.
E_=unreal; MP=unreal.MaterialProperty
LIB='''
struct RL{
 float h21(float2 p){float3 q=frac(float3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return frac((q.x+q.y)*q.z);}
 float vn(float2 p){float2 i=floor(p),f=frac(p);f=f*f*(3.-2.*f);return lerp(lerp(h21(i),h21(i+float2(1,0)),f.x),lerp(h21(i+float2(0,1)),h21(i+float2(1,1)),f.x),f.y);}
 float fb(float2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*9.1)*.08;}
}; RL L;
float3 p=WSDemote(GetWorldPosition(Parameters)).xzy*.01; float3 n=normalize(VN).xzy;
'''
STD=LIB+'''
float3 op=float3(dot(R0,float4(p,1)),dot(R1,float4(p,1)),dot(R2,float4(p,1)));
float mode=P2.x; float3 w=pow(abs(n),6.);w/=w.x+w.y+w.z; float3 q=p*P1.x; float3 c=Col.rgb; float3 nn=n; float ro=1.;
#define SN(t) Texture2DSample(TN,TNSampler,float2((t).x,-(t).y))
#define SA(t) Texture2DSample(TA,TASampler,float2((t).x,-(t).y))
#define MAPS(t) Texture2DSample(TM,TMSampler,t).rgb
float3 a=SN(q.zy).rgb-.5,b=SN(q.xz).rgb-.5,d=SN(q.xy).rgb-.5; float2 al=SA(q.zy).rg*w.x+SA(q.xz).rg*w.y+SA(q.xy).rg*w.z;
if(mode<1.||mode>4.5)nn=normalize(n+(float3(0,a.g,a.r)*w.x+float3(b.r,0,b.g)*w.y+float3(d.r,d.g,0)*w.z)*2.*P1.y);
if(P2.w>.5)c*=MAPS(UV);
c*=1.+(al.x-.5)*2.*P1.z;
if(mode>.5&&mode<1.5){ // marble panels
 float3 an=abs(n);float2 k=an.z>.5?p.xy:(an.x>.5?float2(p.z+.7,p.y):p.xz);float cy=(p.y+.005)/.585,row=an.y>.5?0.:floor(cy),cl=an.z>.5?step(-.83,p.x)+step(.83,p.x):5.;
 float2 r=float2(L.h21(float2(row,cl)),L.h21(float2(cl+7.,row+3.)));float2 t=k*float2(.30,.42)+r*float2(7.,3.);t.y*=1.5;if(r.x>.5)t.x=-t.x;float v=SA(t).r;
 c=lerp(float3(.80,.79,.76),float3(.50,.475,.435),smoothstep(.06,1.05,v))*(.965+.05*r.y);
 float jy=an.y>.5?1.:abs(frac(cy)-.5)*2.;jy=(1.-jy)*.2925;float jx=an.z>.5?min(abs(p.x+.83),abs(p.x-.83)):1.;if((p.y>1.16&&p.y<1.76)||(p.y>2.4&&p.y<6.))jx=1.;
 float j=1.-smoothstep(.0012,.0026,min(jy,jx));c*=1.-.45*j;ro=1.+2.*j;}
else if(mode<2.5&&mode>1.5){ // polished floor
 float2 tl=(p.xz-float2(.31,5.6))/1.2,id=floor(tl),tf=frac(tl);float r1=L.h21(id+5.),r2=L.h21(id+17.),r3=L.h21(id+31.);float2 t=tf-.5;if(r1>.5)t=float2(-t.y,t.x);if(r2>.5)t=-t;
 float2 s=SA(t*.264+float2(r2,r3)*7.).rg;c=lerp(float3(.74,.715,.66),float3(.59,.56,.505),s.x*.9)*(.975+.045*r3);float2 jd=(.5-abs(tf-.5))*1.2;float j=1.-smoothstep(.0011,.0028,min(jd.x,jd.y));
 c=lerp(c,float3(.33,.32,.30),j*.85);ro=(1.+4.*j)*(.8+.4*s.y);}
else if(mode<3.5&&mode>2.5)c=lerp(float3(.80,.80,.78),float3(.36,.36,.37),SA(p.xz*float2(.9,1.3)+p.y*.7).r);
else if(mode>9.5&&mode<15.){ // red and cream knitted stripes
 float3 e=p-float3(-.6,0,7.02);float3 l=float3(-.89241*e.x-.0*e.y-.45122*0.+0.,e.y,0);l.x=-.89241*e.x-.45122*e.z;l.z=.45122*e.x-.89241*e.z;float ph;
 if(mode<10.5){if(l.y>.36&&l.z>-.22&&abs(l.x)<.36)ph=l.x*.96+.03*sin(l.z*6.);else if(l.z<-.52)ph=l.y*.97+l.x*.22;else ph=l.y*.80-l.z*.60;}
 else if(mode<11.5){float ax=abs(l.x)-.245,zc=l.z+.345;if(zc<-.135-.10*(l.y-.75))ph=l.x*.97+l.y*.24;else if(l.y<.585-.10*zc)ph=l.y*1.02+.10*l.x;else ph=(zc*.90+(l.y-.75)*.42)+.045*cos(ax*9.);}
 else if(mode<13.5){float sd=mode<12.5?-1.:1.;float k=.485+.22*(l.y-.36);if(l.z>k)ph=l.y*.97+(l.x-sd*.395)*.20;else ph=l.z*.97-(l.y-.3)*.16+.018*sin(l.x*9.+l.y*5.);}
 else{float k=dot(op,float3(.36,.60,-.71));ph=k>.150?dot(op,float3(.92,-.28,.23)):k+.02;}
 ph/=.0635;float t=abs(frac(ph)-.5)*2.;c*=lerp(float3(.255,.022,.020),float3(.66,.52,.395),smoothstep(.48,.56,t))*(1.-.10*exp(-pow((t-.52)/.05,2.)));}
else if(mode>19.5&&mode<20.5){float hz=abs(sin(op.y*3.14159/.0165)),rb=abs(sin(atan2(op.x,op.z)*44.));c*=(.55+.45*sqrt(hz))*(.72+.4*rb);ro=1.+(1.-hz)*.8;}
else if(mode>20.5&&mode<21.5){float g=smoothstep(.02,.35,distance(MAPS(UV),float3(.40,.235,.075)));ro=1.-.45*g;}
else if(mode>21.5&&mode<22.5)c*=.80+.44*smoothstep(.30,.62,SA(p.xz*.23+.37).r);
else if(mode>22.5&&mode<23.5){float an=atan2(op.z,op.x);float s=smoothstep(.10,0.,abs(an+2.)-.52)*smoothstep(.07,.11,length(op.xz));c=lerp(c,float3(.34,.17,.075)*(.45+.75*(.5+.5*sin(an*120.))),s);ro=1.+2.5*s;}
else if(mode>23.5&&mode<24.5){float an=atan2(op.x,op.z)/6.28318+.5;c=lerp(float3(.80,.78,.73),MAPS(float2(an*3.,-op.y*11.)),step(.0105,op.y)*step(op.y,P1.w)*step(.0398,length(op.xz)));}
else if(mode>24.5&&mode<25.5){float2 k=float2(op.x,op.y-.122);float r=length(k),an=atan2(k.y,k.x),v=.5+.5*sin(an*3.+sin(r*70.)*2.2+r*90.);c*=lerp(1.,.30,step(r,.082)*smoothstep(.45,.62,v)*.85)*lerp(1.,.55,step(.082,r)*(.5+.5*sin(r*420.)));ro=1.+.8*v;}
else if(mode>25.5&&mode<26.5){float2 k=float2(op.x,(op.y-.125)/.971)/.115;c=length(k)<1.?MAPS(float2(k.x,-k.y)*.5+.5):float3(.80,.78,.74);}
else if(mode>26.5&&mode<27.5){c*=.55+.45*step(.35,frac(op.x*110.));}
else if(mode>27.5&&mode<28.5){c*=lerp(1.,.12,step(.5,frac(p.x*110.))*step(length(p.xz-float2(-2.02,1.38)),.048));}
else if(mode>28.5&&mode<29.5)c*=.84+.16*step(.32,frac(op.y*900.));
else if(mode>39.5){ // outdoors
 float2 k=abs(n.y)>.5?p.xz:(abs(n.x)>.5?p.zy:p.xy);c=lerp(Col.rgb,Col2.rgb,L.fb(k*1.7))*(.86+.28*L.vn(k*38.));
 if(mode>40.5&&mode<41.5&&n.y>.5){float2 j=abs(frac(p.xz/.9)-.5);c*=1.-.35*smoothstep(.488,.496,max(j.x,j.y));}
 if(mode>41.5&&mode<43.5){float2 g=mode<42.5?p.xz/float2(.44,.22):float2(p.x/.32,p.y/.105);g.x+=.5*fmod(abs(floor(g.y)),2.);float2 f=abs(frac(g)-.5);c*=.8+.35*L.h21(floor(g));c*=1.-.4*smoothstep(.44,.48,max(f.x,f.y));}}
Rough=clamp(P2.y*ro+(al.y-.5)*(mode>23.5&&mode<24.5?0.:P1.w),.03,1.);N=nn.xzy;return saturate(c);
'''
def newmat(name,**kw):
    p='/Game/Mat/'+name
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    m=AT.create_asset(name,'/Game/Mat',unreal.Material,unreal.MaterialFactoryNew())
    for k,v in kw.items(): m.set_editor_property(k,v)
    return m
def ex(m,c,x=-600,y=0,**kw):
    e=MEL.create_material_expression(m,getattr(unreal,'MaterialExpression'+c),x,y)
    for k,v in kw.items(): e.set_editor_property(k,v)
    return e
def vec(m,n,v,y=0): return ex(m,'VectorParameter',-900,y,parameter_name=n,default_value=unreal.LinearColor(*v))
def custom(m,code,ins,outs=()):
    c=ex(m,'Custom',-300,0,code=code,output_type=unreal.CustomMaterialOutputType.CMOT_FLOAT3)
    L=[]
    for n,_,_ in ins: i=unreal.CustomInput(); i.set_editor_property('input_name',n); L.append(i)
    c.set_editor_property('inputs',L); O=[]
    for n,t in outs: o=unreal.CustomOutput(); o.set_editor_property('output_name',n); o.set_editor_property('output_type',getattr(unreal.CustomMaterialOutputType,'CMOT_'+t)); O.append(o)
    c.set_editor_property('additional_outputs',O)
    for n,e,o in ins:
        if not MEL.connect_material_expressions(e,o,c,n): say('link failed',m.get_name(),n)
    return c
def texp(m,n,t,y): return ex(m,'TextureObjectParameter',-900,y,parameter_name=n,texture=t,sampler_type=unreal.MaterialSamplerType.SAMPLERTYPE_COLOR if t.get_editor_property('srgb') else unreal.MaterialSamplerType.SAMPLERTYPE_LINEAR_COLOR)
def done(m): MEL.layout_material_expressions(m); MEL.recompile_material(m); return m
NEU_N,NEU_A=TX['tex_plaster_n'],TX['tex_plaster_a']
def std(name,**kw):
    m=newmat(name,tangent_space_normal=False,**kw)
    ins=[('VN',ex(m,'VertexNormalWS',-900,-200),''),('UV',ex(m,'TextureCoordinate',-900,-300),''),('TN',texp(m,'TN',NEU_N,100),''),('TA',texp(m,'TA',NEU_A,200),''),('TM',texp(m,'TM',TX['map3'],300),'')]
    for i,(n,v) in enumerate([('Col',(.8,.8,.8,1)),('Col2',(.8,.8,.8,1)),('P1',(1,0,0,0)),('P2',(0,.8,0,0)),('R0',(1,0,0,0)),('R1',(0,1,0,0)),('R2',(0,0,1,0))]):
        e=vec(m,n,v,400+i*100); ins.append((n,e,'RGBA') if n!='x' else None)
    c=custom(m,STD,ins,[('Rough','FLOAT1'),('N','FLOAT3')])
    for o,p in(('return',MP.MP_BASE_COLOR),('Rough',MP.MP_ROUGHNESS),('N',MP.MP_NORMAL)):
        if not MEL.connect_material_property(c,o,p) and not (o=='return' and MEL.connect_material_property(c,'',p)): say('output failed',name,o)
    MEL.connect_material_property(ex(m,'ScalarParameter',-300,500,parameter_name='Metal',default_value=0.),'',MP.MP_METALLIC)
    g=vec(m,'Glow',(0,0,0,1),1200); MEL.connect_material_property(g,'',MP.MP_EMISSIVE_COLOR)
    return m,c
STDM=done(std('Solid')[0])
CUR,c=std('Curtain',two_sided=True,shading_model=unreal.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE); MEL.connect_material_property(vec(CUR,'Through',(.52,.45,.34,1),1300),'',MP.MP_SUBSURFACE_COLOR); done(CUR)
def leaf():
    m=newmat('Leaf',two_sided=True,blend_mode=unreal.BlendMode.BLEND_MASKED,shading_model=unreal.MaterialShadingModel.MSM_TWO_SIDED_FOLIAGE,opacity_mask_clip_value=.42)
    t=ex(m,'TextureSampleParameter2D',-900,0,parameter_name='TM',texture=TX['map0'])
    c=custom(m,LIB+'float3 g=floor(p*3.);float h=frac(g.x*.37+g.y*.51+g.z*.73);float3 k=lerp(Col.rgb,Col2.rgb,saturate(h*.7+T.r*.5-.1))*(.45+T.r*.9)*2.2;Sub=k*float3(.9,1.1,.35);return k;',[('VN',ex(m,'VertexNormalWS',-900,-200),''),('T',t,'RGB'),('Col',vec(m,'Col',(.02,.04,.01,1),300),''),('Col2',vec(m,'Col2',(.05,.08,.02,1),400),'')],[('Sub','FLOAT3')])
    MEL.connect_material_property(c,'return',MP.MP_BASE_COLOR) or MEL.connect_material_property(c,'',MP.MP_BASE_COLOR); MEL.connect_material_property(c,'Sub',MP.MP_SUBSURFACE_COLOR); MEL.connect_material_property(t,'A',MP.MP_OPACITY_MASK)
    MEL.connect_material_property(ex(m,'Constant',-300,300,r=.6),'',MP.MP_ROUGHNESS); return done(m)
LEAF=leaf()
def glass(name,thin):
    m=newmat(name,blend_mode=unreal.BlendMode.BLEND_TRANSLUCENT,translucency_lighting_mode=unreal.TranslucencyLightingMode.TLM_SURFACE_PER_PIXEL_LIGHTING,**({'shading_model':unreal.MaterialShadingModel.MSM_THIN_TRANSLUCENT} if thin else {}))
    t=vec(m,'Tint',(.96,.985,.97,1),0)
    if thin: o=ex(m,'ThinTranslucentMaterialOutput',-300,500); MEL.connect_material_expressions(t,'',o,'TransmittanceColor'); MEL.connect_material_property(ex(m,'Constant3Vector',-300,0,constant=unreal.LinearColor(0,0,0,1)),'',MP.MP_BASE_COLOR)
    else: MEL.connect_material_property(t,'',MP.MP_BASE_COLOR); MEL.connect_material_property(ex(m,'Constant',-300,700,r=1.5),'',MP.MP_REFRACTION)
    MEL.connect_material_property(ex(m,'ScalarParameter',-300,300,parameter_name='Op',default_value=0. if thin else .35),'',MP.MP_OPACITY); MEL.connect_material_property(ex(m,'ScalarParameter',-300,200,parameter_name='Ro',default_value=.02),'',MP.MP_ROUGHNESS); return done(m)
PANE,CRYS=glass('Pane',True),glass('Crystal',False)
def water():
    m=newmat('Water',tangent_space_normal=False)
    c=custom(m,LIB+'#define HH(k) (L.vn((k)*2.3)*.55+L.vn((k)*5.1+4.)*.28+L.vn((k)*11.+9.)*.13)\nfloat2 k=p.xz;float e=.02;float h=HH(k);N=normalize(float3(-(HH(k+float2(e,0))-h)/e*.06,-(HH(k+float2(0,e))-h)/e*.06,1));return lerp(float3(.010,.017,.022),float3(.030,.040,.044),L.fb(k*1.4));',[('VN',ex(m,'VertexNormalWS',-900,-200),'')],[('N','FLOAT3')])
    MEL.connect_material_property(c,'return',MP.MP_BASE_COLOR) or MEL.connect_material_property(c,'',MP.MP_BASE_COLOR); MEL.connect_material_property(c,'N',MP.MP_NORMAL); MEL.connect_material_property(ex(m,'Constant',-300,300,r=.04),'',MP.MP_ROUGHNESS); return done(m)
WATER=water()
MODE=dict(marble=1,floor=2,smarble=3,amber=20,canvas=21,rug=22,pleat=23,jar=24,relief=25,faceplate=26,pur2=27,grille=28,paper=29)
JARTOP={92:.088,94:.100,97:.076}; STR={45:10,46:11,47:12,48:13,49:14}
lc=lambda v,a=1.: unreal.LinearColor(float(v[0]),float(v[1]),float(v[2]),float(a))
MI={}
def inst(i,ms):
    d=S['mats'][i]; nm=f'I{i:03d}_'+ms['id']
    par=CUR if d['key']=='curtain' else LEAF if d['key']=='leaf' else PANE if d['glass'] else CRYS if d['key']=='crystal' or i==19 else WATER if d['water'] else STDM
    p='/Game/Mat/'+nm
    if EAL.does_asset_exist(p): EAL.delete_asset(p)
    m=AT.create_asset(nm,'/Game/Mat',unreal.MaterialInstanceConstant,unreal.MaterialInstanceConstantFactoryNew()); MEL.set_material_instance_parent(m,par)
    V=lambda n,v,a=1.: MEL.set_material_instance_vector_parameter_value(m,n,lc(v,a)); F=lambda n,v: MEL.set_material_instance_scalar_parameter_value(m,n,float(v)); X=lambda n,t: MEL.set_material_instance_texture_parameter_value(m,n,t)
    if par is LEAF: V('Col',d['c']); V('Col2',d['c2']); X('TM',TX[d['map']])
    elif par is CRYS: V('Tint',[float(x) for x in (d['spec'] or '.97,.985,.98').split(',')])
    elif par in(STDM,CUR):
        mode=STR.get(i) or (MODE.get(d['key'],0) if d['frag'] else 0)
        if d['tex']=='floor': mode=2
        if d['ext']: mode=41 if 'fract(w.xz/.9)' in d['extcode'] else 42 if 'vec2(.44' in d['extcode'] else 43 if 'vec2(.32' in d['extcode'] or 'w.x/.32' in d['extcode'] else 40
        w=JARTOP.get(i,d['ro']); has=bool(d['tex']); V('Col',d['c']); V('Col2',d['c2'] or d['c'])
        V('P1',[d['scale'],d['nrm'] if has else 0,d['alb'] if has else 0],w); V('P2',[mode,d['rough'],0],1 if d['map'] and mode not in(24,26) else 0)
        for k in range(3): V(f'R{k}',ms['inv'][k][:3],ms['inv'][k][3])
        F('Metal',d['metal'])
        if has: X('TN',TX[f"tex_{d['tex']}_n"]); X('TA',TX[f"tex_{d['tex']}_a"])
        if d['map']: X('TM',TX[d['map']])
    return m
OPM=set(range(45,50))|{54,63,67,84,88,92,94,97,110,112}
for q in S['meshes']:
    k=(q['mat'],q['id'] if q['mat'] in OPM else 0)
    if k not in MI: MI[k]=inst(q['mat'],q)
    q['mi']=MI[k]
say('materials',len(MI),round(time.time()-T0))
