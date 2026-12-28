# mk.py N job.py [pictures...] -> rN.py : one file holding a job for Unreal plus the pictures to show afterwards
import sys,ast
n,j,*v=sys.argv[1:]; t=open(j).read(); ast.parse(t)
open(f'r{n}.py','w').write(open('view.py').read()+f"open('/content/j{n}.py','w').write({t!r})\nrun('j{n}.py')\nview({','.join(map(repr,v))})\n")
