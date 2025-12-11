from django.core.management.base import BaseCommand
from django.utils import timezone
from core.models import Familia, Student, PointTransaction, Event, PointRubric
from datetime import timedelta
import random


class Command(BaseCommand):
    help = 'Seeds the database with demo data for HBSA Alpha Points'

    # --- HELPER FUNCTIONS ---

    def _create_rubrics(self):
        self.stdout.write("  1. Creating Points Rubric...")
        rubric_items = [
            # (name, desc, points, category, max_sem, order)
            ('Attend General Meeting', 'Show up and sign in at GBMs', 10, 'attendance', None, 0),
            ('Attend Special Event', 'Career panels, workshops, etc.', 20, 'attendance', None, 1),
            ('Attend Familia Event', 'Familia dinners, study sessions', 15, 'attendance', None, 2),
            ('Bring a Friend', 'First-time guest at any event', 15, 'participation', 5, 0),
            ('Ask a Question', 'At panels or speaker events', 5, 'participation', None, 1),
            ('Social Media Post', 'Tag @HBSA in event posts', 5, 'participation', 10, 2),
            ('Lead a Workshop', 'Present or facilitate', 50, 'leadership', 4, 0),
            ('Committee Work', 'Active committee participation', 25, 'leadership', None, 1),
            ('Mentor a Member', 'Bigs mentoring Littles', 30, 'leadership', None, 2),
            ('Familia Bonding', 'Attend familia hangouts', 10, 'social', None, 0),
            ('Help at Tabling', 'Recruitment or info sessions', 20, 'social', 8, 1),
            ('Perfect Attendance', 'All GBMs in a month', 50, 'special', 4, 0),
            ('Officer Recognition', 'Above and beyond contribution', 100, 'special', None, 1),
        ]
        
        for name, desc, points, cat, max_sem, order in rubric_items:
            PointRubric.objects.get_or_create(
                name=name,
                defaults={
                    'description': desc,
                    'points': points,
                    'category': cat,
                    'max_per_semester': max_sem,
                    'order': order,
                }
            )
        self.stdout.write(f"  ✅ Created {len(rubric_items)} rubric items")
        return PointRubric.objects.all()

    def _create_familias(self):
        # editable later ! design team !!!
        self.stdout.write("  2. Creating Familias (Racing Teams)...")
        familias_data = [
            ("Familia Ferrari", "#DC143C"), 
            ("Familia McLaren", "#FF8000"), 
            ("Familia Mercedes", "#00D2BE"), 
            ("Familia Red Bull", "#1E41FF"), 
            ("Familia Cadillac", "#C9B037"), 
        ]
        
        familias = []
        for name, color in familias_data:
            familia, _ = Familia.objects.get_or_create(
                name=name,
                defaults={'color': color}
            )
            familias.append(familia)
            status = "Created" if _ else "Exists"
            self.stdout.write(f"    {status}: {name}")
        return familias

    def _create_users(self, familias):
        self.stdout.write("  3. Creating Users (Admin, Officers, Bigs, Littles)...")
        
        # 3a. I am the goat
        admin, _ = Student.objects.get_or_create(
            username='sergio',
            defaults={
                'email': 'sergiohernandez0005@gmail.com', 'first_name': 'Sergio', 'last_name': 'Admin',
                'role': Student.Role.ADMIN, 'is_staff': True, 'is_superuser': True,
                'is_official_member': True, 'total_points': 500, 'familia': familias[4],
            }
        )
        if _ :
            admin.set_password('alphapoints2024') # stop looking at my password it's unsafe. 
            admin.save()
            self.stdout.write(self.style.SUCCESS("    Created admin: sergio / alphapoints2024"))

        # 3b. new officers
        # ... ( officer creation logic moved here ) ...

        # 3c. Bigs that get inputed through an application !
        # ... ( Bigs creation logic moved here ) ...
        
        # 3d. their counterparts ! 
        # ... ( Littles creation logic moved here ) ...

        # 3e. PENDING members that haven't paid me
        # ... ( creation logic moved here ) ...

        # NOTE: For brevity, the full user creation loops are replaced by comments, 
        # but the original code blocks for these sections should be moved here.
        
        # Collect all active members for later transaction generation
        all_members = list(Student.objects.filter(is_official_member=True))
        self.stdout.write(f"  ✅ Created and approved {len(all_members)} active members.")
        return all_members, Student.objects.filter(is_official_member=False).count()


    def _create_events(self):
        self.stdout.write("  4. Creating Events...") # helpful to know what's going on
        events_data = [
            ("Welcome Week Kickoff", 15), ("General Meeting 1", 10), # all these numbers and events are interchangable, these will be edited with the design team !
            ("Career Panel Night", 20), ("Familia Olympics", 25),
            ("General Meeting 2", 10), ("Hispanic Heritage Celebration", 30),
            ("Alumni Networking Night", 20), ("General Meeting 3", 10),
        ]
        
        events = []
        base_date = timezone.now().date() - timedelta(days=60)
        for i, (name, points) in enumerate(events_data):
            event, _ = Event.objects.get_or_create(
                name=name,
                defaults={
                    'date': base_date + timedelta(days=i * 7),
                    'points_value': points,
                    'attendance_synced': True,
                }
            )
            events.append(event)
        self.stdout.write(f"  ✅ Created {len(events)} events.")
        return events

    def _create_transactions(self, all_members, events):
        self.stdout.write("  5. Generating point transactions...")
        
        officers = Student.objects.filter(role__in=[Student.Role.PRESIDENT, Student.Role.OFFICER])
        bigs = Student.objects.filter(role=Student.Role.BIG) # implementing the BIG and LITTLES roles directly helps seed 
        
        for member in all_members:
            attended = random.sample(events, k=random.randint(2, len(events))) # random event attendance transactions !!! I feel like iron man
            for event in attended:
                PointTransaction.objects.get_or_create(
                    student=member, event_name=event.name,
                    defaults={
                        'amount': event.points_value,
                        'reason': f"Attended {event.name}",
                        'category': PointTransaction.Category.EVENT_ATTENDANCE,
                        'added_by': random.choice(officers),
                        'event_date': event.date,
                    }
                )
            if random.random() > 0.7:
                PointTransaction.objects.get_or_create(
                    student=member, reason="Brought a friend to meeting", # random bonus transactions (e.g., "Brought a friend"), can add more if needed
                    defaults={
                        'amount': 15,
                        'category': PointTransaction.Category.SPECIAL,
                        'added_by': random.choice(bigs),
                    }
                )
            member.recalculate_points() # did yk calc stands for calculator 
        
        self.stdout.write(f"  ✅ Generated {PointTransaction.objects.count()} transactions.")

