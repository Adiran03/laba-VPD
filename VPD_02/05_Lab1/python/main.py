"""Console variant of the Lab 1 exercise."""
import sys

sys.stdout.reconfigure(encoding="utf-8")

name_ru = "Чнваня Адриан"
name_en = "Adrian Chnvanya"
number = 29
group = "М03-104БВ-26"
student_id = f"{group}/{number:02d}"

print(f"Hello to 304 from {name_en}, number {number}, group {group}!")
print(f"Привет, 304! Это {name_ru}, номер {number}, группа {group}!")
print(f"Student ID: {student_id} | Language: Python | Control: {304 * number}")
