from duo_universal.client import Client, DuoException
from django.conf import settings
# had this idea randomly at 4pm during my physical therapy, but why not use DUO- the app that's already used by UH students, to authenticate it! 
# as someone who was interested in cybersec before AI, I do understand the importance of security! THis way all the UH stdents that sign up can use the same duo app. 
def get_duo_client():
    return Client(
        client_id=settings.DUO_INTEGRATION_KEY,
        client_secret=settings.DUO_SECRET_KEY,
        host=settings.DUO_API_HOSTNAME,
        redirect_uri=settings.DUO_REDIRECT_URI
    )

def create_auth_url(username, state):
    client = get_duo_client()
    client.health_check()
    return client.create_auth_url(username, state)

def exchange_code(code, username):
    client = get_duo_client()
    return client.exchange_authorization_code_for_2fa_result(code, username)