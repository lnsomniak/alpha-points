from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import authenticate, login as auth_login
from django.contrib.auth.forms import AuthenticationForm
from django.db.models import Sum
from django.http import JsonResponse
from django.conf import settings
from .models import Student, Familia, PointTransaction, Event, PointRubric
from .duo_auth import create_auth_url, exchange_code
import secrets

def login_view(request):
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            # Store user ID in session for Duo verification
            request.session['pre_duo_user_id'] = user.id
            return redirect('core:duo_verify')
    else:
        form = AuthenticationForm()
    
    return render(request, 'core/login.html', {'form': form})

def duo_verify(request):
    user_id = request.session.get('pre_duo_user_id')
    if not user_id:
        return redirect('login')
    
    user = Student.objects.get(id=user_id)
    
    state = secrets.token_urlsafe(32)
    request.session['duo_state'] = state
    
    from .duo_auth import create_auth_url
    auth_url = create_auth_url(user.username, state)
    
    return redirect(auth_url)

def duo_callback(request):
    user_id = request.session.get('pre_duo_user_id')
    state = request.session.get('duo_state')
    
    if not user_id or not state:
        return redirect('login')
    
    # Verify state matches
    if request.GET.get('state') != state:
        return redirect('login')
    code = request.GET.get('duo_code')
    user = Student.objects.get(id=user_id)
    from .duo_auth import exchange_code
    try:
        result = exchange_code(code, user.username)
        if result:
            auth_login(request, user)
            del request.session['pre_duo_user_id']
            del request.session['duo_state']
            return redirect('core:dashboard')
    except Exception as e:
        print(f"Duo error: {e}")
        
    return redirect('login')
    
# if it's an error 500 it's this function right here JUST KNOW. 
def home(request):
    if 'duo_code' in request.GET and 'state' in request.GET:
        return duo_callback(request)
    
    top_students = Student.objects.filter(
        is_official_member=True
    ).order_by('-total_points')[:10]
    
    familias = Familia.objects.all()
    familia_rankings = sorted(familias, key=lambda f: f.total_points, reverse=True)
    
    context = {
        'top_students': top_students,
        'familia_rankings': familia_rankings,
        'total_members': Student.objects.filter(is_official_member=True).count(),
        'total_points': Student.objects.filter(is_official_member=True).aggregate(
            total=Sum('total_points')
        )['total'] or 0,
    }
    return render(request, 'core/home.html', context)


@login_required
def dashboard(request):
    user = request.user
    
    # Get user's transactions with more context
    transactions = PointTransaction.objects.filter(student=user).order_by('-created_at')[:10]
    
    # Get user's rank
    rank = user.rank
    total_members = Student.objects.filter(is_official_member=True).count()
    
    # Get familia info
    familia_members = []
    if user.familia:
        familia_members = Student.objects.filter(
            familia=user.familia,
            is_official_member=True
        ).order_by('-total_points')[:5]
    
    # Milestone status
    current_milestone, next_milestone, points_to_next = user.get_milestone_status()
    
    # Get activity streak data (last 16 weeks like ColorStack)
    streak_data = user.get_activity_streak(16)
    current_streak = user.get_current_streak()
    
    # Get points rubric for sidebar
    rubric_items = PointRubric.objects.filter(is_active=True).order_by('category', 'order')
    
    # Group rubric by category
    from itertools import groupby
    rubric_by_category = {}
    for item in rubric_items:
        cat = item.get_category_display()
        if cat not in rubric_by_category:
            rubric_by_category[cat] = []
        rubric_by_category[cat].append(item)
    
    # Calculate stats
    events_attended = PointTransaction.objects.filter(student=user, category='event').count()
    
    context = {
        'transactions': transactions,
        'rank': rank,
        'total_members': total_members,
        'familia_members': familia_members,
        'current_milestone': current_milestone,
        'next_milestone': next_milestone,
        'points_to_next': points_to_next,
        'streak_data': streak_data,
        'current_streak': current_streak,
        'rubric_by_category': rubric_by_category,
        'events_attended': events_attended,
    }
    return render(request, 'core/dashboard.html', context)


@login_required
def leaderboard(request):
    students = Student.objects.filter(
        is_official_member=True
    ).order_by('-total_points')
    
    familias = Familia.objects.all()
    familia_rankings = sorted(familias, key=lambda f: f.total_points, reverse=True)
    
    context = {
        'students': students,
        'familia_rankings': familia_rankings,
    }
    return render(request, 'core/leaderboard.html', context)


@login_required
def my_transactions(request):
    transactions = PointTransaction.objects.filter(
        student=request.user
    ).order_by('-created_at')
    
    context = {
        'transactions': transactions,
    }
    return render(request, 'core/transactions.html', context)


# API endpoints for future frontend use
def api_leaderboard(request):
    students = Student.objects.filter(
        is_official_member=True
    ).order_by('-total_points')[:20]
    
    data = {
        'leaderboard': [
            {
                'rank': i + 1,
                'name': s.get_full_name() or s.username,
                'points': s.total_points,
                'familia': s.familia.name if s.familia else None,
            }
            for i, s in enumerate(students)
        ]
    }
    return JsonResponse(data)


def api_familia_rankings(request):
    familias = Familia.objects.all()
    rankings = sorted(familias, key=lambda f: f.total_points, reverse=True)
    
    data = {
        'familias': [
            {
                'rank': i + 1,
                'name': f.name,
                'color': f.color,
                'total_points': f.total_points,
                'member_count': f.member_count,
            }
            for i, f in enumerate(rankings)
        ]
    }
    return JsonResponse(data)
