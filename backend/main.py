from dotenv import load_dotenv
from routes.run_code import router as run_code_router
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.chat import router as chat_router
from routes.learning import router as learning_router

app = FastAPI(title="EduCare Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router)
app.include_router(run_code_router)
app.include_router(
    learning_router,
    prefix="/learning",
    tags=["Learning"],
)


@app.get("/")
async def root():
    return {"status": "EduCare Backend running"}