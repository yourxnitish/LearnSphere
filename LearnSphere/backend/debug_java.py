from services.code_executor import execute_code
import sys

print("Testing Java Execution...")
code = """
public class HelloWorld {
    public static void main(String[] args) {
        System.out.println("Hello from Java Debugger!");
    }
}
"""
try:
    result = execute_code(code, 'java')
    print("Result:", result)
except Exception as e:
    print("CRASHED:", e)
    import traceback
    traceback.print_exc()
