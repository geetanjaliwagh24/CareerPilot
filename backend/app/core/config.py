from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "PlaceSync"
    SECRET_KEY: str = "generate-a-secure-random-string-here"  # In prod, read from env
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    DATABASE_URL: str = "postgresql://placesync:postgres@localhost:5432/placesync_db"

    class Config:
        env_file = ".env"

settings = Settings()
