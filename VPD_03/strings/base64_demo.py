import base64


def main():
    text = "大学"
    utf8 = text.encode("utf-8")
    encoded = base64.b64encode(utf8).decode("ascii")
    restored_bytes = base64.b64decode(encoded, validate=True)
    restored_text = restored_bytes.decode("utf-8")
    assert restored_bytes == utf8 and restored_text == text

    print("Text:", text)
    print("UTF-8 bytes:", utf8.hex(" "), f"({len(utf8)} bytes)")
    print("Base64:", encoded, f"({len(encoded)} ASCII characters)")
    print("Decoded bytes:", restored_bytes.hex(" "))
    print("Decoded text:", restored_text)

    for data in (b"A", b"AB", b"ABC"):
        representation = base64.b64encode(data).decode("ascii")
        expected_length = 4 * ((len(data) + 2) // 3)
        assert len(representation) == expected_length
        print(f"{data!r} -> {representation} ({expected_length} characters)")

    raw = bytes([251, 255, 239, 1, 2])
    standard = base64.b64encode(raw).decode("ascii")
    url_safe = base64.urlsafe_b64encode(raw).decode("ascii")
    print("Standard:", standard)
    print("URL-safe:", url_safe)
    assert base64.urlsafe_b64decode(url_safe) == raw


if __name__ == "__main__":
    main()
