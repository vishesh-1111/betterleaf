from rest_framework.test import APIClient

from betterleaf.resumes.tests.factories import ResumeFactory

EXPERIENCE = [
    {
        "company": "Acme Corp",
        "role": "Engineer",
        "duration": "2020 - 2022",
        "bullets": ["Built REST APIs"],
    },
]
EDUCATION = [
    {
        "institution": "State University",
        "duration": "2016 - 2020",
        "degree": "B.Tech",
    },
]


def test_reordering_sections_changes_the_rendered_resume(db):
    # Resume currently shows Experience first, then Education.
    resume = ResumeFactory(
        structured_data={
            "name": "Jane Doe",
            "experience": EXPERIENCE,
            "education": EDUCATION,
            "section_order": ["experience", "education"],
        },
    )
    client = APIClient()
    client.force_login(resume.workspace.user)

    # The user drags Education above Experience in the editor.
    res = client.patch(
        f"/api/resumes/{resume.id}/",
        {
            "structured_data": {
                "name": "Jane Doe",
                "experience": EXPERIENCE,
                "education": EDUCATION,
                "section_order": ["education", "experience"],
            },
        },
        format="json",
    )

    assert res.status_code == 200
    tex = res.data["main_tex"]
    assert tex.index("State University") < tex.index("Acme Corp")
