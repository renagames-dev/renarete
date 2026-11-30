"""Bake the supplied illustrations into small, ground-aligned actor textures."""
from pathlib import Path
import math
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageChops, ImageOps

from faces import register_face

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
SOURCES = {
    'idle': 'sprite-lateral-direita', 'front': 'sprite-frontal',
    'hammer': 'sprite-ataque-martelo-direita', 'jump': 'sprite-pulo-direita',
    'trip': 'sprite-tropeco-direita', 'down': 'sprite-derrotado-lateral',
    'abduct': 'sprite-abducao-direita', 'win': 'sprite-vitoria',
    'run': 'sprite-corrida-direita',
}

def load(name):
    im = Image.open(ROOT / (SOURCES[name] + '.png')).convert('RGBA')
    a = im.getchannel('A').point(lambda n: 0 if n < 16 else n)
    im.putalpha(a)
    return im.crop(a.point(lambda n: 255 if n > 48 else 0).getbbox())

def save_texture(im, name, extent):
    im.thumbnail((extent, extent), Image.Resampling.LANCZOS)
    im.save(OUT / (name + '.png'), optimize=True)

def victory_with_award(hero):
    """Keep the raised hand and replace the cup occluding the forearm."""
    award = Image.open(ROOT / 'assets/reclame-aqui/trofeu.png').convert('RGBA')
    award = award.crop(award.getchannel('A').getbbox())
    source = np.asarray(hero)
    body = np.array(hero)
    body[:304,470:] = 0

    # The original cup hides the wrist. Continue the nearby forearm texture
    # along its taper, using the source pixels below it for the transition.
    for y in range(195, 305):
        f = (y - 195) / 110
        left = round(593 - 54 * f)
        right = round(656 - 29 * f)
        u = np.linspace(0, 1, right - left)
        sample_y = 305 + int((1 - f) * 18)
        sample_x = np.rint((538 - 13 * (sample_y - 305) / 18) + u * (88 + 8 * (sample_y - 305) / 18)).astype(int)
        row = source[sample_y, sample_x].copy()
        row[:, 3] = 255
        row[[0, -1], 3] = 150
        body[y, left:right] = row
    keep = Image.new('L', hero.size)
    mask = ImageDraw.Draw(keep)
    # Retain the fist in front of the award and the unobstructed outer edge
    # of the forearm. The old cup had separate handles, stem and footing.
    mask.polygon([(572,170),(574,159),(580,151),(589,149),(599,149),
                  (605,143),(613,138),(623,134),(636,137),(646,140),
                  (650,146),(655,151),(660,154),(664,160),(664,171),
                  (666,178),(664,193),(659,207),(655,210),(647,206),
                  (637,202),(623,202),(612,204),(598,208),(587,218),
                  (581,220),(580,211),(577,201),(574,187)],fill=255)
    mask.polygon([(573,199),(585,202),(588,211),(582,224),(577,239),
                  (576,268),(571,280),(574,296),(589,301),(622,302),
                  (628,301),(628,322),(495,322),(540,269)], fill=255)
    original = hero.copy()
    original.putalpha(ImageChops.multiply(keep,hero.getchannel('A')))
    repaired = Image.fromarray(body)
    repaired.alpha_composite(original)
    # The statuette rests in the raised fist. Its silhouette may extend over
    # the original crop, which is padded before registering the pose.
    award.thumbnail((200,262),Image.Resampling.LANCZOS)
    result=Image.new('RGBA',(max(hero.width,623 + award.width//2+2),hero.height+120))
    result.alpha_composite(award,(623-award.width//2,120+166-award.height))
    result.alpha_composite(repaired,(0,120))
    return result.crop(result.getchannel('A').point(lambda a:255 if a>20 else 0).getbbox())

for key in SOURCES:
    im = load(key)
    if key == 'win':
        im = victory_with_award(im)
    im = register_face(im, key)
    extent = {'front': 1500, 'down': 920}.get(key, 720)
    save_texture(im, key, extent)
face = Image.open(OUT / 'front.png')
face = face.crop((int(face.width*.13), 0, int(face.width*.88), int(face.height*.28)))
face = ImageOps.fit(face, (256, 256), centering=(.5, .20))
face.save(OUT / 'portrait.png', optimize=True)

# The running illustration is separated at anatomical joints. Each limb has a
# rest direction and a cyclic series of joint angles, measured from vertical.
img = register_face(load('run'), 'run').resize((283,420),Image.Resampling.LANCZOS)
def poly(points):
    mask=Image.new('L',img.size)
    ImageDraw.Draw(mask).polygon(points,fill=255)
    return mask
def cut(mask):
    piece=img.copy()
    piece.putalpha(ImageChops.multiply(img.getchannel('A'),mask))
    return piece

rearleg=poly([(0,204),(84,204),(106,206),(140,215),(153,230),(145,248),
              (133,267),(114,296),(71,348),(63,414),(65,420),(0,420)])
frontleg=poly([(139,208),(170,203),(283,195),(283,390),(175,390),
               (178,271),(134,252),(126,240)])
reararm=poly([(0,64),(112,68),(126,116),(113,128),(86,127),
              (75,148),(68,201),(0,201)])
frontarm=poly([(148,135),(158,124),(182,121),(197,123),(207,114),
               (280,94),(283,171),(209,181),(175,179),(151,160)])
bothlegs=ImageChops.lighter(rearleg,frontleg)
allparts=ImageChops.lighter(bothlegs, ImageChops.lighter(frontarm,reararm))
trunk=cut(ImageOps.invert(allparts))
# The arm hides the side of the black T-shirt in the source illustration.
torso=Image.new('RGBA',img.size)
ImageDraw.Draw(torso).polygon([(157,118),(194,117),(190,141),(178,157),
                             (173,177),(156,194),(145,181)],fill=(35,29,29,255))
torso.alpha_composite(trunk)
trunk=torso
# Protect the hip silhouette at the upper leg roots.
pelvis=cut(poly([(96,204),(155,203),(171,207),(164,224),(148,238),
                 (134,246),(111,247),(92,236),(93,221)]))
def smooth_angle(keyframes,t):
    p=t*len(keyframes); i=math.floor(p); a=p-i
    get=lambda k:keyframes[k%len(keyframes)]
    return .5*((2*get(i))+(-get(i-1)+get(i+1))*a+
               (2*get(i-1)-5*get(i)+4*get(i+1)-get(i+2))*a*a+
               (-get(i-1)+3*get(i)-3*get(i+1)+get(i+2))*a*a*a)
def rotate(p,angle):
    rad=math.radians(angle)
    return np.array([math.cos(rad)*p[0]-math.sin(rad)*p[1],
                     math.sin(rad)*p[0]+math.cos(rad)*p[1]])
def project(p):
    return np.array(p, dtype=float)
def angle(v):
    return math.degrees(math.atan2(v[0],v[1]))
def limb(mask,root,knee,end,upper,lower,canvas):
    root,knee,end=map(project,(root,knee,end))
    delta1=angle(knee-root)-upper
    delta2=angle(end-knee)-lower
    knee2=root+rotate(knee-root,delta1)
    # Overlap the curved joint on both pieces. This avoids gaps as the angles change.
    pixels=np.indices((420,283))
    direction=(end-knee)/np.linalg.norm(end-knee)+(knee-root)/np.linalg.norm(knee-root)
    direction/=np.linalg.norm(direction)
    along=(pixels[1]-knee[0])*direction[0]+(pixels[0]-knee[1])*direction[1]
    for keep,anchor,dest,theta in [
        (along<=5,root,root,delta1),(along>=-5,knee,knee2,delta2)
    ]:
        rgba=np.array(cut(mask))
        rgba[:,:,3]*=keep
        m=cv2.getRotationMatrix2D(tuple(anchor),-theta,1.0)
        m[:,2]+=dest-anchor+np.array([76.,8.])
        # Premultiply during resampling to preserve the illustrated edges.
        layer=cv2.warpAffine(rgba,m,(431,446),flags=cv2.INTER_LINEAR)
        canvas.alpha_composite(Image.fromarray(layer))
thigh=[55,39,16,-7,-23,-27,-9,27]
shin=[-8,12,12,0,-30,-67,-82,-50]
up_arm=[5,-5,-15,-30,-44,-40,-27,-10]
lo_arm=[108,89,70,46,19,7,40,78]
sheet=Image.new('RGBA',(432*8,452*2))
for frame in range(16):
    canvas=Image.new('RGBA',(431,446))
    t=frame/16
    angles=lambda keys,phase:smooth_angle(keys,(t+phase)%1)
    limb(reararm,(116,99),(79,115),(53,177),angles(up_arm,.5),angles(lo_arm,.5),canvas)
    limb(rearleg,(115,222),(86,290),(27,369),angles(thigh,.5),angles(shin,.5),canvas)
    limb(frontleg,(153,218),(226,254),(217,347),angles(thigh,0),angles(shin,0),canvas)
    canvas.alpha_composite(trunk,(76,8))
    canvas.alpha_composite(pelvis,(76,8))
    limb(frontarm,(169,132),(184,156),(253,132),angles(up_arm,0)+20,angles(lo_arm,0),canvas)
    # Register each frame to a planted sole, preserving the original head scale.
    bb=canvas.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox()
    frameimg=Image.new('RGBA',(432,452))
    frameimg.alpha_composite(canvas, (0,440-bb[3]))
    sheet.paste(frameimg,((frame%8)*432,(frame//8)*452))
sheet.save(OUT/'stride.png',optimize=True)
