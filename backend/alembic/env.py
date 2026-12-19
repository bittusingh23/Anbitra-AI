
from logging.config import fileConfig

from alembic import context # type: ignore

from app.db.base import Base
from app.db.session import engine
from app.core.config import settings

# Import database models
from app.models.user import User  # pyright: ignore[reportUnusedImport]
from app.models.learning import LearningRecord  # pyright: ignore[reportUnusedImport]
from app.models.password_reset import PasswordReset  # pyright: ignore[reportUnknownVariableType, reportMissingImports, reportUnusedImport]

config = context.config # type: ignore

if config.config_file_name is not None: # type: ignore
    fileConfig(config.config_file_name) # type: ignore


target_metadata = Base.metadata


def run_migrations_offline():
    context.configure( # type: ignore
        url=settings.DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True
    )

    with context.begin_transaction(): # type: ignore
        context.run_migrations() # type: ignore


def run_migrations_online():
    with engine.connect() as connection:
        context.configure( # type: ignore
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True
        )

        with context.begin_transaction(): # type: ignore
            context.run_migrations() # type: ignore


if context.is_offline_mode(): # type: ignore
    run_migrations_offline()
else:
    run_migrations_online()
