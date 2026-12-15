#include <stdio.h>
#include <string.h>

int main(void)
{
    char text[] = "Hello";
    size_t length = strlen(text);
    printf("Text: %s\nsizeof(text): %zu\nstrlen(text): %zu\n",
           text, sizeof(text), length);
    for (size_t i = 0; i < sizeof(text); ++i) {
        unsigned int byte = (unsigned char)text[i];
        if (i == length)
            printf("[%zu] \\0 -> %u -> 0x%02X\n", i, byte, byte);
        else
            printf("[%zu] %c -> %u -> 0x%02X\n", i, text[i], byte, byte);
    }
    return 0;
}
