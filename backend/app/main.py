from fastapi import FastAPI

from backend.app.core.config import get_settings

from backend.app.api.routes.tasks import router as tasks_router
from backend.app.api.routes.auth import router as auth_router
from backend.app.api.routes.projects import router as projects_router


settings = get_settings()


app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_DESCRIPTION,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
)


app.include_router(
    tasks_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    auth_router,
    prefix=settings.API_V1_PREFIX,
)

app.include_router(
    projects_router,
    prefix=settings.API_V1_PREFIX,
)


@app.get("/", tags=["Root"])
def root():
    return {
        "application": "TaskFlow",
        "version": settings.APP_VERSION,
        "message": "Bem-vindo à API TaskFlow",
    }


@app.get(
    f"{settings.API_V1_PREFIX}/health",
    tags=["Health"],
)
def health_check():
    return {
        "status": "healthy",
        "service": "taskflow-api",
    }
