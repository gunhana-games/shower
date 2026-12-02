"""X などでリンクを貼ったときに出るカード画像（ogp.png, 1200x630）と、アイコン（icon.png, 180x180）を作る。
使い方: python tools/make_ogp.py   （shower-game フォルダで実行）
右半分は結果の絵（images/god.webp）、左に題名と一言をのせる。
"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
FONT_B = "C:/Windows/Fonts/YuGothB.ttc"
FONT_R = "C:/Windows/Fonts/YuGothM.ttc"
GOLD = (255, 226, 122)
BROWN = (23, 16, 10)


def font(path, size):
    return ImageFont.truetype(path, size)


def shadow_text(d, xy, text, f, fill, stroke=4):
    d.text(xy, text, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0))


def make_ogp():
    W, H = 1200, 630
    bg = Image.new("RGB", (W, H), BROWN)
    pic = Image.open(os.path.join(OUT, "images", "god.webp")).convert("RGB")
    # 右の 640px に、シャワーヘッドのあたりを切り出す
    PW = 600
    s = PW / pic.width
    big = pic.resize((PW, round(pic.height * s)), Image.LANCZOS)
    top = 40
    bg.paste(big.crop((0, top, PW, top + H)), (W - PW, 0))
    # 絵と左の黒の境目をなじませる
    fade = Image.new("L", (W, H), 0)
    fd = ImageDraw.Draw(fade)
    for x in range(W - PW - 100, W - PW + 120):
        a = max(0, min(255, round(255 * (1 - (x - (W - PW - 100)) / 220))))
        fd.line([(x, 0), (x, H)], fill=a)
    bg.paste(Image.new("RGB", (W, H), BROWN), (0, 0), fade)
    d = ImageDraw.Draw(bg)
    shadow_text(d, (56, 70), "40.0℃に", font(FONT_B, 112), (255, 246, 230), 5)
    shadow_text(d, (56, 206), "して浴びろ", font(FONT_B, 112), GOLD, 5)
    d.text((60, 380), "赤と青の蛇口を回して、", font=font(FONT_B, 36), fill=(255, 246, 230))
    d.text((60, 428), "ちょうどいい湯加減を当てろ。", font=font(FONT_B, 36), fill=(255, 246, 230))
    d.text((60, 510), "ブラウザで遊べる無料ゲーム", font=font(FONT_R, 30), fill=(233, 201, 143))
    bg.save(os.path.join(OUT, "ogp.png"), optimize=True)


def make_icon():
    S = 180
    img = Image.new("RGB", (S, S), (176, 78, 40))
    d = ImageDraw.Draw(img)
    for y in range(S):   # 上から下へ、赤みを少し
        c = round(y / S * 40)
        d.line([(0, y), (S, y)], fill=(196 - c, 96 - c // 2, 52 - c // 3))
    d.rounded_rectangle([6, 6, S - 7, S - 7], radius=34, outline=(255, 226, 122), width=5)
    f = font(FONT_B, 82)
    w = d.textlength("40", font=f)
    d.text(((S - w) / 2, 26), "40", font=f, fill=(255, 246, 230), stroke_width=4, stroke_fill=(70, 30, 12))
    f2 = font(FONT_B, 44)
    w2 = d.textlength("℃", font=f2)
    d.text(((S - w2) / 2, 112), "℃", font=f2, fill=GOLD, stroke_width=3, stroke_fill=(70, 30, 12))
    img.save(os.path.join(OUT, "icon.png"), optimize=True)


make_ogp()
make_icon()
print("ok")
