"""
LZW (Lempel-Ziv-Welch) Compression Algorithm
Dictionary-based compression that builds a phrase dictionary on-the-fly.
"""


def lzw_compress(text):
    """
    Compress text using the LZW algorithm.
    Builds a dictionary of encountered substrings and outputs codes.
    Returns list of codes and the compressed size estimate in bytes.
    """
    if not text:
        return [], 0

    # Initialize dictionary with single-character strings (ASCII 0-255)
    dict_size = 256
    dictionary = {chr(i): i for i in range(dict_size)}

    output_codes = []
    current = ""

    for char in text:
        combined = current + char
        if combined in dictionary:
            current = combined
        else:
            # Output the code for current string
            output_codes.append(dictionary[current])
            # Add new entry to dictionary
            dictionary[combined] = dict_size
            dict_size += 1
            current = char

    # Output the code for the last string
    if current:
        output_codes.append(dictionary[current])

    # Estimate compressed size:
    # Each code needs ceil(log2(dict_size)) bits
    # We use 12 bits per code as a practical LZW standard
    bits_per_code = 12
    compressed_bits = len(output_codes) * bits_per_code
    compressed_bytes = (compressed_bits + 7) // 8

    return output_codes, compressed_bytes
