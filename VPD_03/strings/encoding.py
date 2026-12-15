SAMPLES = ("Hello", "Привет", "ёж", "大学", "🙂")


def main():
    for text in SAMPLES:
        print(f"TEXT: {text}")
        for encoding in ("utf-8", "utf-32-le", "utf-32-be"):
            data = text.encode(encoding)
            print(f"{encoding:10} {data.hex(' ')} | {len(data)} bytes")
        print()

    text = "大学"
    for encoding in ("utf-32", "utf-32-le", "utf-32-be"):
        print(f"{encoding}: {text.encode(encoding).hex(' ')}")

    data = bytes([0xB8])
    print("B8 as Windows-1251:", data.decode("cp1251"))
    try:
        print(data.decode("utf-8"))
    except UnicodeDecodeError as error:
        print("UTF-8 error:", error)

    for encoding in ("cp1251", "utf-8", "utf-32-le"):
        print(f"ё {encoding}: {'ё'.encode(encoding).hex(' ')}")

    cyrillic = "М3О-304БВ-26"
    mixed = "M3O-304БВ-26"
    for group in (cyrillic, mixed):
        print(group, " ".join(f"{letter}=U+{ord(letter):04X}" for letter in group[:3]))
    print("Equal:", cyrillic == mixed)
    assert cyrillic != mixed

    студент = 304
    学生 = 7
    print(f"Python: {студент} + {学生} = {студент + 学生}")


if __name__ == "__main__":
    main()
