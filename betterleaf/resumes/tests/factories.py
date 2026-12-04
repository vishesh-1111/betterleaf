from factory import SubFactory
from factory.django import DjangoModelFactory

from betterleaf.resumes.models import Resume
from betterleaf.resumes.models import Workspace
from betterleaf.users.tests.factories import UserFactory


class WorkspaceFactory(DjangoModelFactory):
    class Meta:
        model = Workspace

    user = SubFactory(UserFactory)


class ResumeFactory(DjangoModelFactory):
    class Meta:
        model = Resume

    workspace = SubFactory(WorkspaceFactory)
    title = "cv"
    template = "jakes"
    main_tex = ""
