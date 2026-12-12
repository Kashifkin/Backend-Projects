from rest_framework import serializers

from .models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=100, trim_whitespace=True)
    email = serializers.EmailField(max_length=254)
    subject = serializers.CharField(max_length=150, trim_whitespace=True)
    message = serializers.CharField(max_length=5000, trim_whitespace=True)

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "subject", "message"]

    def validate_name(self, value):
        if not value:
            raise serializers.ValidationError("Please enter your name.")
        return value

    def validate_subject(self, value):
        if not value:
            raise serializers.ValidationError("Please enter a subject.")
        return value

    def validate_message(self, value):
        if not value:
            raise serializers.ValidationError("Please enter a message.")
        return value
