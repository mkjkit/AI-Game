"""CSV parsing, header validation and batch import orchestration."""

import csv
import io

from django.contrib.auth import get_user_model

from .student_import_row_service import _import_student_row


REQUIRED_COLUMNS = (
    "admission_id",
    "academic_session",
    "class",
    "section",
    "student_first_name",
    "parent_name",
    "parent_phone",
)


class StudentCSVImportError(Exception):
    """A CSV-level validation error suitable for an HTTP 400 response."""

    def __init__(self, detail, extra=None):
        super().__init__(detail)
        self.detail = detail
        self.extra = extra or {}


def _normalize_row(row):
    return {
        (key or "").strip().lower(): (value or "").strip()
        for key, value in row.items()
        if key is not None
    }


def import_students_from_csv(school, uploaded_file):
    """Validate a CSV and import each student, enrollment and parent link."""
    try:
        content = uploaded_file.read().decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(content))
    except (UnicodeDecodeError, csv.Error) as exc:
        raise StudentCSVImportError(
            "Unable to read CSV. Please save it as UTF-8 CSV."
        ) from exc

    if not reader.fieldnames:
        raise StudentCSVImportError("CSV file has no header row.")

    reader.fieldnames = [
        (field or "").strip().lower()
        for field in reader.fieldnames
    ]
    missing = [
        column for column in REQUIRED_COLUMNS
        if column not in reader.fieldnames
    ]
    if missing:
        raise StudentCSVImportError(
            "Missing required columns.",
            extra={"columns": missing},
        )

    User = get_user_model()
    results = []
    credentials = []
    successful = 0
    failed = 0

    for row_number, raw_row in enumerate(reader, start=2):
        row = _normalize_row(raw_row)
        try:
            imported = _import_student_row(User, school, row)
            successful += 1
            imported["result"]["row"] = row_number
            credentials.append(imported["credential"])
            results.append(imported["result"])
        except Exception as exc:
            failed += 1
            results.append({
                "row": row_number,
                "status": "FAILED",
                "error": str(exc),
            })

    return {
        "message": "CSV import completed.",
        "school": school.name,
        "total_rows": successful + failed,
        "successful": successful,
        "failed": failed,
        "results": results,
        "credentials": credentials,
    }

