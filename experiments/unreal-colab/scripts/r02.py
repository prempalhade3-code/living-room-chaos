from IPython.display import Image as I_,display,clear_output
from PIL import Image as P_
def view(*names,h=900):
    for n in names:
        i=P_.open('/home/ue/out/%s.png'%n).convert('RGB'); print(n,i.size,i.resize((1,1),P_.BOX).getpixel((0,0)))
        i.thumbnail((1250,h)); i.save('/content/_%s.jpg'%n,quality=92); display(I_('/content/_%s.jpg'%n))
run('cap4.py'); view('pt2')
