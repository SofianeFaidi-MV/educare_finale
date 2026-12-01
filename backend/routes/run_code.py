"""
Point d’entrée API du module d’exécution de code d’EDUCARE.
Permet la compilation, l’exécution et la validation de programmes soumis
par les apprenants dans différents langages de programmation.
"""

from fastapi import APIRouter
from pydantic import BaseModel
import subprocess
import tempfile
import os
import re

router = APIRouter()


class RunCodeRequest(BaseModel):
    code: str
    language: str
    stdin: str = ""


def prepare_java_code(code: str) -> str:
    code = code.strip()

    # Si l'étudiant a déjà écrit une vraie classe Main, on garde tel quel.
    if "class Main" in code:
        return code

    # Séparer les imports du reste.
    imports = "\n".join(re.findall(r"^import .+;$", code, flags=re.MULTILINE))
    body = re.sub(r"^import .+;$", "", code, flags=re.MULTILINE).strip()

    return f"""{imports}

public class Main {{
    public static void main(String[] args) {{
        {body}
    }}
}}
"""


@router.post("/code/run")
async def run_code(request: RunCodeRequest):
    language = request.language.lower().strip()

    with tempfile.TemporaryDirectory() as temp_dir:
        try:
            if language == "java":
                java_code = prepare_java_code(request.code)
                java_file = os.path.join(temp_dir, "Main.java")

                with open(java_file, "w", encoding="utf-8") as f:
                    f.write(java_code)

                compile_result = subprocess.run(
                    ["javac", java_file],
                    capture_output=True,
                    text=True,
                    timeout=30,
                )

                if compile_result.returncode != 0:
                    return {"output": compile_result.stderr}

                run_result = subprocess.run(
                    ["java", "-cp", temp_dir, "Main"],
                    input=request.stdin,
                    capture_output=True,
                    text=True,
                    timeout=5,
                )

                return {
                    "output": run_result.stdout
                    or run_result.stderr
                    or "Code exécuté sans affichage."
                }

            if language == "python":
                py_file = os.path.join(temp_dir, "main.py")

                with open(py_file, "w", encoding="utf-8") as f:
                    f.write(request.code)

                run_result = subprocess.run(
                    ["python", py_file],
                    input=request.stdin,
                    capture_output=True,
                    text=True,
                    timeout=5,
                )

                return {
                    "output": run_result.stdout
                    or run_result.stderr
                    or "Code exécuté sans affichage."
                }

            return {"output": "Langage exécuté directement dans le navigateur."}

        except subprocess.TimeoutExpired:
            return {
                "output": (
                    "⏱️ Le programme a pris trop de temps.\n"
                    "Vérifie s’il y a une boucle infinie ou une entrée Scanner manquante."
                )
            }

        except Exception as error:
            return {"output": f"Erreur d'exécution : {str(error)}"}