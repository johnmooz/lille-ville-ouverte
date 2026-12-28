from PIL import Image,ImageDraw
def art(k):
    S=1024;g=Image.new('RGB',(S,S));q=ImageDraw.Draw(g)
    for y in range(S):
        t=y/S;q.line((0,y,S,y),fill=(int(36+200*t),int(52+70*t),int(92-20*t)))
    X=lambda x:512+(x-512)*k
    Y=lambda y:1024-(1024-y)*k
    R=lambda a,b,c,d,f:q.rectangle((X(a),Y(b),X(c),Y(d)),fill=f)
    q.ellipse((X(590),Y(330),X(900),Y(640)),fill='#ffd76a');c='#10171c'
    for x,w,h in((-260,140,300),(-130,140,360),(0,150,250),(140,120,330),(250,130,280),(620,130,300),(740,130,380),(860,170,290),(1020,130,350),(1140,150,270)):
        R(x,S-h,x+w,S,c)
        for i in range(4):R(x+w*i/8,S-h-i*22,x+w-w*i/8,S-h,c)
    r='#e2412f';w='#f3efe6'
    R(400,400,600,S,r);R(380,380,620,410,w);R(430,290,570,382,r);q.polygon([(X(415),Y(292)),(X(585),Y(292)),(X(500),Y(110))],fill=w);R(494,60,506,120,'#ffd76a')
    q.ellipse((X(435),Y(440),X(565),Y(570)),fill=w);q.line((X(500),Y(505),X(500),Y(455)),fill=c,width=12);q.line((X(500),Y(505),X(535),Y(520)),fill=c,width=12)
    for y in(620,720,820,920):
        for x in(440,520):R(x,y,x+38,y+62,'#ffd76a')
    return g
n=art(.93);m=art(.72)
n.resize((180,180),Image.LANCZOS).save('icone-180.png');n.resize((192,192),Image.LANCZOS).save('icone-192.png');n.resize((512,512),Image.LANCZOS).save('icone-512.png');m.resize((512,512),Image.LANCZOS).save('icone-masque.png')
