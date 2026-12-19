from pathlib import Path as P
from PIL import Image,ImageDraw
import numpy as np,json
q=P('../QA')
files=sorted((q/'gallery').glob('*.jpg'))
def inspect(file):
 a=np.asarray(Image.open(file).convert('RGB'),dtype=float)
 b=np.asarray(Image.open(P('../../before/QA/gallery')/file.name).convert('RGB'),dtype=float)
 return dict(scene=file.stem,size=a.shape[:2],sigma=round(float(a.std()),2),difference=round(float(abs(a-b).mean()),2),black=round(float((a.max(2)<4).mean()),3),white=round(float((a.min(2)>251).mean()),3))
out=[inspect(f) for f in files]
(q/'pixels.json').write_text(json.dumps(out,indent=1))
for start in range(0,len(files),12):
 sheet=Image.new('RGB',(1050,940),'#0a1725')
 for i,file in enumerate(files[start:start+12]):
  im=Image.open(file);im.thumbnail((346,211));xy=i%3*350,i//3*235
  sheet.paste(im,xy);ImageDraw.Draw(sheet).text((xy[0]+6,xy[1]+213),file.stem,fill='white')
 sheet.save(q/('sheet'+str(start)+'.jpg'),quality=92)
print(len(files),min(x['sigma'] for x in out),max(x['white'] for x in out),max(x['black'] for x in out))
assert len(files)==44 and min(x['sigma'] for x in out)>5
