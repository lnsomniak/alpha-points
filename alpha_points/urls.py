from django.contrib import admin
from django.urls import path, include
from django.contrib.auth import views as auth_views
from core.views import login_view

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('core.urls')),
    path('login/', login_view, name='login'),
    path('logout/', auth_views.LogoutView.as_view(next_page='/', http_method_names=['get', 'post']), name='logout'),
]