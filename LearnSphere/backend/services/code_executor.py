import subprocess
import os
import re
import tempfile
import uuid

def extract_class_name_from_code(code):
    """ Extract the main class name from the provided Java code (without file) """
    match = re.search(r'public\s+class\s+([a-zA-Z_][a-zA-Z0-9_]*)', code)
    if match:
        return match.group(1)
    else:
        raise ValueError("No public class found in the Java code")

def execute_code(code, language):
    """ Execute the submitted code based on the selected language. """
    
    # Use system temp directory to avoid triggering Live Server reloads
    temp_dir = tempfile.gettempdir()
    unique_id = str(uuid.uuid4())[:8] # Short unique ID
    
    if language == 'python':
        filename = os.path.join(temp_dir, f'temp_script_{unique_id}.py')
    elif language == 'c':
        filename = os.path.join(temp_dir, f'temp_program_{unique_id}.c')
    elif language == 'cpp':
        filename = os.path.join(temp_dir, f'temp_program_{unique_id}.cpp')
    elif language == 'java':
        # Java needs specific filename matching class
        try:
            class_name = extract_class_name_from_code(code)
            filename = os.path.join(temp_dir, f"{class_name}.java")
        except:
             filename = os.path.join(temp_dir, f'Main_{unique_id}.java')
    elif language == 'javascript':
        filename = os.path.join(temp_dir, f'temp_script_{unique_id}.js')
    else:
        return {'output': '', 'error': 'Unsupported language'}

    # Write code to file
    with open(filename, 'w') as f:
        f.write(code)

    try:
        # Pass full path to runners
        if language == 'python':
            return run_python(filename)
        elif language == 'c':
            return run_c(filename)
        elif language == 'java':
            return run_java(filename)
        elif language == 'javascript':
            return run_javascript(filename)
        elif language == 'cpp':
            return run_cpp(filename)
    finally:
        # Cleanup code file (compiled files cleaned in specific runners)
        if os.path.exists(filename):
            try:
                os.remove(filename)
            except:
                pass

def run_python(code_file):
    try:
        result = subprocess.run(
            ['python', code_file],
            text=True,
            capture_output=True,
            timeout=5
        )
        return {'output': result.stdout, 'error': result.stderr}
    except subprocess.TimeoutExpired:
        return {'output': '', 'error': 'Execution timed out'}
    except Exception as e:
        return {'output': '', 'error': str(e)}

def run_c(code_file):
    # Output binary path
    exe_name = code_file.replace('.c', '')
    if os.name == 'nt':
        exe_name += '.exe'
        
    try:
        # Compile
        subprocess.run(['gcc', code_file, '-o', exe_name], check=True, capture_output=True, text=True)
        # Execute
        cmd = [exe_name]
        result = subprocess.run(
            cmd,
            text=True,
            capture_output=True,
            timeout=5
        )
        return {'output': result.stdout, 'error': result.stderr}
    except subprocess.TimeoutExpired:
        return {'output': '', 'error': 'Execution timed out'}
    except subprocess.CalledProcessError as e:
        return {'output': '', 'error': f"Compilation Failed:\n{e.stderr}"}
    except Exception as e:
        return {'output': '', 'error': str(e)}
    finally:
        # Cleanup binary
        if os.path.exists(exe_name):
            try:
                os.remove(exe_name)
            except:
                pass

def run_cpp(code_file):
    # Output binary path
    exe_name = code_file.replace('.cpp', '')
    if os.name == 'nt':
        exe_name += '.exe'

    try:
        # Compile
        subprocess.run(['g++', code_file, '-o', exe_name], check=True, capture_output=True, text=True)
        # Execute
        result = subprocess.run(
            [exe_name],
            text=True,
            capture_output=True,
            timeout=5
        )
        return {'output': result.stdout, 'error': result.stderr}
    except subprocess.TimeoutExpired:
        return {'output': '', 'error': 'Execution timed out'}
    except subprocess.CalledProcessError as e:
        return {'output': '', 'error': f"Compilation Failed:\n{e.stderr}"}
    except Exception as e:
        return {'output': '', 'error': str(e)}
    finally:
        if os.path.exists(exe_name):
             try:
                os.remove(exe_name)
             except:
                pass


def run_java(code_file):
    class_name = None
    try:
        # Read code to find class name (in case it wasn't public matching filename)
        with open(code_file, 'r') as f:
            content = f.read()
        
        # Try finding public class first, then any class with main
        match = re.search(r'public\s+class\s+([a-zA-Z_][a-zA-Z0-9_]*)', content)
        if match:
             class_name = match.group(1)
        else:
            # Try finding any class that might contain main
            match = re.search(r'class\s+([a-zA-Z_][a-zA-Z0-9_]*)', content)
            if match:
                class_name = match.group(1)
            else:
                # Fallback to filename if no class keyword found (unlikely for valid java)
                class_name = os.path.splitext(os.path.basename(code_file))[0]

        # Compile
        compile_result = subprocess.run(
            ['javac', code_file],
            text=True,
            capture_output=True,
            timeout=10
        )
        if compile_result.returncode != 0:
            return {'output': '', 'error': f"Compilation failed: {compile_result.stderr}"}
        
        # Execute with Classpath (-cp)
        # Directory of the source file
        source_dir = os.path.dirname(code_file)
        
        result = subprocess.run(
            ['java', '-cp', source_dir, class_name],
            text=True,
            capture_output=True,
            timeout=5
        )
        return {'output': result.stdout, 'error': result.stderr}
    
    except subprocess.TimeoutExpired:
        return {'output': '', 'error': 'Execution timed out'}
    except Exception as e:
        return {'output': '', 'error': str(e)}
    finally:
        # Cleanup .class file
        if class_name:
            source_dir = os.path.dirname(code_file)
            class_file_path = os.path.join(source_dir, f"{class_name}.class")
            if os.path.exists(class_file_path):
                try:
                    os.remove(class_file_path)
                except:
                    pass

def run_javascript(code_file):
    try:
        result = subprocess.run(
            ['node', code_file],
            text=True,
            capture_output=True,
            timeout=5
        )
        return {'output': result.stdout, 'error': result.stderr}
    except subprocess.TimeoutExpired:
        return {'output': '', 'error': 'Execution timed out'}
    except Exception as e:
        return {'output': '', 'error': str(e)}
