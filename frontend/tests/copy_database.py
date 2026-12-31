"""Copies one SQLite file over another, even while a server is using it.

Usage: python copy_database.py from.db to.db
"""

import sqlite3
import sys

source = sqlite3.connect(sys.argv[1])
target = sqlite3.connect(sys.argv[2])
source.backup(target)
target.close()
source.close()
