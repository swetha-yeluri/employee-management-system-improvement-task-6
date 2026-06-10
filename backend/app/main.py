"""Application factory: builds the FastAPI app, wires middleware, registers
routers, creates tables, and seeds initial data on startup.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config.settings import settings
from app.database.connection import Base, engine
from app.database.seed import seed_database
from app.routes import (
    analytics_routes,
    audit_routes,
    auth_routes,
    department_routes,
    employee_routes,
    report_routes,
    role_request_routes,
    invitation_routes,
    member_routes,
    reactivation_routes,
)

import app.models  # noqa: F401  (register tables on Base)


def create_app() -> FastAPI:
    app = FastAPI(title=settings.PROJECT_NAME, version=settings.API_VERSION)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(auth_routes.router)
    app.include_router(employee_routes.router)
    app.include_router(department_routes.router)
    app.include_router(report_routes.router)
    app.include_router(role_request_routes.router)
    app.include_router(analytics_routes.router)
    app.include_router(audit_routes.router)
    app.include_router(invitation_routes.router)
    app.include_router(member_routes.router)
    app.include_router(reactivation_routes.router)

    @app.on_event("startup")
    def on_startup() -> None:
        Base.metadata.create_all(bind=engine)
        seed_database()

    @app.get("/", tags=["Health"])
    def health() -> dict:
        api_paths = sorted({r.path for r in app.routes if getattr(r, "path", "").startswith("/api")})
        return {
            "status": "ok",
            "service": settings.PROJECT_NAME,
            "improvement_6": any("/api/invitations" in p for p in api_paths),
            "api_routes": api_paths,
        }

    return app


app = create_app()
