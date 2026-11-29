"""Produce fixed-size install icons and server-renderable social cards from owned assets."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
root=Path(__file__).resolve().parents[1]/'public'
brand=root/'brand'; share=root/'media/share';share.mkdir(parents=True,exist_ok=True)
logo=Image.open(brand/'portalecinofilo-mark.png').convert('RGBA')
logo=logo.crop(logo.getbbox())
def place_mark(bg,size,center):
    mark=logo.copy();mark.thumbnail((size,size),Image.Resampling.LANCZOS)
    bg.paste(mark,(center[0]-mark.width//2,center[1]-mark.height//2),mark)
for size,suffix,safe in [(192,'192',.80),(512,'512',.80),(192,'192-maskable',.56),(512,'512-maskable',.56),(180,'apple',.80)]:
    canvas=Image.new('RGB',(size,size),'#faf6e9')
    place_mark(canvas,round(size*safe),(size//2,size//2))
    canvas.save(brand/('app-'+suffix+'.png'),optimize=True)
def font(name,size):
    return ImageFont.truetype(name+'.ttf',size)
sans,bold,serif='DejaVuSans','DejaVuSans-Bold','DejaVuSerif'
cards=[
 ('home','IL PORTALE','Vivere bene','con il cane.','portal-static-960.webp'),
 ('lezioni','IMPARA','Dal campo','a casa.','training-768.webp'),
 ('razze','RAZZE E GRUPPI FCI','Conosci','le razze.','portal-static-960.webp'),
 ('guida','PRIMA DEL CANE','La scelta','del cane.','training-768.webp'),
 ('professionisti','LO STUDIO','La giornata','al centro.',None)]
for slug,kicker,line1,line2,photo in cards:
    canvas=Image.new('RGB',(1200,630),'#142f24');d=ImageDraw.Draw(canvas)
    if photo:
        asset=Image.open(root/'media/home'/photo)
        canvas.paste(ImageOps.fit(asset,(512,630),centering=(.54,.50)),(688,0))
    else:
        d.rounded_rectangle((735,83,1151,549),32,fill='#f7f4e8');d.text((773,122),'Agenda · Esempio',font=font(bold,27),fill='#1b3f2b')
        for i,(time,title,col) in enumerate([('09:00','Puppy class','#286749'),('11:00','Lezione individuale','#966a2f'),('15:00','Allenamento','#497684')]):
            y=211+101*i;d.rounded_rectangle((767,y,779,y+63),5,fill=col);d.text((799,y-1),time,font=font(bold,19),fill='#43604c');d.text((799,y+24),title,font=font(sans,24),fill='#1a3427')
    d.ellipse((55,50,115,110),fill='#faf6e9');place_mark(canvas,43,(85,80))
    d.text((133,61),'PortaleCinofilo',font=font(bold,30),fill='#fffaf0');d.text((59,200),kicker,font=font(bold,19),fill='#c8d6ac')
    d.text((55,251),line1,font=font(serif,69),fill='#fffaf0');d.text((55,341),line2,font=font(serif,69),fill='#fffaf0')
    d.line((59,494,155,494),fill='#c5a15b',width=4);d.text((59,532),'portalecinofilo.com',font=font(sans,22),fill='#dce6d9')
    canvas.save(share/(slug+'.jpg'),quality=85,optimize=True,progressive=True)
