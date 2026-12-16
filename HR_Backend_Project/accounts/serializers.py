from django.contrib.auth.password_validation import validate_password

from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Used for viewing and updating the logged-in user's profile."""

    profile_picture = serializers.ImageField(
        required=False,
        allow_null=True,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "is_active",
            "profile_picture",
        ]
        read_only_fields = [
            "id",
            "role",
            "is_active",
        ]


class RegisterSerializer(serializers.ModelSerializer):
    """Used when someone creates an account through registration."""

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
        ]
        read_only_fields = ["id"]

    def validate_password(self, password):
        validate_password(password)
        return password

    def create(self, validated_data):
        password = validated_data.pop("password")

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        return user


class AdminUserSerializer(serializers.ModelSerializer):
    """Used by HR and administrators to manage user accounts."""

    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8,
        trim_whitespace=False,
    )

    profile_picture = serializers.ImageField(
        required=False,
        allow_null=True,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "password",
            "is_active",
            "profile_picture",
        ]
        read_only_fields = ["id"]

    def validate_password(self, password):
        validate_password(password, user=self.instance)
        return password

    def create(self, validated_data):
        password = validated_data.pop("password", None)

        if not password:
            raise serializers.ValidationError({
                "password": "A password is required when creating an account."
            })

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        # Update the fields supplied in the request.
        for field, value in validated_data.items():
            setattr(instance, field, value)

        # Change the password only if a new one was provided.
        if password:
            instance.set_password(password)

        instance.save()
        return instance