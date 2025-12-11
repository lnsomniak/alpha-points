from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.html import format_html
from django.db.models import Sum, Count
from django.utils import timezone
from django.urls import reverse
from django.http import HttpResponseRedirect
from django.contrib import messages
from .models import Familia, Student, PointTransaction, Event, PointRubric, WeeklyActivity


@admin.register(Familia)
class FamiliaAdmin(admin.ModelAdmin):
    list_display = ['name', 'color_preview', 'get_total_points', 'get_member_count', 'created_at']
    search_fields = ['name']
    readonly_fields = ['get_total_points', 'get_member_count']

    def color_preview(self, obj):
        return format_html(
            '<span style="background-color: {}; padding: 5px 20px; border-radius: 3px;">&nbsp;</span>',
            obj.color
        )
    color_preview.short_description = "Color"
    
    @admin.display(description="Total Points")
    def get_total_points(self, obj):
        return format_html('<strong>{}</strong> pts', obj.total_points)
    get_total_points.short_description = "Total Points"

    def get_member_count(self, obj):
        return obj.member_count
    get_member_count.short_description = "Members"


class PointTransactionInline(admin.TabularInline):
    model = PointTransaction
    fk_name = 'student'
    extra = 1
    fields = ['amount', 'reason', 'category', 'added_by', 'created_at']
    readonly_fields = ['created_at']
    ordering = ['-created_at']
    
    def get_queryset(self, request):
        return super().get_queryset(request)[:10]  # Show last 10


@admin.register(Student)
class StudentAdmin(UserAdmin):
    list_display = [
        'username', 'get_full_name_display', 'email', 'total_points_display', 
        'role', 'familia', 'membership_status', 'rank_display'
    ]
    list_filter = ['is_official_member', 'role', 'familia', 'is_staff']
    search_fields = ['username', 'email', 'first_name', 'last_name']
    ordering = ['-total_points']
    list_editable = ['role', 'familia']
    
    # Add custom fieldsets for our fields
    fieldsets = UserAdmin.fieldsets + (
        ('HBSA Membership', {
            'fields': ('total_points', 'familia', 'role', 'reports_to', 
                    'is_official_member', 'membership_approved_at', 'phone')
        }),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('HBSA Membership', {
            'fields': ('email', 'first_name', 'last_name', 'familia', 'role', 'is_official_member')
        }),
    )

    inlines = [PointTransactionInline]
    actions = ['approve_membership', 'add_10_points', 'add_25_points', 'assign_to_random_familia']

    def get_full_name_display(self, obj):
        return obj.get_full_name() or "—"
    get_full_name_display.short_description = "Name"

    def total_points_display(self, obj):
        if obj.total_points >= 100:
            return format_html('<span style="color: gold; font-weight: bold;">🏆 {}</span>', obj.total_points)
        elif obj.total_points >= 50:
            return format_html('<span style="color: silver; font-weight: bold;">🥈 {}</span>', obj.total_points)
        return obj.total_points
    total_points_display.short_description = "Points"

    def membership_status(self, obj):
        if obj.is_official_member:
            return format_html('<span style="color: green;">✓ Active</span>')
        return format_html('<span style="color: orange;">⏳ Pending</span>')
    membership_status.short_description = "Status"

    def rank_display(self, obj):
        rank = obj.rank
        if rank:
            if rank <= 3:
                medals = {1: '🥇', 2: '🥈', 3: '🥉'}
                return format_html('{} #{}', medals[rank], rank)
            return f"#{rank}"
        return "—"
    rank_display.short_description = "Rank"

    @admin.action(description="✓ Approve selected memberships")
    def approve_membership(self, request, queryset):
        count = queryset.update(
            is_official_member=True,
            membership_approved_at=timezone.now()
        )
        self.message_user(request, f"Approved {count} membership(s)!", messages.SUCCESS)

    @admin.action(description="➕ Add 10 points (Event Attendance)")
    def add_10_points(self, request, queryset):
        for student in queryset:
            PointTransaction.objects.create(
                student=student,
                amount=10,
                reason="General Meeting Attendance",
                category=PointTransaction.Category.EVENT_ATTENDANCE,
                added_by=request.user if hasattr(request.user, 'student') else None
            )
        self.message_user(request, f"Added 10 points to {queryset.count()} student(s)!", messages.SUCCESS)

    @admin.action(description="➕ Add 25 points (Special Event)")
    def add_25_points(self, request, queryset):
        for student in queryset:
            PointTransaction.objects.create(
                student=student,
                amount=25,
                reason="Special Event Attendance",
                category=PointTransaction.Category.SPECIAL,
                added_by=request.user if hasattr(request.user, 'student') else None
            )
        self.message_user(request, f"Added 25 points to {queryset.count()} student(s)!", messages.SUCCESS)

    @admin.action(description="🎲 Assign to random Familia")
    def assign_to_random_familia(self, request, queryset):
        from random import choice
        familias = list(Familia.objects.all())
        if not familias:
            self.message_user(request, "No Familias exist! Create some first.", messages.ERROR)
            return
        
        for student in queryset.filter(familia__isnull=True):
            student.familia = choice(familias)
            student.save()
        self.message_user(request, "Assigned students to random Familias!", messages.SUCCESS)


@admin.register(PointTransaction)
class PointTransactionAdmin(admin.ModelAdmin):
    list_display = ['student', 'amount_display', 'reason', 'category', 'added_by', 'created_at']
    list_filter = ['category', 'created_at', 'added_by']
    search_fields = ['student__username', 'student__email', 'reason']
    date_hierarchy = 'created_at'
    ordering = ['-created_at']
    
    readonly_fields = ['created_at']
    autocomplete_fields = ['student', 'added_by']

    def amount_display(self, obj):
        if obj.amount > 0:
            return format_html('<span style="color: green;">+{}</span>', obj.amount)
        return format_html('<span style="color: red;">{}</span>', obj.amount)
    amount_display.short_description = "Amount"


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['name', 'date', 'points_value', 'attendance_synced']
    list_filter = ['attendance_synced', 'date']
    search_fields = ['name']
    date_hierarchy = 'date'


@admin.register(PointRubric)
class PointRubricAdmin(admin.ModelAdmin):
    list_display = ['name', 'points_display', 'category', 'max_per_semester', 'is_active', 'order']
    list_filter = ['category', 'is_active']
    list_editable = ['points', 'is_active', 'order']
    ordering = ['category', 'order']
    
    # fix: Renamed points to points_display to avoid conflict with list_editable 
    def points_display(self, obj):
        return format_html('<span style="color: green; font-weight: bold;">+{}</span>', obj.points)
    points_display.short_description = "Points"
    
    # Added points to list_display for editing
    list_display = ['name', 'points', 'category', 'max_per_semester', 'is_active', 'order']


@admin.register(WeeklyActivity)
class WeeklyActivityAdmin(admin.ModelAdmin):
    list_display = ['student', 'week_start', 'points_earned', 'events_attended', 'is_active']
    list_filter = ['is_active', 'week_start']
    search_fields = ['student__username', 'student__email']
    date_hierarchy = 'week_start'


# Customize admin site header
admin.site.site_header = "🏎️ HBSA Alpha Points"
admin.site.site_title = "Alpha Points Admin"
admin.site.index_title = "Welcome to the Command Center"
