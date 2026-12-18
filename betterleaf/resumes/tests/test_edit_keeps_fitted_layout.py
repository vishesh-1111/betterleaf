import re

import pytest
from rest_framework.test import APIClient

from betterleaf.resumes.services.fit import FitResult
from betterleaf.resumes.services.latex import render_resume
from betterleaf.resumes.tests.factories import ResumeFactory

TIGHT = 0.9  # what autofit picks for a resume that only just fits one page

DATA = {
    "name": "Jane Doe",
    "experience": [
        {
            "company": "Acme Corp",
            "role": "Engineer",
            "duration": "2020 - 2022",
            "bullets": ["Built REST APIs"],
        },
    ],
    "education": [
        {"institution": "State University", "duration": "2016 - 2020", "degree": "B.Tech"},
    ],
    "section_order": ["experience", "education"],
}


def font_size(tex: str) -> str:
    return re.search(r"\\renewcommand\{\\normalsize\}\{\\fontsize\{([\d.]+)\}", tex)[1]


@pytest.fixture
def fitted_resume(db, monkeypatch):
    """A resume autofit has already squeezed onto one page."""
    monkeypatch.setattr(
        "betterleaf.resumes.views.fit_resume",
        lambda data: FitResult(
            fits=True, tightness=TIGHT, latex=render_resume(data, TIGHT),
            pdf=None, measurement=None, tries=1,
        ),
    )
    resume = ResumeFactory(structured_data=DATA)
    client = APIClient()
    client.force_login(resume.workspace.user)
    assert client.post(f"/api/resumes/{resume.id}/autofit/").status_code == 200
    return client, resume


def test_reordering_sections_keeps_the_fitted_font_size(fitted_resume):
    client, resume = fitted_resume
    resume.refresh_from_db()
    fitted_size = font_size(resume.main_tex)
    assert fitted_size != font_size(render_resume(DATA))  # autofit did change it

    res = client.patch(
        f"/api/resumes/{resume.id}/",
        {"structured_data": {**DATA, "section_order": ["education", "experience"]}},
        format="json",
    )

    assert res.status_code == 200
    assert font_size(res.data["main_tex"]) == fitted_size
