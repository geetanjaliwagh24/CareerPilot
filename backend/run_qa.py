import subprocess

def run_checks():
    print("Running Static Checks and Tests...")
    
    # 1. Run Flake8
    print("\n--- Running Flake8 ---")
    res = subprocess.run(["flake8", "app", "--max-line-length=120", "--ignore=E402,W503"], capture_output=True, text=True)
    if res.stdout:
        print(res.stdout)
    if res.returncode == 0:
        print("Flake8 passed.")
    else:
        print("Flake8 found issues.")
        
    # 2. Run Bandit (Security Check)
    print("\n--- Running Bandit ---")
    res = subprocess.run(["bandit", "-r", "app", "-ll", "-ii"], capture_output=True, text=True)
    if res.stdout:
        print(res.stdout)
    if res.returncode == 0:
        print("Bandit passed.")
    else:
        print("Bandit found issues.")

    # 3. Run Pytest
    print("\n--- Running Pytest ---")
    res = subprocess.run(["python", "-m", "pytest", "tests/", "-v", "--disable-warnings"], capture_output=True, text=True)
    print(res.stdout)
    if res.returncode == 0:
        print("Pytest passed.")
    else:
        print("Pytest found issues.")

if __name__ == "__main__":
    run_checks()
