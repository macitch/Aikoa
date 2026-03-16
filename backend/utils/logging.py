import logging
from logging import StreamHandler
from colorlog import ColoredFormatter
import os

# Basic log level
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()
LOG_FORMAT = "%(log_color)s[%(levelname)s] %(asctime)s - %(message)s"

# Create console handler with color formatter
stream_handler = StreamHandler()
stream_formatter = ColoredFormatter(LOG_FORMAT)
stream_handler.setFormatter(stream_formatter)

# Get logger
logger = logging.getLogger("aioka")
logger.setLevel(LOG_LEVEL)
logger.addHandler(stream_handler)
logger.propagate = False  # Prevent duplicate logs in Uvicorn

# Optional: Enable file logging
ENABLE_FILE_LOG = os.getenv("LOG_TO_FILE", "false").lower() == "true"
if ENABLE_FILE_LOG:
    from logging.handlers import RotatingFileHandler
    file_handler = RotatingFileHandler("logs/aioka.log", maxBytes=10_000_000, backupCount=3)
    file_formatter = logging.Formatter("[%(levelname)s] %(asctime)s - %(message)s")
    file_handler.setFormatter(file_formatter)
    logger.addHandler(file_handler)
