# Django 6.1 — stop using these

Sources: [6.1 release notes](https://docs.djangoproject.com/en/6.1/releases/6.1/) (deprecated features), [Deployment checklist](https://docs.djangoproject.com/en/6.1/howto/deployment/checklist/).

| Stop using | Use instead |
|------------|-------------|
| `EMAIL_BACKEND`, `EMAIL_HOST` and the other single-backend email settings (deprecated in 6.1) | `MAILERS` |
| `mail.get_connection()` and the `connection` argument to `send_mail()` and friends (deprecated) | The replacements in the 6.1 notes ("Replacing get_connection() and connection arguments") |
| The `fail_silently` argument to `send_mail()`, `mail_admins()` and `EmailMessage.send()` (deprecated) | Handle email errors explicitly |
| `RemovedInDjango70Warning` names | `RemovedInDjango2028Warning` (calendar versioning) |
| `manage.py runserver` in production | A production WSGI or ASGI server |
| `DEBUG = True` or `SECRET_KEY` in source control | `DEBUG = False`; secrets from the environment |
