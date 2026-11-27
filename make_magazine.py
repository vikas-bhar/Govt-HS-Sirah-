from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, white
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.pdfmetrics import stringWidth
from PIL import Image
from pathlib import Path
ROOT=Path(__file__).parent
A=ROOT/'assets'
OUT=ROOT/'sirah-school-magazine.pdf'
W,H=A4
PAPER=HexColor('#f3f6ed'); INK=HexColor('#17251f'); MUTED=HexColor('#677169'); RED=HexColor('#3b7846'); GOLD=HexColor('#e4c844'); GREEN=HexColor('#285b38'); SKY=HexColor('#2685b5')
c=canvas.Canvas(str(OUT),pagesize=A4)
c.setTitle('PM Shri High School Sirah — School Magazine')
c.setAuthor('PM Shri High School Sirah — magazine concept')

def image(path,x,y,w,h, crop=False):
    im=Image.open(path).convert('RGB')
    iw,ih=im.size
    if crop:
        # Render at 2x target size, then crop to the exact frame dimensions.
        rw,rh=max(1,round(w*2)),max(1,round(h*2))
        scale=max(rw/iw,rh/ih)
        temp=im.resize((round(iw*scale),round(ih*scale)),Image.Resampling.LANCZOS)
        lx=(temp.width-rw)//2; ty=(temp.height-rh)//2
        temp=temp.crop((lx,ty,lx+rw,ty+rh))
        c.drawImage(ImageReader(temp),x,y,w,h,mask='auto')
    else:
        c.drawImage(ImageReader(im),x,y,w,h,preserveAspectRatio=True,anchor='c',mask='auto')

def wrap(text, font, size, maxw):
    words=text.split(); lines=[]; line=''
    for word in words:
        test=(line+' '+word).strip()
        if stringWidth(test,font,size)<=maxw: line=test
        else:
            if line: lines.append(line)
            line=word
    if line: lines.append(line)
    return lines

def paragraph(text,x,y,maxw,font='Times-Roman',size=11,leading=16,color=INK):
    c.setFillColor(color); c.setFont(font,size)
    for line in wrap(text,font,size,maxw):
        c.drawString(x,y,line); y-=leading
    return y

def label(text,x,y,color=RED):
    c.setFillColor(color); c.setFont('Helvetica-Bold',8); c.drawString(x,y,text.upper())

def base(page,title='PM SHRI HIGH SCHOOL SIRAH'):
    c.setFillColor(PAPER); c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(INK); c.setFont('Helvetica-Bold',7); c.drawString(42,H-32,title)
    c.setStrokeColor(HexColor('#d7dfd2')); c.setLineWidth(.6); c.line(42,H-39,W-42,H-39)
    c.line(42,31,W-42,31); c.setFillColor(MUTED); c.setFont('Helvetica',7)
    c.drawString(42,19,'PM SHRI HIGH SCHOOL SIRAH  ·  UDHAMPUR')
    c.drawRightString(W-42,19,f'{page:02d}')

# Cover
c.setFillColor(PAPER); c.rect(0,0,W,H,fill=1,stroke=0)
c.setFillColor(RED); c.rect(0,H-9,W,9,fill=1,stroke=0)
c.setFillColor(INK); c.setFont('Helvetica-Bold',8); c.drawString(44,H-44,'SCHOOL LIFE  /  PEOPLE  /  MEMORIES')
logo=Image.open(A/'pm-shri-logo.png').convert('RGB'); c.drawImage(ImageReader(logo),W-168,H-123,126,56,preserveAspectRatio=True,anchor='c',mask='auto')
c.setFillColor(INK); c.setFont('Times-Roman',17); c.drawString(44,H-101,'PM Shri High School')
c.setFont('Times-Bold',48); c.drawString(42,H-164,'Sirah')
c.setFillColor(RED); c.setFont('Times-Italic',32); c.drawString(44,H-208,'School stories')
c.setFillColor(MUTED); c.setFont('Helvetica',10); c.drawString(45,H-232,'PM SHRI HIGH SCHOOL SIRAH · DISTRICT UDHAMPUR')
c.setFillColor(SKY); c.setFont('Times-Italic',11); c.drawString(45,H-255,'Suggested school theme: Learn with purpose. Grow together.')
image(A/'sirah-school-front.jpg',42,132,W-84,360,crop=True)
c.setFillColor(white); c.rect(42,91,W-84,35,fill=1,stroke=0)
c.setFillColor(INK); c.setFont('Times-Italic',11); c.drawString(54,104,'Photos and moments from school life')
c.setFillColor(MUTED); c.setFont('Helvetica',7); c.drawString(44,61,'Photos from the supplied Facebook PDF and saved photo-page HTML.')
c.showPage()

