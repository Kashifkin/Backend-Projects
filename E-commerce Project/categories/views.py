from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import *

from .models import *
from .serializers import *


class CategoryView(viewsets.ModelViewSet):
    queryset  = Category.objects.all()
    serializer_class = CategoriesSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
    
    
    