from services.code_executor import execute_code
import os

print("Testing Python Execution...")
res_py = execute_code('print("Hello from Python")', 'python')
print("Python Result:", res_py)

print("\nTesting Unknown Language...")
res_bad = execute_code('print("Hello")', 'ruby')
print("Unknown Result:", res_bad)
