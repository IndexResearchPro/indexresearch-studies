from pathlib import Path
import subprocess
import sys


if __name__ == '__main__':
    script = Path(__file__).with_name('calculate.mjs')
    sys.exit(subprocess.run(['node', str(script), *sys.argv[1:]], check=False).returncode)
