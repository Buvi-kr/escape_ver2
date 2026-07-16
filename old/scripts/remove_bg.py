import sys
from PIL import Image

def remove_white_bg(img_path):
    img = Image.open(img_path).convert('RGBA')
    datas = img.getdata()

    newData = []
    for item in datas:
        # Check if the pixel is white or close to white
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            newData.append((255, 255, 255, 0)) # Transparent
        else:
            newData.append(item)

    img.putdata(newData)
    img.save(img_path, 'PNG')
    print('Processed:', img_path)

files = ['assets/doggy_smile.png', 'assets/doggy_serious.png', 'assets/doggy_surprised.png', 'assets/doggy_angry.png', 'assets/labby_happy.png']
for f in files:
    try:
        remove_white_bg(f)
    except Exception as e:
        print('Failed to process', f, e)
