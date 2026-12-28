import glob,os,subprocess,time
print('ready',flush=True); seen=set()
while 1:
    for f in sorted(glob.glob('/content/c*.sh')):
        if f in seen: continue
        time.sleep(1); seen.add(f); print('\033[2J\033[H== '+os.path.basename(f),flush=True)
        try: r=subprocess.run(['bash',f],text=True,errors='replace',stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=900).stdout
        except Exception as e: r=repr(e)
        open(f+'.out','w').write(r); print(r[-2500:],flush=True); print('== done',flush=True)
    time.sleep(1)
