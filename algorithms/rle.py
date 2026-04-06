"""
Run-Length Encoding (RLE) Compression Algorithm
Encodes consecutive repeated characters as (count, character) pairs.
"""


def rle_compress(text):
    """
    Compress text using Run-Length Encoding.
    Consecutive repeated characters become: count + character.
    Returns the encoded string and its byte size.
    """
    if not text:
        return "", 0

    encoded = []
    i = 0

    while i < len(text):
        char = text[i]
        count = 1

        # Count consecutive identical characters
        while i + count < len(text) and text[i + count] == char:
            count += 1

        # Only encode count if > 1 to avoid expansion for unique chars
        if count > 1:
            encoded.append(f"{count}{char}")
        else:
            encoded.append(char)

        i += count

    encoded_str = "".join(encoded)

    # Size in bytes (UTF-8 encoding)
    compressed_size = len(encoded_str.encode("utf-8"))

    return encoded_str, compressed_size
