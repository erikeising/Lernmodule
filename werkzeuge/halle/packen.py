from PIL import Image
import numpy as np,os,sys
W=os.path.dirname(os.path.abspath(__file__));O=W+'/../../assets/halle/';os.makedirs(O,exist_ok=True);D=W+'/bilder/'
def al(f):
    a=np.array(Image.open(f).convert('RGBA'));m=(a[...,0]==255)&(a[...,1]==0)&(a[...,2]==255);a[m]=0;return a
mp=np.array(Image.open(D+'map.png').convert('RGBA'));t=0
for s in range(4):
    for h in['7','9','12.5','16','18.4','19.7','22.5','n']:
        n=f'{s}-{h}'
        A=np.zeros((528,840,4),np.uint8);A[...,3]=0;A[:272]=al(D+n+'b.png')[:272];A[272:,:640]=al(D+n+'f.png');
        Image.fromarray(A).save(O+n+'.webp','WEBP',lossless=True,quality=100,method=6);t+=os.path.getsize(O+n+'.webp')
        print(n,os.path.getsize(O+n+'.webp'),end=' ')
print(t)

A=np.zeros((256,840,4),np.uint8);A[:,:640]=mp;Image.fromarray(A).save(O+'karte.webp','WEBP',lossless=True,quality=100,method=6);print(os.path.getsize(O+'karte.webp'))
