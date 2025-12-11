from django.urls import path
from . import views

app_name = 'core'

urlpatterns = [
    path('', views.home, name='home'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('leaderboard/', views.leaderboard, name='leaderboard'),
    path('transactions/', views.my_transactions, name='transactions'),
    path('duo-verify/', views.duo_verify, name='duo_verify'),
    path('duo-callback/', views.duo_callback, name='duo_callback'),
    # API endpoints
    path('api/leaderboard/', views.api_leaderboard, name='api_leaderboard'),
    path('api/familias/', views.api_familia_rankings, name='api_familias'),
]