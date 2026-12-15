#include <stdio.h>
#include <string.h>
#ifdef _WIN32
#include <windows.h>
#endif

static void dump_bytes(const char *text, size_t object_size)
{
    size_t length = strlen(text);
    printf("%s | strlen = %zu | sizeof = %zu | bytes:", text, length, object_size);
    for (size_t i = 0; i < length; ++i)
        printf(" %02X", (unsigned int)(unsigned char)text[i]);
    puts(" | terminator: 00");
}

int main(void)
{
#ifdef _WIN32
    SetConsoleOutputCP(CP_UTF8);
#endif
    char ascii[] = "Hello";
    char russian[] = "Привет";
    char hedgehog[] = "ёж";
    char chinese[] = "大学";
    char emoji[] = "🙂";

    dump_bytes(ascii, sizeof(ascii));
    dump_bytes(russian, sizeof(russian));
    dump_bytes(hedgehog, sizeof(hedgehog));
    dump_bytes(chinese, sizeof(chinese));
    dump_bytes(emoji, sizeof(emoji));
    return 0;
}
