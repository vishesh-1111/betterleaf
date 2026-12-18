from django.urls import path

from betterleaf.resumes.views import CompilePreviewView
from betterleaf.resumes.views import UploadPdfView
from betterleaf.resumes.views import UploadStatusView
from betterleaf.resumes.views import UserStatusView
from betterleaf.resumes.views import WorkspaceView

app_name = "resumes"
urlpatterns = [
    path("workspace/", WorkspaceView.as_view(), name="workspace"),
    path("user-status/", UserStatusView.as_view(), name="user-status"),
    path("compile-preview/", CompilePreviewView.as_view(), name="compile-preview"),
    path("upload-pdf/", UploadPdfView.as_view(), name="upload-pdf"),
    path(
        "upload-pdf/<str:task_id>/status/",
        UploadStatusView.as_view(),
        name="upload-status",
    ),
]
