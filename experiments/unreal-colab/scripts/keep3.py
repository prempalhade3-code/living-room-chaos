# Startup script inside Unreal: stays alive and runs job files dropped in /home/ue/jobs, one after another.
import unreal, os, glob, traceback
D='/home/ue/jobs'; os.makedirs(D,exist_ok=True); G={'unreal':unreal,'TICKS':[]}
def keep_tick(dt):
    if G.get('in'): return
    G['in']=1
    try: keep_do(dt)
    finally: G['in']=0
def keep_do(dt):
    if not G['TICKS'] and not glob.glob(D+'/*.py') and G.pop('busy',0): open(D+'/log.txt','a').write('IDLE\n')
    for f in list(G['TICKS']):
        try:
            if f(dt): G['TICKS'].remove(f)
        except Exception: open(D+'/log.txt','a').write('TICK ERROR '+traceback.format_exc()); G['TICKS'].remove(f)
    if G['TICKS']: return
    for f in sorted(glob.glob(D+'/*.py')):
        G['busy']=1; s=open(f).read(); os.rename(f,f+'.done')
        def say(*a): open(D+'/log.txt','a').write(' '.join(map(str,a))+'\n')
        G['say']=say
        try: exec(compile(s,f,'exec'),G); say('OK',os.path.basename(f))
        except Exception: say('ERROR',os.path.basename(f),traceback.format_exc())
        return
unreal.register_slate_post_tick_callback(keep_tick); open(D+'/log.txt','a').write('UNREAL READY\n')
