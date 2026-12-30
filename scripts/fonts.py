# Subsets the film's fonts to Latin and inlines them, so render tabs never wait on a font request.
import subprocess,base64,json,os
F=[('Playfair Display','PlayfairDisplay-Regular.woff2',{'style':'normal'}),('Playfair Display','PlayfairDisplay-Italic.ttf',{'style':'italic'}),('Bodoni','Bodoni-500.woff2',{}),('Inter','Inter-Regular.otf',{'weight':'400'}),('Inter','Inter-Medium.otf',{'weight':'500'})]
out=[]
for n,f,d in F:
    subprocess.run(['pyftsubset','assets/fonts/'+f,'--unicodes=U+0020-007E,U+2018-201D,U+2026','--layout-features=*','--flavor=woff2','--output-file=/tmp/x.woff2'],check=True); out.append([n,base64.b64encode(open('/tmp/x.woff2','rb').read()).decode(),d])
os.remove('/tmp/x.woff2'); json.dump(out,open('src/fonts.json','w'))
