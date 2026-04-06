"""
Metrics Utility
Computes compression performance statistics for each algorithm.
"""
import time
from algorithms.huffman import huffman_compress
from algorithms.rle import rle_compress
from algorithms.lzw import lzw_compress


def compute_metrics(text):
    """
    Run all three compression algorithms on the input text
    and return a dictionary of performance metrics for each.
    """
    original_size = len(text.encode("utf-8"))  # Size in bytes

    results = {}

    # ── Huffman Coding ──────────────────────────────────────────────────────
    start = time.perf_counter()
    compressed_size_huffman, code_map = huffman_compress(text)
    elapsed_huffman = (time.perf_counter() - start) * 1000  # ms

    results["huffman"] = {
        "original_size": original_size,
        "compressed_size": compressed_size_huffman,
        "compression_ratio": round(original_size / compressed_size_huffman, 4)
            if compressed_size_huffman > 0 else 0,
        "space_savings": round(
            (1 - compressed_size_huffman / original_size) * 100, 2
        ) if original_size > 0 else 0,
        "execution_time_ms": round(elapsed_huffman, 4),
        "unique_chars": len(code_map),
    }

    # ── Run-Length Encoding ─────────────────────────────────────────────────
    start = time.perf_counter()
    encoded_str, compressed_size_rle = rle_compress(text)
    elapsed_rle = (time.perf_counter() - start) * 1000

    results["rle"] = {
        "original_size": original_size,
        "compressed_size": compressed_size_rle,
        "compression_ratio": round(original_size / compressed_size_rle, 4)
            if compressed_size_rle > 0 else 0,
        "space_savings": round(
            (1 - compressed_size_rle / original_size) * 100, 2
        ) if original_size > 0 else 0,
        "execution_time_ms": round(elapsed_rle, 4),
        "encoded_preview": encoded_str[:80] + ("..." if len(encoded_str) > 80 else ""),
    }

    # ── LZW ────────────────────────────────────────────────────────────────
    start = time.perf_counter()
    codes, compressed_size_lzw = lzw_compress(text)
    elapsed_lzw = (time.perf_counter() - start) * 1000

    results["lzw"] = {
        "original_size": original_size,
        "compressed_size": compressed_size_lzw,
        "compression_ratio": round(original_size / compressed_size_lzw, 4)
            if compressed_size_lzw > 0 else 0,
        "space_savings": round(
            (1 - compressed_size_lzw / original_size) * 100, 2
        ) if original_size > 0 else 0,
        "execution_time_ms": round(elapsed_lzw, 4),
        "total_codes": len(codes),
    }

    return results
