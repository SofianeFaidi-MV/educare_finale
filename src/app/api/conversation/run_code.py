from fastapi import APIRouter
from pydantic import BaseModel
import subprocess
import tempfile
import os

router = APIRouter()

class RunRequest(BaseModel):
    code: str
    language: str

@router.post("/run")
def run_code(req: RunRequest):

    if req.language != "java":
        return {"output": "Langage non supporté"}

    with tempfile.TemporaryDirectory() as temp_dir:

        java_file = os.path.join(temp_dir, "Main.java")

        with open(java_file, "w", encoding="utf-8") as f:
            f.write(req.code)

        compile_result = subprocess.run(
            ["javac", java_file],
            capture_output=True,
            text=True
        )

        if compile_result.returncode != 0:
            return {
                "output": compile_result.stderr
            }

        run_result = subprocess.run(
            ["java", "-cp", temp_dir, "Main"],
            capture_output=True,
            text=True
        )

        return {
            "output": run_result.stdout or run_result.stderr
        }