
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import JobOpeningViewSet, CandidateApplicationViewSet
from .public_views import PublicJobListView, PublicJobApplicationView

router = DefaultRouter()
router.register("jobs", JobOpeningViewSet, basename="job-opening")
router.register(
    "applications",
    CandidateApplicationViewSet,
    basename="candidate-application",
)

urlpatterns = [
    path("", include(router.urls)),
    path("public/jobs/", PublicJobListView.as_view(), name="public-job-list"),
    path(
        "public/apply/",
        PublicJobApplicationView.as_view(),
        name="public-job-apply",
    ),
]
