from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models import Sum
from django.utils import timezone


class Familia(models.Model):
    name = models.CharField(max_length=100, unique=True)  # e.g., "Familia Ferrari"
    color = models.CharField(max_length=7, default="#FF0000")
    total_familia_points = models.IntegerField(default=0) # Hex color for UI
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Familias"

    def __str__(self):
        return self.name

    @property
    def total_points(self):
        return self.members.aggregate(total=Sum('total_points'))['total'] or 0

    @property
    def member_count(self):
        return self.members.filter(is_official_member=True).count()


class Student(AbstractUser):
    class Role(models.TextChoices):
        LITTLE = 'little', 'Little'
        BIG = 'big', 'Big'
        CHAIR = 'chair', 'Chair'
        OFFICER = 'officer', 'Officer'
        PRESIDENT = 'president', 'President'
        ADMIN = 'admin', 'Admin'

    total_points = models.IntegerField(default=0)
    familia = models.ForeignKey(
        Familia, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='members'
    )
    
    # Role & hierarchy
    role = models.CharField(
        max_length=20, 
        choices=Role.choices, 
        default=Role.LITTLE
    )
    reports_to = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='littles',
        limit_choices_to={'role': Role.BIG}
    )
    is_official_member = models.BooleanField(default=False)
    membership_approved_at = models.DateTimeField(null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-total_points']

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.total_points} pts)"

    @property
    def is_big(self):
        return self.role == self.Role.BIG

    @property
    def is_leadership(self):
        return self.role in [self.Role.BIG, self.Role.CHAIR, self.Role.OFFICER, self.Role.PRESIDENT, self.Role.ADMIN]

    @property
    def can_award_points(self):
        return self.is_leadership

    @property
    def rank(self):
        if not self.is_official_member:
            return None
        return Student.objects.filter(
            is_official_member=True,
            total_points__gt=self.total_points
        ).count() + 1

    def recalculate_points(self):
        total = self.point_transactions.aggregate(total=Sum('amount'))['total'] or 0
        self.total_points = total
        self.save(update_fields=['total_points'])
        return total

    def get_activity_streak(self, weeks=16):
        from datetime import timedelta
        today = timezone.now().date()
        # Get Monday of current week, easy way to get a streak going
        current_monday = today - timedelta(days=today.weekday())
        
        streak_data = []
        for i in range(weeks):
            week_start = current_monday - timedelta(weeks=i)
            week_end = week_start + timedelta(days=6)
            
            # Check if any points earned this week
            points_this_week = self.point_transactions.filter(
                created_at__date__gte=week_start,
                created_at__date__lte=week_end
            ).aggregate(total=Sum('amount'))['total'] or 0
            
            streak_data.append({
                'week_start': week_start,
                'week_end': week_end,
                'points': points_this_week,
                'is_active': points_this_week > 0
            })
        
        # Reverse so oldest is first (left to right display)
        return list(reversed(streak_data))

    def get_current_streak(self):
        activity = self.get_activity_streak(52)  # Check up to a year 
        activity.reverse()  # Most recent first 
        
        streak = 0
        for week in activity:
            if week['is_active']:
                streak += 1
            else:
                break
        return streak

    def get_milestone_status(self):
        milestones = [
            {'threshold': 25, 'name': 'Rookie', 'emoji': '🏁'},
            {'threshold': 50, 'name': 'Bronze', 'emoji': '🥉'},
            {'threshold': 100, 'name': 'Silver', 'emoji': '🥈'},
            {'threshold': 200, 'name': 'Gold', 'emoji': '🥇'},
            {'threshold': 500, 'name': 'Legend', 'emoji': '🏆'},
        ]
        
        current_milestone = None
        next_milestone = None
        
        for m in milestones:
            if self.total_points >= m['threshold']:
                current_milestone = m
            elif next_milestone is None:
                next_milestone = m
        
        points_to_next = next_milestone['threshold'] - self.total_points if next_milestone else 0
        
        return current_milestone, next_milestone, points_to_next


class PointTransaction(models.Model):
    class Category(models.TextChoices):
        EVENT_ATTENDANCE = 'event', 'Event Attendance'
        FAMILIA_ACTIVITY = 'familia', 'Familia Activity'
        LEADERSHIP = 'leadership', 'Leadership Bonus'
        SPECIAL = 'special', 'Special Recognition'
        ADJUSTMENT = 'adjustment', 'Manual Adjustment'
        PENALTY = 'penalty', 'Penalty'

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name='point_transactions'
    )
    amount = models.IntegerField()  # Can be negative for deductions
    reason = models.CharField(max_length=255)
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.EVENT_ATTENDANCE
    )
    
    # Audit fields - WHO did this and WHEN so nobdody takes over and just gives their friends stuff
    added_by = models.ForeignKey(
        Student,
        on_delete=models.SET_NULL,
        null=True,
        related_name='points_awarded'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Optional: link to specific event in case we want to directly link to our instagram
    event_name = models.CharField(max_length=255, blank=True)
    event_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Point Transaction"
        verbose_name_plural = "Point Transactions"

    def __str__(self):
        sign = "+" if self.amount > 0 else ""
        return f"{self.student.username}: {sign}{self.amount} ({self.reason})"

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        super().save(*args, **kwargs)
        
        if is_new:
            # Update the student's cached total
            self.student.total_points = models.F('total_points') + self.amount
            self.student.save(update_fields=['total_points'])
            self.student.refresh_from_db()


class Event(models.Model):
    name = models.CharField(max_length=255)
    date = models.DateField()
    points_value = models.IntegerField(default=10)
    description = models.TextField(blank=True)
    
    # For Google Forms integration
    google_form_id = models.CharField(max_length=255, blank=True)
    attendance_synced = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"{self.name} ({self.date})"


class PointRubric(models.Model):
    class Category(models.TextChoices):
        ATTENDANCE = 'attendance', '📅 Attendance'
        PARTICIPATION = 'participation', '🙋 Participation'
        LEADERSHIP = 'leadership', '⭐ Leadership'
        SOCIAL = 'social', '💬 Social'
        SPECIAL = 'special', '🎉 Special'
    
    name = models.CharField(max_length=100)  # ex: "Attend General Meeting"
    description = models.TextField(blank=True)  # ex: "Show up and sign in"
    points = models.IntegerField()  # ex: 10
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.ATTENDANCE
    )
    max_per_semester = models.IntegerField(
        null=True, 
        blank=True,
        help_text="Leave blank for unlimited"
    )
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)  # For display ordering
    
    class Meta:
        ordering = ['category', 'order', '-points']
        verbose_name = "Point Rubric Item"
        verbose_name_plural = "Point Rubric"

    def __str__(self):
        return f"{self.name} (+{self.points})"


class WeeklyActivity(models.Model):
    """Track weekly activity for streak visualization"""
    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name='weekly_activities'
    )
    week_start = models.DateField()  # Monday of the week
    points_earned = models.IntegerField(default=0)
    events_attended = models.IntegerField(default=0)
    is_active = models.BooleanField(default=False)  # True if earned any points
    
    class Meta:
        unique_together = ['student', 'week_start']
        ordering = ['-week_start']
    
    def __str__(self):
        return f"{self.student.username} - Week of {self.week_start}"
