from . import config
import logging
import os

exception_logger = logging.getLogger(__name__)
exception_logger.setLevel(logging.ERROR)

exception_log_file = os.path.join(config.logging_dir, config.exception_log_file)
exception_log_handler = logging.FileHandler(exception_log_file)
exception_logger.addHandler(exception_log_handler)