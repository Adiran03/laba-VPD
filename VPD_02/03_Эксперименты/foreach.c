#include <stdio.h>

int main(void)
{
    const int values[] = {3, 0, 4};
    for (size_t i = 0; i < sizeof values / sizeof values[0]; ++i) {
        printf("%d\n", values[i]);
    }
    return 0;
}
