# relevé laser LiDAR HD de l'IGN (hauteur au-dessus du sol, maille 50 cm), par carrés de 500 m
import numpy as np,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
OX,OY=704494,7059999;D='/home/claude/lvo/data/lidar'
def un(t):
    x,y=t;f=f'{D}/{x}_{y}.npy'
    if os.path.exists(f):return 0
    a,b=OX+x,OY+y;u=f"https://data.geopf.fr/wms-r?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0&LAYERS=IGNF_LIDAR-HD_MNH_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93&STYLES=normal&CRS=EPSG:2154&BBOX={a},{b},{a+500},{b+500}&WIDTH=1000&HEIGHT=1000&FORMAT=image/x-bil;bits=32"
    for k in range(4):
        r=subprocess.run(['curl','-s','-m','90',u],capture_output=True).stdout
        if len(r)==4000000:
            z=np.frombuffer(r,'<f4').reshape(1000,1000)[::-1];np.save(f,np.round(np.clip(z,-5,300)*100).astype('<i2'));return 0
    print('raté',x,y,len(r),r[:200]);return 1
T=[(x,y) for x in range(-3200,1800,500) for y in range(-2600,5900,500)]
with ThreadPoolExecutor(5) as e:print('ratés',sum(e.map(un,T)),'/',len(T))
