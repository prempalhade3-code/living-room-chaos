from IPython.display import Image,display
import sys,os
for n in open('/content/show.txt').read().split(): display(Image('/content/'+n+'.jpg',width=780))
