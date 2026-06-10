"""Importing the models registers every table on the shared Base before
create_all() runs.
"""
from app.models.audit_log_model import AuditLog
from app.models.company_model import Company
from app.models.department_model import Department
from app.models.employee_model import Employee
from app.models.invitation_model import Invitation
from app.models.reactivation_request_model import ReactivationRequest
from app.models.role_request_model import RoleRequest
from app.models.user_model import User

__all__ = [
    "AuditLog", "Company", "Department", "Employee", "Invitation",
    "ReactivationRequest", "RoleRequest", "User",
]
