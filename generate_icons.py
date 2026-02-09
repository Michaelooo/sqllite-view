#!/usr/bin/env python3
"""
SQLite Viewer Icon Generator
生成各种尺寸的应用图标
"""

import struct
import zlib
import os

def write_png(buf, width, height):
    """Simple PNG writer"""
    def chunk(name, data):
        return struct.pack('>I', len(data)) + name + data + struct.pack('>I', zlib.crc32(name + data) & 0xffffffff)

    chunks = [chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))]

    # Create pixel data - gradient background
    pixels = []
    for y in range(height):
        row = [0]  # filter type
        for x in range(width):
            # Gradient from blue to purple
            r = int(59 + (139 - 59) * ((x + y) / (width + height)))
            g = int(130 + (92 - 130) * ((x + y) / (width + height)))
            b = int(246 + (246 - 246) * ((x + y) / (width + height)))
            row.extend([r, g, b, 255])
        pixels.extend(row)

    # Simple compress
    raw = bytes(pixels)
    compressed = zlib.compress(raw)

    chunks.append(chunk(b'IDAT', compressed))
    chunks.append(chunk(b'IEND', b''))

    png_data = b'\x89PNG\r\n\x1a\n' + b''.join(chunks)
    return png_data

# Create icons directory
icons_dir = "/Users/chengpengfei/Documents/code/sqllite-view/src-tauri/icons"
os.makedirs(icons_dir, exist_ok=True)

# Generate different sizes
sizes = [
    ('32x32.png', 32, 32),
    ('128x128.png', 128, 128),
    ('128x128@2x.png', 256, 256),
    ('icon.png', 1024, 1024)
]

for filename, width, height in sizes:
    png_data = write_png(None, width, height)
    filepath = os.path.join(icons_dir, filename)
    with open(filepath, 'wb') as f:
        f.write(png_data)
    print(f'Generated {filepath}')
