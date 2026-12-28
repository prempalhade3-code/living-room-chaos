# Notebook helper: starts Unreal once and leaves it running; run(...) hands it jobs and waits.
import subprocess, os, time, json, shutil
P='/home/ue/Room'; J='/home/ue/jobs'; LOG='/home/ue/run.log'
def start(mode=''):
    subprocess.run('pkill -u ue; sleep 5; pkill -9 -u ue; sleep 1; mkdir -p %s/Config %s/Content %s; rm -f %s/*'%(P,P,J,J),shell=True)
    json.dump({"FileVersion":3,"EngineAssociation":"","DisableEnginePluginsByDefault":True,"Plugins":[{"Name":n,"Enabled":True} for n in("PythonScriptPlugin","EditorScriptingUtilities","Interchange","InterchangeEditor","InterchangeAssets","OpenImageDenoise","NNEDenoiser")]},open(P+'/Room.uproject','w'))
    open(P+'/Config/DefaultEngine.ini','w').write("""[/Script/Engine.RendererSettings]
r.DynamicGlobalIlluminationMethod=1
r.ReflectionMethod=1
r.RayTracing=True
r.SkinCache.CompileShaders=True
r.Lumen.HardwareRayTracing=True
r.Lumen.TraceMeshSDFs=0
r.GenerateMeshDistanceFields=False
r.Nanite.ProjectEnabled=False
r.AllowStaticLighting=False
r.SupportStationarySkylight=False
r.SupportLowQualityLightmaps=False
r.Shadow.Virtual.Enable=0
r.Substrate=False
[SystemSettings]
r.Vulkan.EnablePipelineLRUCache=1
[DevOptions.Shaders]
bUseVirtualCores=True
NumUnusedShaderCompilingThreads=0
NumUnusedShaderCompilingThreadsDuringGame=0
PercentageUnusedShaderCompilingThreads=0
[/Script/LinuxTargetPlatform.LinuxTargetSettings]
-TargetedRHIs=SF_VULKAN_SM5
+TargetedRHIs=SF_VULKAN_SM6
[CrashReportClient]
bSendLogFile=false
bAgreeToCrashUpload=false
"""+mode)
    shutil.copy('/content/keep3.py',P+'/keep.py'); subprocess.run('chown -R ue:ue /home/ue',shell=True)
    exe=UE.replace('UnrealEditor-Cmd','UnrealEditor')
    subprocess.Popen(['su','ue','-c',f"'{exe}' {P}/Room.uproject -ExecCmds=\"py {P}/keep.py\" -vulkan -RenderOffscreen -ResX=1280 -ResY=1280 -unattended -nosplash -nosound -noweb -NoLiveCoding -stdout -FullStdOutLogOutput > {LOG} 2>&1"],start_new_session=True)
def alive(): return subprocess.run('pgrep -u ue -f UnrealEditor',shell=True,capture_output=True).returncode==0
def said(): return open(J+'/log.txt').read() if os.path.exists(J+'/log.txt') else ''
def run(*names,limit=200):
    a=len(said())
    for i,n in enumerate(names): t=f'{J}/{int(time.time())}_{i}_{n}'; shutil.copy('/content/'+n,t+'.tmp'); shutil.chown(t+'.tmp','ue'); os.rename(t+'.tmp',t)
    t0=last=time.time(); want=len(names); shown=a
    while time.time()-t0<limit*60:
        time.sleep(3); s=said()
        if len(s)>shown: print(s[shown:],end=''); shown=len(s)
        d=s[a:]; 
        if d.count('\nOK ')+d.startswith('OK ')+d.count('ERROR ')>=want and d.rstrip().endswith('IDLE') and not [f for f in os.listdir(J) if f.endswith('.py')]: return
        if not alive(): print('UNREAL STOPPED'); print(subprocess.run(['tail','-n','40',LOG],text=True,errors='replace',capture_output=True).stdout[-6000:]); return
        if time.time()-last>60: last=time.time(); print(f'{(last-t0)/60:.0f} min',subprocess.run(['tail','-n','1',LOG],text=True,errors='replace',capture_output=True).stdout.strip()[:160])
