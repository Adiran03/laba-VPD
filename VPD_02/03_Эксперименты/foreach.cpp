#include <iostream>

int main()
{
    const int values[] = {3, 0, 4};
    for (const auto value : values) {
        std::cout << value << '\n';
    }
}
