insert into public.site_content (id, content)
values (1, $sirah${
  "settings": {
    "masthead": "PM Shri High School Sirah",
    "subtitle": "Sirah · Udhampur",
    "schoolName": "PM Shri High School Sirah",
    "facebookUrl": "https://www.facebook.com/people/Govt-Hs-School-Sirah/61559165432233/",
    "developerEmail": "",
    "developerPhone": ""
  },
  "cover": {
    "kicker": "A school in Sirah · District Udhampur",
    "title": "Welcome|to our school.",
    "dek": "Welcome to PM Shri High School Sirah. Find school information, notices, photos and our school magazine here.",
    "note": "School information, photos and updates",
    "location": "Sirah, J&K",
    "image": {
      "src": "assets/sirah-school-front.webp",
      "alt": "Students and staff gathered outside the PM Shri High School Sirah entrance",
      "caption": "Students and staff outside the school."
    }
  },
  "feature": {
    "main": {
      "tag": "School life",
      "title": "A school gathering",
      "body": "Students and staff gathered outside PM Shri High School Sirah.",
      "image": {
        "src": "assets/school-community.webp",
        "alt": "School staff and community members gathered outside the school building",
        "caption": "A school community gathering"
      }
    },
    "side": {
      "tag": "At school",
      "title": "Students gathered",
      "body": "Students gathered outside PM Shri High School Sirah.",
      "quote": "",
      "image": {
        "src": "assets/students-gathering-outside.webp",
        "alt": "Students gathered outside the school building during a school gathering",
        "caption": "Students gathered at school"
      }
    }
  },
  "stories": [
    {
      "tag": "Together",
      "title": "A school gathering",
      "body": "Students and staff gathered for a school event.",
      "caption": "A gathering at the school · shared on Facebook",
      "image": {
        "src": "assets/community-celebration.webp",
        "alt": "A school community celebration with staff and guests"
      }
    },
    {
      "tag": "Around the table",
      "title": "Time together",
      "body": "A group sits together outside the classroom.",
      "caption": "A community meal · shared on Facebook",
      "image": {
        "src": "assets/community-table.webp",
        "alt": "School community sharing a meal together"
      }
    },
    {
      "tag": "In the room",
      "title": "A school meeting",
      "body": "Teachers and visitors gathered indoors at the school.",
      "caption": "A school gathering · shared on Facebook",
      "image": {
        "src": "assets/classroom-moment.webp",
        "alt": "School staff and community at an indoor gathering"
      }
    },
    {
      "tag": "In class",
      "title": "A look inside the classroom",
      "body": "A classroom snapshot from the school’s Facebook photos page: a teacher at the board and students following along.",
      "caption": "Classroom moment · from the supplied Facebook HTML",
      "image": {
        "src": "assets/classroom-lesson.webp",
        "alt": "Teacher at a whiteboard facing students in a classroom"
      }
    }
  ],
  "gallery": [
    {
      "caption": "Campus, Sirah",
      "image": {
        "src": "assets/sirah-campus.webp",
        "alt": "A view of the school grounds and campus"
      }
    },
    {
      "caption": "School moments",
      "image": {
        "src": "assets/school-assemblies.webp",
        "alt": "School assembly and community photographs"
      }
    },
    {
      "caption": "Our school community",
      "image": {
        "src": "assets/sirah-school-front.webp",
        "alt": "Students gathered outside the school entrance"
      }
    },
    {
      "caption": "Students gathered at school",
      "image": {
        "src": "assets/students-gathering-outside.webp",
        "alt": "Students seated outside the school building during a gathering"
      }
    },
    {
      "caption": "A classroom lesson",
      "image": {
        "src": "assets/classroom-lesson.webp",
        "alt": "Teacher at a whiteboard facing students in a classroom"
      }
    },
    {
      "caption": "Classroom presentation",
      "image": {
        "src": "assets/classroom-presentation.webp",
        "alt": "Students watching a classroom presentation on a screen"
      }
    }
  ],
  "social": {
    "title": "School updates",
    "copy": "Visit the school’s Facebook page for its latest posts. Photos and information on this site come from the school materials supplied for this project."
  },
  "about": {
    "intro": "Contact details currently available for PM Shri High School Sirah are listed below. Please ask the school administration if a detail is missing.",
    "history": "",
    "motto": "Learn with purpose. Grow together.",
    "headTeacher": "",
    "founded": "",
    "address": "",
    "phone": "",
    "email": "",
    "schoolHours": "",
    "classes": "",
    "facilities": ""
  },
  "notices": [],
  "migrations": {
    "facebookHtmlPhotosImported": false
  }
}$sirah$::jsonb)
on conflict (id) do nothing;
