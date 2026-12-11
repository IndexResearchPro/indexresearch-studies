"""Run the frozen reference calculation with Node.js."""
from pathlib import Path
import subprocess

if __name__ == '__main__':
    subprocess.run(['node', str(Path(__file__).with_name('calculate.mjs'))], check=True)
