"""
Image Compression Analysis (Lossless only)
Analyzes PNG (lossless), BMP→PNG, and raw pixel RLE on uploaded images.
All methods are lossless — no image quality is degraded.
"""
import io
import time
import struct
import zlib
from PIL import Image


def get_raw_size(img: Image.Image) -> int:
    """Raw uncompressed pixel data size in bytes."""
    return img.width * img.height * len(img.getbands())


def analyze_png_lossless(img: Image.Image):
    """
    PNG with maximum zlib compression (level 9).
    PNG is always lossless.
    """
    start = time.perf_counter()
    buf = io.BytesIO()
    # Save as PNG with maximum compression
    img.save(buf, format="PNG", optimize=True, compress_level=9)
    elapsed = (time.perf_counter() - start) * 1000
    compressed_size = buf.tell()
    return compressed_size, round(elapsed, 4)


def analyze_rle_pixels(img: Image.Image):
    """
    Pixel-level Run-Length Encoding on raw image bytes.
    Lossless: encodes runs of identical byte values.
    """
    start = time.perf_counter()
    raw = img.tobytes()

    encoded = []
    i = 0
    n = len(raw)
    while i < n:
        val = raw[i]
        count = 1
        while i + count < n and raw[i + count] == val and count < 255:
            count += 1
        encoded.append(count)
        encoded.append(val)
        i += count

    elapsed = (time.perf_counter() - start) * 1000
    compressed_size = len(encoded)
    return compressed_size, round(elapsed, 4)


def analyze_deflate(img: Image.Image):
    """
    Raw DEFLATE (zlib) compression on pixel data — lossless.
    """
    start = time.perf_counter()
    raw = img.tobytes()
    compressed = zlib.compress(raw, level=9)
    elapsed = (time.perf_counter() - start) * 1000
    return len(compressed), round(elapsed, 4)


def analyze_image(file_bytes: bytes, filename: str) -> dict:
    """
    Run all lossless compression methods on an uploaded image.
    Returns metrics dict.
    """
    img = Image.open(io.BytesIO(file_bytes))
    # Convert to RGB if needed (removes alpha for uniform analysis)
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")

    original_size = len(file_bytes)       # uploaded file size
    raw_size = get_raw_size(img)          # uncompressed pixel size

    results = {}

    # ── PNG Lossless ──────────────────────────────────────────────
    png_size, png_time = analyze_png_lossless(img)
    results["png_lossless"] = {
        "method": "PNG (Lossless)",
        "original_size": raw_size,
        "compressed_size": png_size,
        "compression_ratio": round(raw_size / png_size, 4) if png_size else 0,
        "space_savings": round((1 - png_size / raw_size) * 100, 2) if raw_size else 0,
        "execution_time_ms": png_time,
        "lossless": True,
    }

    # ── Pixel RLE ─────────────────────────────────────────────────
    rle_size, rle_time = analyze_rle_pixels(img)
    results["pixel_rle"] = {
        "method": "Pixel RLE",
        "original_size": raw_size,
        "compressed_size": rle_size,
        "compression_ratio": round(raw_size / rle_size, 4) if rle_size else 0,
        "space_savings": round((1 - rle_size / raw_size) * 100, 2) if raw_size else 0,
        "execution_time_ms": rle_time,
        "lossless": True,
    }

    # ── DEFLATE ───────────────────────────────────────────────────
    deflate_size, deflate_time = analyze_deflate(img)
    results["deflate"] = {
        "method": "DEFLATE (zlib)",
        "original_size": raw_size,
        "compressed_size": deflate_size,
        "compression_ratio": round(raw_size / deflate_size, 4) if deflate_size else 0,
        "space_savings": round((1 - deflate_size / raw_size) * 100, 2) if raw_size else 0,
        "execution_time_ms": deflate_time,
        "lossless": True,
    }

    return {
        "algorithms": results,
        "image_info": {
            "width": img.width,
            "height": img.height,
            "mode": img.mode,
            "uploaded_size": original_size,
            "raw_pixel_size": raw_size,
            "filename": filename,
        }
    }