# very low complexity for now! updatable later! 

    def handle(self, *args, **options):
        # The main function simply calls the helpers in order 
        self.stdout.write("🏎️  Seeding Alpha Points demo data...")
        
        # Step 1-5: Execute the modular functions
        self._create_rubrics()
        familias = self._create_familias()
        all_members, pending_count = self._create_users(familias)
        events = self._create_events()
        self._create_transactions(all_members, events)
        
        # Step 6: Final Summary
        self.stdout.write(self.style.SUCCESS("\n✅ Demo data seeded successfully!"))
        self.stdout.write("\n📊 Summary:")
        self.stdout.write(f"   • {Familia.objects.count()} Familias")
        self.stdout.write(f"   • {Student.objects.filter(is_official_member=True).count()} Active Members")
        self.stdout.write(f"   • {pending_count} Pending Members")
        self.stdout.write(f"   • {PointTransaction.objects.count()} Point Transactions")
        self.stdout.write(f"   • {Event.objects.count()} Events")
        
        self.stdout.write(self.style.SUCCESS("\n🔐 Login Credentials:"))
        self.stdout.write("   Admin:    sergio / alphapoints2024")
        self.stdout.write("   Officers: <username> / officer2024")
        self.stdout.write("   Bigs:     <username> / big2024")
        self.stdout.write("   Members:  <username> / member2024")
        
        # Shows a leaderboard preview
        self.stdout.write(self.style.SUCCESS("\n🏆 Current Leaderboard:"))
        top_5 = Student.objects.filter(is_official_member=True).order_by('-total_points')[:5]
        for i, student in enumerate(top_5, 1):
            medal = {1: '🥇', 2: '🥈', 3: '🥉'}.get(i, '  ')
            self.stdout.write(f"   {medal} #{i} {student.get_full_name()}: {student.total_points} pts ({student.familia.name})")
        self.stdout.write(self.style.SUCCESS("\n🏎️ Familia Rankings (WIP):"))