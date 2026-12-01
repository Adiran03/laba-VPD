cmake_minimum_required(VERSION 3.20)
project(VPD_Lab2 LANGUAGES C)

add_executable(vpd_lab2 main.c device.c timer.c)
set_target_properties(vpd_lab2 PROPERTIES C_STANDARD 17 C_STANDARD_REQUIRED YES C_EXTENSIONS NO)
if(CMAKE_C_COMPILER_ID MATCHES "GNU|Clang")
    target_compile_options(vpd_lab2 PRIVATE -Wall -Wextra -Wpedantic)
endif()
