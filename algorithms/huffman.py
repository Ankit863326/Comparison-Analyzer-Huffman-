"""
Huffman Coding Compression Algorithm
Uses a priority queue (min-heap) to build an optimal prefix-free binary tree.
"""
import heapq
from collections import Counter


class HuffmanNode:
    """Node in the Huffman binary tree."""
    def __init__(self, char, freq):
        self.char = char
        self.freq = freq
        self.left = None
        self.right = None

    # Comparison operators for the min-heap
    def __lt__(self, other):
        return self.freq < other.freq

    def __eq__(self, other):
        return self.freq == other.freq


def build_frequency_table(text):
    """Count frequency of each character in the text."""
    return Counter(text)


def build_huffman_tree(freq_table):
    """Build the Huffman tree from a frequency table."""
    heap = [HuffmanNode(char, freq) for char, freq in freq_table.items()]
    heapq.heapify(heap)

    # Edge case: single unique character
    if len(heap) == 1:
        node = heapq.heappop(heap)
        root = HuffmanNode(None, node.freq)
        root.left = node
        heapq.heappush(heap, root)

    while len(heap) > 1:
        left = heapq.heappop(heap)
        right = heapq.heappop(heap)
        merged = HuffmanNode(None, left.freq + right.freq)
        merged.left = left
        merged.right = right
        heapq.heappush(heap, merged)

    return heap[0] if heap else None


def generate_codes(node, prefix="", code_map=None):
    """Recursively generate binary codes for each character."""
    if code_map is None:
        code_map = {}

    if node is None:
        return code_map

    if node.char is not None:
        code_map[node.char] = prefix if prefix else "0"
        return code_map

    generate_codes(node.left, prefix + "0", code_map)
    generate_codes(node.right, prefix + "1", code_map)
    return code_map


def huffman_compress(text):
    """
    Compress text using Huffman Coding.
    Returns compressed size in bits (conceptual) and the code map.
    """
    if not text:
        return 0, {}

    freq_table = build_frequency_table(text)
    root = build_huffman_tree(freq_table)
    code_map = generate_codes(root)

    # Total bits needed to encode the text
    compressed_bits = sum(len(code_map[char]) for char in text)

    # Compressed size in bytes (ceiling division)
    compressed_bytes = (compressed_bits + 7) // 8

    return compressed_bytes, code_map