# About / verified facts
base(2,'A SCHOOL IN SIRAH')
label('01 / At a glance',42,H-75)
c.setFillColor(INK); c.setFont('Times-Bold',32); c.drawString(42,H-116,'About the school')
paragraph('PM Shri High School Sirah is in Sirah, District Udhampur. This short magazine shares school photos and the details currently available.',42,H-145,W-84,'Times-Roman',12,18)
# Facts panel
fy=H-262
c.setFillColor(HexColor('#e8efe3')); c.roundRect(42,fy-103,W-84,103,5,fill=1,stroke=0)
label('School details',57,fy-21)
items=[('SCHOOL','PM Shri High School Sirah'),('LOCATION','Sirah · District Udhampur'),('PAGE','Facebook public profile')]
for i,(k,v) in enumerate(items):
    yy=fy-47-i*22;c.setFillColor(MUTED);c.setFont('Helvetica-Bold',7);c.drawString(58,yy,k)
    c.setFillColor(INK);c.setFont('Helvetica',9);c.drawString(142,yy,v)
image(A/'sirah-campus.jpg',42,111,W-84,242,crop=True)
label('A glimpse of the campus',42,94)
c.setFillColor(MUTED);c.setFont('Times-Italic',9);c.drawString(42,68,'Additional official details can be added by the school as they are confirmed.')
c.showPage()

# Community feature
base(3,'PEOPLE & PARTICIPATION')
label('02 / The community',42,H-75)
c.setFillColor(INK);c.setFont('Times-Bold',29);c.drawString(42,H-114,'People at school')
image(A/'school-community.jpg',42,H-424,W-84,268,crop=True)
c.setFillColor(MUTED);c.setFont('Times-Italic',9);c.drawString(42,H-441,'School staff and community members gathered outside the school.')
paragraph('A school is more than its walls. In the photographs shared from Sirah, staff and community members appear together—marking occasions, making time for one another and building a shared record of school life.',42,H-480,W-84,'Times-Roman',12,18)
c.setFillColor(GREEN);c.rect(42,78,W-84,96,fill=1,stroke=0)
label('A note from the Facebook feed',58,151,GOLD)
paragraph('The supplied profile includes the hashtag #BalSansad. This magazine treats it as a snapshot of a school post, without adding details not present in the source.',58,128,W-116,'Times-Italic',11,15,white)
c.showPage()

# Photo story
base(4,'A VISUAL NOTEBOOK')
label('03 / Memories in pictures',42,H-75)
c.setFillColor(INK);c.setFont('Times-Bold',30);c.drawString(42,H-115,'Moments that stay.')
# two equal photo blocks
margin=42; gap=14; col=(W-84-gap)/2
image(A/'students-gathering-outside.jpg',margin,H-365,col,205,crop=True)
image(A/'classroom-lesson.jpg',margin+col+gap,H-365,col,205,crop=True)
c.setFillColor(INK);c.setFont('Times-Italic',9);c.drawString(margin,H-382,'Students gathered outside the school')
c.drawString(margin+col+gap,H-382,'A classroom lesson')
image(A/'classroom-presentation.jpg',margin,210,W-84,206,crop=True)
c.setFillColor(INK);c.setFont('Times-Italic',9);c.drawString(margin,195,'Students watching a classroom presentation.')
paragraph('The saved Facebook photo page adds glimpses of students gathered outdoors and classroom learning. The school feed also uses tags including #memorablemoments and #winningmemoriesof2025.',42,159,W-84,'Times-Roman',11,15)
c.showPage()

# Closing / source
base(5,'KEEP IN TOUCH')
label('04 / The school album',42,H-75)
c.setFillColor(INK);c.setFont('Times-Bold',31);c.drawString(42,H-115,'The story continues.')
image(A/'teachers-outdoors.jpg',42,H-414,W-84,248,crop=True)
c.setFillColor(MUTED);c.setFont('Times-Italic',9);c.drawString(42,H-432,'A shared outdoor moment from the school’s photo collection.')
paragraph('Visit the school’s Facebook page for new posts and photos. This magazine is not an official prospectus. School staff can add confirmed history, contact details and notices.',42,H-471,W-84,'Times-Roman',12,18)
url='https://www.facebook.com/people/Govt-Hs-School-Sirah/61559165432233/'
c.setFillColor(GREEN);c.roundRect(42,105,W-84,60,4,fill=1,stroke=0)
c.setFillColor(white);c.setFont('Helvetica-Bold',8);c.drawString(56,145,'VISIT THE SCHOOL’S FACEBOOK PROFILE')
c.setFont('Helvetica',8);c.drawString(56,127,url)
c.linkURL(url,(56,121,W-55,155),relative=0)
c.setFillColor(MUTED);c.setFont('Helvetica',7)
paragraph('Photographs are from the Facebook PDF and saved Facebook photo-page HTML supplied for this project. Captions describe visible content; no individual names or unverified school facts have been added.',42,77,W-84,'Helvetica',7,10,MUTED)
c.showPage()
c.save()
print(OUT)
