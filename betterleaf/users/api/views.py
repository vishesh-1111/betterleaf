from django.middleware.csrf import get_token
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.decorators import api_view
from rest_framework.decorators import permission_classes
from rest_framework.mixins import ListModelMixin
from rest_framework.mixins import RetrieveModelMixin
from rest_framework.mixins import UpdateModelMixin
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.viewsets import GenericViewSet

from betterleaf.users.models import User

from .serializers import UserSerializer


class UserViewSet(RetrieveModelMixin, ListModelMixin, UpdateModelMixin, GenericViewSet):
    serializer_class = UserSerializer
    queryset = User.objects.all()
    lookup_field = "pk"

    def get_queryset(self, *args, **kwargs):
        assert isinstance(self.request.user.id, int)
        return self.queryset.filter(id=self.request.user.id)

    @action(detail=False)
    def me(self, request):
        serializer = UserSerializer(request.user, context={"request": request})
        return Response(status=status.HTTP_200_OK, data=serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def auth_status(request):
    """Report whether the current session (if any) is authenticated.

    Always returns 200; the frontend uses this to decide whether to proceed
    with an authenticated action or kick off the Google OAuth flow. Also sets
    the ``csrftoken`` cookie so the SPA can echo it back on unsafe methods.
    """
    get_token(request)
    if not request.user.is_authenticated:
        return Response({"authenticated": False})

    return Response(
        {
            "authenticated": True,
            # The browser uses this stable primary key as its PostHog distinct id.
            "user_id": str(request.user.pk),
            # These are person properties, never event properties.
            "email": request.user.email,
            "name": request.user.name or None,
        },
    )
