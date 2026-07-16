import sys
from PIL import Image

def remove_white_bg(img_path):
    img = Image.open(img_path).convert('RGBA')
    datas = img.getdata()

    newData = []
    for item in datas:
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            newData.append((255, 255, 255, 0))
        else:
            newData.append(item)

    img.putdata(newData)
    img.save(img_path, 'PNG')
    print('Processed:', img_path)

files = ['assets/cert_logo.png', 'assets/cert_mascot.png']
for f in files:
    try:
        remove_white_bg(f)
    except Exception as e:
        print('Failed to process', f, e)
