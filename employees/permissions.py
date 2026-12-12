from rest_framework.permissions import BasePermission, SAFE_METHODS


class EmployeeRecordPermission(BasePermission):
 
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        role = getattr(user, "role", None)
        action = getattr(view, "action", None)

        if role == "ADMIN":
            return action in {"list", "retrieve", "create", "update", "partial_update", "destroy"}
        if role == "HR":
            return action in {"list", "retrieve", "create", "update", "partial_update"}
        if role == "EMPLOYEE":
            return action in {"list", "retrieve", "partial_update"}
        return False

    def has_object_permission(self, request, view, obj):
        role = getattr(request.user, "role", None)
        if role == "ADMIN":
            return True
        if role == "HR":
            return view.action != "destroy"
        if role == "EMPLOYEE":
            return (
                obj.user_id == request.user.id
                and view.action in {"retrieve", "partial_update"}
            )
        return False


class DepartmentPermission(BasePermission):
  
    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        role = getattr(user, "role", None)

        if request.method in SAFE_METHODS:
            return role in {"ADMIN", "HR", "EMPLOYEE"}
        if view.action == "destroy":
            return role == "ADMIN"
        return role in {"ADMIN", "HR"}

    def has_object_permission(self, request, view, obj):
        return self.has_permission(request, view)
