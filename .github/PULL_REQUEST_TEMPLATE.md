## Summary
Describe what this pull request changes and why.

## Type of Change
- [ ] Feature (`feat`)
- [ ] Bug fix (`fix`)
- [ ] Documentation (`docs`)
- [ ] Refactor / UI polish

## Verification Checklist
- [ ] `backend/venv/bin/python -m pytest -v backend/tests/test_api.py` passes locally
- [ ] `cd frontend && npm run build` succeeds without errors
- [ ] Responsive behavior verified across Desktop (`1440px`), Tablet (`768px`), and Mobile (`375px`)
- [ ] No `.env` secrets, hardcoded credentials, or fabricated metrics introduced
